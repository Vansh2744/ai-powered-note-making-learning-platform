from fastapi import APIRouter
from dotenv import load_dotenv
from app.db.schemas import GeneratedNote, YoutubeNoteGenerate
from langchain_groq import ChatGroq
from langchain.messages import HumanMessage, SystemMessage
import yt_dlp
import whisper
from pathlib import Path
import uuid
from fastapi.concurrency import run_in_threadpool

load_dotenv()

router = APIRouter(tags=["youtube_notes"], prefix="/yt")


def load_docs(url: str):
    video_path = f"/tmp/{uuid.uuid4()}.mp4"

    ydl_opts = {
        "format": "best",
        "outtmpl": video_path,
        "quiet": True,
        "no_warnings": True,
        "nocheckcertificate": True,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])

    model = whisper.load_model("base")
    result = model.transcribe(video_path)

    Path(video_path).unlink(missing_ok=True)

    return result["text"]


@router.post("/generate-yt-note/")
async def youtube_video(body: YoutubeNoteGenerate):
    res_content = await run_in_threadpool(load_docs, body.url)

    llm = ChatGroq(
        model="llama-3.3-70b-versatile",
        temperature=0.2,
    )

    agent = llm.with_structured_output(GeneratedNote)

    res = agent.invoke(
        [
            SystemMessage(
                "You are a helpful AI assistant that generates detailed, structured notes."
            ),
            HumanMessage(res_content),
        ]
    )

    return {"note": res}
