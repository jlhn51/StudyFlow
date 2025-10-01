import { useState } from "react";
import { CreateNoteDialog } from "../create-note-dialog";
import { Button } from "@/components/ui/button";

export default function CreateNoteDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Open Dialog</Button>
      <CreateNoteDialog
        open={open}
        onOpenChange={setOpen}
        onSubmit={(note) => console.log("Note created:", note)}
      />
    </div>
  );
}
