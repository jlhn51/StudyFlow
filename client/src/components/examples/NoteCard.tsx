import { NoteCard } from "../note-card";

export default function NoteCardExample() {
  return (
    <div className="p-4 max-w-md">
      <NoteCard
        id="1"
        title="Quantum Mechanics Introduction"
        course="Physics 201"
        content="Key concepts: Wave-particle duality, Heisenberg uncertainty principle, Schrödinger equation. The double-slit experiment demonstrates..."
        createdAt={new Date()}
        onEdit={() => console.log("Edit clicked")}
        onDelete={() => console.log("Delete clicked")}
      />
    </div>
  );
}
