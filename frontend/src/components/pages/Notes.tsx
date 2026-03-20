import { backendUrl } from "@/utils/backendUrl";
import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Plus } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import NoteType from "./NoteType";
import type { Note } from "@/types";
import { Spinner } from "../ui/spinner";

function Notes() {
  const { id } = useParams();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString();
  };

  useEffect(() => {
    const getNotes = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get(`${backendUrl}/note/all-notes/${id}`);
        setNotes(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    getNotes();
  }, []);

  return (
    <div className="p-10 w-full h-full">
      <Popover>
        <div className="flex justify-center">
          <PopoverTrigger className="flex gap-2 bg-orange-500 py-2 px-4 rounded-xl">
            <Plus />
            Create Note
          </PopoverTrigger>
        </div>
        <PopoverContent className="w-full">
          <NoteType id={id as string} />
        </PopoverContent>
      </Popover>
      {!isLoading ? (
        <div className="mt-10">
          {notes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {notes.map((note) => (
                <Link
                  key={note.id}
                  to={`/note/${note.id}/${id}`}
                  className="group rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/50 hover:shadow-card"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(note.updated_at)}
                    </span>
                  </div>
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">
                    {note.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {note.summary}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <h1>No Note Available</h1>
          )}
        </div>
      ) : (
        <div className="flex justify-center items-center h-40">
          <Spinner className="sm:h-7 sm:w-7" />
        </div>
      )}
    </div>
  );
}

export default Notes;
