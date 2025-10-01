import { useState } from "react";
import { NoteCard } from "@/components/note-card";
import { EmptyState } from "@/components/empty-state";
import { CreateNoteDialog } from "@/components/create-note-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StickyNote, Plus, Search } from "lucide-react";

export default function Notes() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // todo: remove mock functionality - replace with real data
  const notes = [
    {
      id: "1",
      title: "Quantum Mechanics Introduction",
      course: "Physics 201",
      content: "Key concepts: Wave-particle duality, Heisenberg uncertainty principle, Schrödinger equation. The double-slit experiment demonstrates the fundamental nature of quantum mechanics...",
      createdAt: new Date(),
    },
    {
      id: "2",
      title: "Derivative Rules",
      course: "Math 201",
      content: "Power rule: d/dx(x^n) = nx^(n-1). Product rule: d/dx(uv) = u'v + uv'. Quotient rule: d/dx(u/v) = (u'v - uv')/v^2. Chain rule: d/dx(f(g(x))) = f'(g(x))g'(x)",
      createdAt: new Date(),
      linkedTaskId: "1",
    },
    {
      id: "3",
      title: "Shakespearean Themes",
      course: "English 202",
      content: "Common themes in Shakespeare's works: Love and passion, Power and ambition, Fate vs. free will, Appearance vs. reality, Revenge and justice...",
      createdAt: new Date(),
    },
  ];

  const filteredNotes = notes.filter(
    (note) =>
      searchQuery === "" ||
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Notes</h1>
          <p className="text-muted-foreground mt-1">Your class notes and study materials</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-note">
          <Plus className="h-4 w-4 mr-2" />
          New Note
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-notes"
        />
      </div>

      {filteredNotes.length > 0 ? (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              {...note}
              onEdit={() => console.log("Edit note", note.id)}
              onDelete={() => console.log("Delete note", note.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={StickyNote}
          title={searchQuery ? "No notes found" : "No notes yet"}
          description={
            searchQuery
              ? "Try a different search term"
              : "Create your first note to start organizing your study materials"
          }
          actionLabel={searchQuery ? undefined : "Create Note"}
          onAction={searchQuery ? undefined : () => setCreateDialogOpen(true)}
        />
      )}

      <CreateNoteDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={(note) => console.log("Note created:", note)}
      />
    </div>
  );
}
