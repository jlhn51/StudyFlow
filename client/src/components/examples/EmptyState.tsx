import { EmptyState } from "../empty-state";
import { CheckSquare } from "lucide-react";

export default function EmptyStateExample() {
  return (
    <div className="p-4">
      <EmptyState
        icon={CheckSquare}
        title="No tasks yet"
        description="Create your first task to start organizing your coursework"
        actionLabel="Create Task"
        onAction={() => console.log("Action clicked")}
      />
    </div>
  );
}
