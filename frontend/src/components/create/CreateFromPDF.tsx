import { useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Upload,
  FileText,
  Loader2,
  Sparkles,
} from "lucide-react";
import axios from "axios";
import { useCurrentUser } from "../context/userContext";
import { backendUrl } from "@/utils/backendUrl";

export function CreateFromPDF() {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const { id } = useParams();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessed, setIsProcessed] = useState(false);

  // Notes generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [generatedContent, setGeneratedContent] = useState({
    title: "",
    content: "",
    summary: "",
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== "application/pdf") {
        console.error("Please select a PDF file");
        return;
      }

      setFile(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);

    setIsUploading(false);
    setIsProcessed(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", user!.id);
    const res = await axios.post(
      "http://localhost:8000/api/v1/upload-pdf/",
      formData
    );
    
    localStorage.setItem("docId", res.data.result.doc_id);
  };

  const handleGenerateNotes = async () => {
    setIsGenerating(true);

    const docId = localStorage.getItem("docId");

    const { data } = await axios.post(`${backendUrl}/generate-note/`, {
      id: docId,
    });

    setGeneratedContent({
      title: data.title,
      content: data.content,
      summary: data.summary,
    });
    setPreviewMode(true);
    setIsGenerating(false);
    localStorage.removeItem("docId")
  };

  const handleSaveNote = async() => {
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
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in p-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
          <Upload className="h-8 w-8 text-accent" />
          Upload PDF
        </h1>
        <p className="text-muted-foreground mt-1">
          Generate structured notes of pdf
        </p>
      </div>

      {!isProcessed ? (
        /* Upload Section */
        <div className="rounded-xl border border-border bg-card p-6 space-y-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border rounded-xl p-12 text-center cursor-pointer transition-all hover:border-primary/50 hover:bg-secondary/50"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              className="hidden"
            />
            {file ? (
              <div className="space-y-2">
                <FileText className="h-12 w-12 text-accent mx-auto" />
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="font-medium">Click to upload PDF</p>
                <p className="text-sm text-muted-foreground">
                  or drag and drop your file here
                </p>
              </div>
            )}
          </div>

          <Button
            size="lg"
            className="w-full"
            onClick={handleUpload}
            disabled={!file || isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Processing PDF...
              </>
            ) : (
              <>
                <Upload className="h-5 w-5 mr-2" />
                Upload & Process
              </>
            )}
          </Button>
        </div>
      ) : !previewMode ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-4 flex flex-col items-center gap-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
              <FileText className="h-6 w-6 text-accent" />
            </div>
            <div className="flex-1">
              <p className="font-medium">{file?.name}</p>
              <p className="text-sm text-muted-foreground">
                PDF processed and ready
              </p>
            </div>
            <div className="flex flex-col gap-10 mt-10 justify-center items-center">
              <div className="flex flex-col gap-5 justify-center items-center">
                <p>Generate Note By Topic or with whole PDF</p>
                <Button onClick={handleGenerateNotes} disabled={isGenerating}>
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
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl border border-accent/50 bg-card p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-accent font-medium flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                AI Generated from PDF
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
