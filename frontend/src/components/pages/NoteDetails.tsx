import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FileText, Edit3, Trash2, ClipboardList, Save, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Note } from "@/types";
import axios from "axios";
import { backendUrl } from "@/utils/backendUrl";
import { Spinner } from "../ui/spinner";
import { NumberOfQuestionsDialog } from "../NumberOfQuestionsDialog";

export function NoteDetailPage() {
  const { noteId, folderId } = useParams();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [note, setNote] = useState<Note>({
    id: "",
    title: "",
    content: "",
    summary: "",
    created_at: "",
    updated_at: "",
  });
  const [editedNote, setEditedNote] = useState({
    title: note?.title || "",
    summary: note?.summary || "",
    content: note?.content || "",
  });

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    const getNote = async () => {
      setIsLoading(true);
      try {
        const { data } = await axios.get(`${backendUrl}/note/note/${noteId}`);
        setNote(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    getNote();
  }, []);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      const res = await axios.delete(
        `${backendUrl}/note/delete-note/${note.id}`,
      );
      navigate(`/folder/${folderId}`);
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStartEdit = () => {
    if (note) {
      setEditedNote({
        title: note.title,
        summary: note.summary,
        content: note.content,
      });
      setIsEditing(true);
    }
  };

  const handleSaveEdit = async () => {
    setIsSaving(true);
    if (note && editedNote.title.trim() && editedNote.content.trim()) {
      const { data } = await axios.put(`${backendUrl}/note/update-note`, {
        id: note.id,
        title: editedNote.title,
        summary: editedNote.summary,
        content: editedNote.content,
      });
      setIsEditing(false);
      setNote((prev) => ({
        ...prev,
        title: editedNote.title,
        summary: editedNote.summary,
        content: editedNote.content,
        updated_at: data.updated_at ?? prev.updated_at,
      }));
      setIsSaving(false);
    } else {
      console.error("Title and content are required");
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    if (note) {
      setEditedNote({
        title: note.title,
        summary: note.summary,
        content: note.content,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center w-full">
        <Spinner className="sm:h-7 sm:w-7" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-10">
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Note</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                "{note.title}"
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? <Spinner /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <div className="flex flex-wrap gap-3 justify-end">
        {isEditing ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancelEdit}
              className="hover:cursor-pointer"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveEdit} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" size="sm" onClick={handleStartEdit}>
              <Edit3 className="h-4 w-4 mr-2" />
              Edit
            </Button>

            <NumberOfQuestionsDialog topic = {note.title} />

            <Button
              variant="ghost"
              size="icon"
              className="text-destructive hover:bg-destructive/10"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
      <div className="rounded-xl border bg-card p-6">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <FileText className="h-4 w-4 text-primary" />
          Summary
        </h3>

        {isEditing ? (
          <Textarea
            value={editedNote.summary}
            onChange={(e) =>
              setEditedNote({ ...editedNote, summary: e.target.value })
            }
            className="resize-none"
          />
        ) : (
          <p className="text-muted-foreground leading-relaxed">
            {note.summary}
          </p>
        )}
      </div>
      <div className="rounded-xl border bg-card p-6 md:p-8">
        {isEditing ? (
          <div className="space-y-2 w-full">
            <label className="text-sm font-semibold">Content (Markdown)</label>
            <Textarea
              value={editedNote.content}
              onChange={(e) =>
                setEditedNote({ ...editedNote, content: e.target.value })
              }
              className="min-h-[400px] font-mono text-sm resize-none"
            />
          </div>
        ) : (
          <article>
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4 mt-6 first:mt-0">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-3 mt-6">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-lg md:text-xl font-medium text-foreground mb-2 mt-4">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside text-muted-foreground mb-4 space-y-1">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside text-muted-foreground mb-4 space-y-1">
                    {children}
                  </ol>
                ),
                li: ({ children }) => <li className="mb-1">{children}</li>,
                strong: ({ children }) => (
                  <strong className="font-semibold text-foreground">
                    {children}
                  </strong>
                ),
                code: ({ children }) => (
                  <code className="bg-secondary px-2 py-1 rounded text-sm font-mono text-primary">
                    {children}
                  </code>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground my-4">
                    {children}
                  </blockquote>
                ),
              }}
            >
              {note.content}
            </ReactMarkdown>
          </article>
        )}
      </div>
    </div>
  );
}
