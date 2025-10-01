import { TaskCard } from "../task-card";
import { addDays } from "date-fns";

export default function TaskCardExample() {
  return (
    <div className="p-4 max-w-md">
      <TaskCard
        id="1"
        title="Complete Math Assignment"
        course="Math 101"
        type="homework"
        dueDate={addDays(new Date(), 3)}
        description="Solve problems 1-20 from chapter 5"
        onEdit={() => console.log("Edit clicked")}
        onDelete={() => console.log("Delete clicked")}
      />
    </div>
  );
}
