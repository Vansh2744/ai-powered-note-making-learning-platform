import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Youtube, Loader2, Sparkles, Edit3, Play } from "lucide-react";
import axios from "axios";
import { backendUrl } from "@/utils/backendUrl";
import { useCurrentUser } from "../context/userContext";

export function CreateFromYouTube() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useCurrentUser();

  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isProcessed, setIsProcessed] = useState(false);
  const [videoInfo, setVideoInfo] = useState({ title: "", thumbnail: "" });

  const [activeTab, setActiveTab] = useState<"notes" | "summary">("notes");
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [generatedContent, setGeneratedContent] = useState({
    title: "",
    content: "",
    summary: "",
  });
  const [progress, setProgress] = useState(0);

  const extractVideoId = (url: string) => {
    const regex =
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const handleProcessVideo = async () => {
    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      console.error("Please enter a valid YouTube URL");
      return;
    }

    setIsProcessing(true);

    setVideoInfo({
      title: "Sample Video Title - This would be fetched from YouTube API",
      thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    });

    setIsProcessed(true);

    setIsProcessing(false);
    console.log("Video processed successfully!");
  };

  const handleGenerateContent = async (type: "notes" | "summary") => {
    setActiveTab(type);
    setIsGenerating(true);

    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => (prev < 90 ? prev + 10 : prev));
    }, 500);

    const { data } = await axios.post(`${backendUrl}/yt/generate-yt-note/`, {
      url: youtubeUrl,
    });

    clearInterval(interval);
    setProgress(100);

    setGeneratedContent(data.note);
    setPreviewMode(true);
    setIsGenerating(false);
  };

  const handleSaveNote = async () => {
    setIsSaving(true);
    try {
      await axios.post(`${backendUrl}/note/create/`, {
        ...generatedContent,
        user_id: user?.id,
        folder_id: id,
      });
      navigate(`/folder/${id}`);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <Youtube className="h-8 w-8 text-red-500" />
          YouTube Notes
        </h1>
        <p className="text-muted-foreground mt-1">
          Generate notes and summaries from any YouTube video
        </p>
      </div>

      {!isProcessed ? (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              YouTube URL
            </label>
            <Input
              placeholder="https://youtube.com/watch?v=..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="text-lg"
            />
          </div>

          <Button
            size="lg"
            className="w-full"
            onClick={handleProcessVideo}
            disabled={!youtubeUrl.trim() || isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Processing Video...
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-2" />
                Process Video
              </>
            )}
          </Button>
        </div>
      ) : !previewMode ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row items-start gap-4">
            <div className="w-full sm:w-48 aspect-video rounded-lg overflow-hidden bg-muted">
              {videoInfo.thumbnail && (
                <img
                  src={videoInfo.thumbnail}
                  alt="Video thumbnail"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>
            <div className="flex-1 space-y-3">
              <p className="font-medium line-clamp-2">{videoInfo.title}</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={activeTab === "notes" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleGenerateContent("notes")}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Generating Notes ({progress}%)
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      Generate Note
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Preview Mode */
        <div className="space-y-6">
          <div className="rounded-xl border border-red-500/50 bg-card p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-red-500 font-medium flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                AI Generated from YouTube
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPreviewMode(false)}
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Back to Chat
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Title</label>
                <Input
                  value={generatedContent.title}
                  onChange={(e) =>
                    setGeneratedContent({
                      ...generatedContent,
                      title: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Summary
                </label>
                <Textarea
                  value={generatedContent.summary}
                  onChange={(e) =>
                    setGeneratedContent({
                      ...generatedContent,
                      summary: e.target.value,
                    })
                  }
                  className="min-h-[80px]"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Content (Markdown)
                </label>
                <Textarea
                  value={generatedContent.content}
                  onChange={(e) =>
                    setGeneratedContent({
                      ...generatedContent,
                      content: e.target.value,
                    })
                  }
                  className="min-h-[300px] font-mono text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button className="flex-1" onClick={handleSaveNote}>
              {isSaving ? "saving..." : "Save Note"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
