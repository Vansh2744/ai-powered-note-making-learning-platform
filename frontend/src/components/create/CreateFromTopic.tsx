import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sparkles,
  Loader2,
  Check,
  ArrowRight,
  FileText,
} from "lucide-react";
import axios from "axios";
import { backendUrl } from "@/utils/backendUrl";
import { useCurrentUser } from "../context/userContext";

export function CreateFromTopic() {
  const navigate = useNavigate();
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedContent, setGeneratedContent] = useState({
    title: "",
    content: "",
    summary: "",
  });

  const { id } = useParams();
  const { user } = useCurrentUser();

  const handleGenerate = async () => {
    if (!topic.trim()) {
      console.error("Please enter a topic");
      return;
    }

    setIsGenerating(true);

    const res = await axios.post(`${backendUrl}/note/generate-note/`, {
      topic,
    });

    console.log(res);

    const content = {
      title: res.data.title,
      content: res.data.content,
      summary: res.data.summary,
    };

    setGeneratedContent(content);
    setPreviewMode(true);
    setIsGenerating(false);
  };

  const handleSaveNote = async () => {
    setIsSaving(true);
    try {
      await axios.post(`${backendUrl}/note/create/`, {
        ...generatedContent,
        user_id: user.id,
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
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in py-10">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-primary" />
          Create from Topic
        </h1>
        <p className="text-muted-foreground mt-1">
          Enter a topic and let AI generate detailed notes for you
        </p>
      </div>

      {!previewMode ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Enter Topic
              </label>
              <Input
                placeholder="e.g., Quantum Computing, Machine Learning Basics, World War II..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="text-lg"
              />
            </div>

            <Button
              size="lg"
              className="w-full"
              onClick={handleGenerate}
              disabled={isGenerating || !topic.trim()}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Generating Notes...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 mr-2" />
                  Generate Note
                </>
              )}
            </Button>
          </div>
          <div className="rounded-xl border border-border bg-card/50 p-6">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Tips for Better Notes
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                • Be specific with your topic (e.g., "React Hooks" instead of
                just "React")
              </li>
              <li>• Add context like "for beginners" or "advanced concepts"</li>
              <li>
                • You can specify the depth: "brief overview" or "detailed
                analysis"
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl border border-primary/50 bg-card p-6 shadow-glow">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <span className="text-sm text-primary font-medium flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                AI Generated Preview
              </span>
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
