import { useEffect, useState } from "react";
import { DialogButton } from "../DialogButton";
import { Button } from "../ui/button";
import { FileText, FolderOpen, Trash2 } from "lucide-react";
import axios from "axios";
import { backendUrl } from "@/utils/backendUrl";
import { useFolder } from "../context/folderContext";
import { useNavigate } from "react-router-dom";
import { useCurrentUser } from "../context/userContext";
import { Spinner } from "@/components/ui/spinner";

function HomePage() {
  const { folders, addFolders } = useFolder();
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const { user } = useCurrentUser();

  const getFolders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${backendUrl}/folder/all-folders/${user?.id}`,
      );
      const data = res.data;

      addFolders(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (folder_id: string) => {
    
    await axios.delete(`${backendUrl}/folder/delete/${folder_id}`);
  };

  useEffect(() => {
    if (user?.id) {
      getFolders();
    }
  }, [user?.id]);

  return (
    <div className="mx-auto space-y-6 animate-fade-in px-10 py-10">
      <div className="flex justify-end">
        <DialogButton />
      </div>
      {loading ? (
        <div className="flex justify-center items-center h-40">
          <Spinner className="sm:h-7 sm:w-7" />
        </div>
      ) : (
        <div>
          {folders.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {folders.map((folder) => (
                <div
                  key={folder.id}
                  className="group rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/50 hover:shadow-card"
                  onDoubleClick={() => navigate(`/folder/${folder.id}`)}
                >
                  <div className="flex items-start justify-between mb-4 gap-10">
                    <FolderOpen className="h-10 w-10 text-primary mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                      {folder.name}
                    </h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(folder.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex gap-10 items-center justify-between text-sm text-muted-foreground">
                    <span>
                      {new Date(folder.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center w-full">
              <FolderOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium text-lg mb-2">No folders yet</h3>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default HomePage;
