import { EmptyState } from "@/components/empty-state";
import { Calendar as CalendarIcon } from "lucide-react";

export default function Calendar() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Calendar</h1>
        <p className="text-muted-foreground mt-1">View your tasks in calendar format</p>
      </div>

      <EmptyState
        icon={CalendarIcon}
        title="Calendar view coming soon"
        description="This feature will show all your tasks and deadlines in a calendar format"
      />
    </div>
  );
}
