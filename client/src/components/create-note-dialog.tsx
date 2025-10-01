import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CreateNoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (note: {
    title: string;
    course: string;
    content: string;
  }) => void;
}

export function CreateNoteDialog({ open, onOpenChange, onSubmit }: CreateNoteDialogProps) {
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.({ title, course, content });
    setTitle("");
    setCourse("");
    setContent("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Create New Note</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="note-title">Title</Label>
            <Input
              id="note-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter note title"
              required
              data-testid="input-note-title"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="note-course">Course</Label>
            <Input
              id="note-course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="e.g., Math 101"
              required
              data-testid="input-note-course"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="note-content">Content</Label>
            <Textarea
              id="note-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your notes here..."
              rows={8}
              required
              data-testid="input-note-content"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-note"
            >
              Cancel
            </Button>
            <Button type="submit" data-testid="button-submit-note">
              Create Note
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
