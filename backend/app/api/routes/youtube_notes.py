from fastapi import APIRouter, HTTPException
from dotenv import load_dotenv
from app.db.schemas import GeneratedNote, YoutubeNoteGenerate
from langchain_groq import ChatGroq
from langchain.messages import HumanMessage, SystemMessage
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound
from fastapi.concurrency import run_in_threadpool
import yt_dlp
import httpx
import os
import uuid
from pathlib import Path

load_dotenv()

router = APIRouter(tags=["youtube_notes"], prefix="/yt")


def extract_video_id(url: str) -> str:
    """Extract YouTube video ID from URL."""
    import re
    pattern = r"(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^\"&?\/\s]{11})"
    match = re.search(pattern, url)
    if not match:
        raise ValueError("Invalid YouTube URL")
    return match.group(1)


def get_transcript_from_captions(video_id: str) -> str | None:
    """
    Strategy 1 (FASTEST): Fetch YouTube's built-in captions.
    Works for most videos. Returns None if unavailable.
    """
    try:
        # Try English first, then any available language
        transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)

        try:
            transcript = transcript_list.find_transcript(["en"])
        except Exception:
            transcript = transcript_list.find_generated_transcript(
                [t.language_code for t in transcript_list]
            )

        chunks = transcript.fetch()
        return " ".join(chunk["text"] for chunk in chunks)

    except (TranscriptsDisabled, NoTranscriptFound):
        return None
    except Exception:
        return None


def download_audio_only(url: str) -> str:
    """
    Strategy 2: Download audio only (much faster than full video).
    Returns the path to the downloaded audio file.
    """
    audio_path = f"/tmp/{uuid.uuid4()}.mp3"

    ydl_opts = {
        "format": "bestaudio/best",        
        "outtmpl": audio_path.replace(".mp3", ".%(ext)s"),
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "mp3",
            "preferredquality": "64",     
        }],
        "quiet": True,
        "no_warnings": True,
        "nocheckcertificate": True,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])

    return audio_path


async def transcribe_with_groq(audio_path: str) -> str:
    """
    Strategy 2 (FAST): Send audio to Groq's Whisper API.
    Much faster than running Whisper locally.
    """
    groq_api_key = os.environ["GROQ_API_KEY"]

    async with httpx.AsyncClient(timeout=120) as client:
        with open(audio_path, "rb") as f:
            response = await client.post(
                "https://api.groq.com/openai/v1/audio/transcriptions",
                headers={"Authorization": f"Bearer {groq_api_key}"},
                files={"file": (Path(audio_path).name, f, "audio/mpeg")},
                data={
                    "model": "whisper-large-v3-turbo",
                    "response_format": "text",
                },
            )

    response.raise_for_status()
    return response.text


async def get_transcript(url: str, video_id: str) -> str:
    """
    Tries the fastest strategy first, falls back to slower ones.
    Strategy 1: YouTube captions (instant)
    Strategy 2: Audio download + Groq Whisper API (fast)
    """
    transcript = await run_in_threadpool(get_transcript_from_captions, video_id)
    if transcript:
        return transcript

    audio_path = await run_in_threadpool(download_audio_only, url)
    try:
        return await transcribe_with_groq(audio_path)
    finally:
        Path(audio_path).unlink(missing_ok=True)


@router.post("/generate-yt-note/")
async def youtube_video(body: YoutubeNoteGenerate):
    try:
        video_id = extract_video_id(body.url)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid YouTube URL")

    transcript = await get_transcript(body.url, video_id)

    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.2)
    agent = llm.with_structured_output(GeneratedNote)

    res = agent.invoke([
        SystemMessage("You are a helpful AI assistant that generates detailed, structured notes."),
        HumanMessage(transcript),
    ])

    return {"note": res}
