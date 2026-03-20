import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import axios from "axios";
import { backendUrl } from "@/utils/backendUrl";
import { Spinner } from "./ui/spinner";
import { useCurrentUser } from "./context/userContext";
import { useFolder } from "./context/folderContext";

export function DialogButton() {
  const [folderName, setFolderName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const { user } = useCurrentUser();
  const { addFolder } = useFolder();

  const createFolder = async (e: FormEvent<HTMLButtonElement>) => {
    setIsLoading(true);
    e.preventDefault();
    try {
      if (folderName == "") {
        alert("Please Enter Folder name");
        return;
      }
      if (user?.id) {
        const res = await axios.post(`${backendUrl}/folder/create`, {
          name: folderName,
          user_id: user.id,
        });
        addFolder(res.data.folder);
        setOpen((prev) => !prev);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <form>
        <DialogTrigger asChild>
          <Button variant="outline">
            <Plus />
            New Folder
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-106.25">
          <DialogHeader>
            <DialogTitle>Folder</DialogTitle>
            <DialogDescription>Create a new folder</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="name-1">Name</Label>
              <Input
                name="folderName"
                placeholder="Folder Name"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" onClick={createFolder} disabled={isLoading}>
              {isLoading ? (
                <div className="flex gap-2 justify-center items-center">
                  <Spinner />
                  creating...
                </div>
              ) : (
                "Create"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
