import { useState } from "react";
import { CreateTaskDialog } from "../create-task-dialog";
import { Button } from "@/components/ui/button";

export default function CreateTaskDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Open Dialog</Button>
      <CreateTaskDialog
        open={open}
        onOpenChange={setOpen}
        onSubmit={(task) => console.log("Task created:", task)}
      />
    </div>
  );
}
