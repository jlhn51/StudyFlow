import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Edit, Trash2, CalendarPlus, CalendarX } from "lucide-react";
import { format, differenceInDays } from "date-fns";

export type TaskType = "homework" | "problem-set" | "exam" | "project";

interface TaskCardProps {
  id: string;
  title: string;
  course: string;
  type: TaskType;
  dueDate: Date;
  description?: string;
  googleCalendarEventId?: string | null;
  onEdit?: () => void;
  onDelete?: () => void;
  onSyncCalendar?: () => void;
  onUnsyncCalendar?: () => void;
}

const taskTypeColors: Record<TaskType, string> = {
  "homework": "bg-chart-1/20 text-chart-1 border-chart-1/30",
  "problem-set": "bg-chart-2/20 text-chart-2 border-chart-2/30",
  "exam": "bg-chart-5/20 text-chart-5 border-chart-5/30",
  "project": "bg-chart-3/20 text-chart-3 border-chart-3/30",
};

export function TaskCard({
  id,
  title,
  course,
  type,
  dueDate,
  description,
  googleCalendarEventId,
  onEdit,
  onDelete,
  onSyncCalendar,
  onUnsyncCalendar,
}: TaskCardProps) {
  const daysUntil = differenceInDays(dueDate, new Date());
  const isOverdue = daysUntil < 0;
  const isUrgent = daysUntil >= 0 && daysUntil <= 3;

  const urgencyColor = isOverdue
    ? "text-destructive"
    : isUrgent
    ? "text-chart-4"
    : "text-muted-foreground";

  const isSynced = !!googleCalendarEventId;

  return (
    <Card className="hover-elevate" data-testid={`card-task-${id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={taskTypeColors[type]}>
              {type.replace("-", " ")}
            </Badge>
            <Badge variant="secondary">{course}</Badge>
            {isSynced && (
              <Badge variant="outline" className="text-chart-3 border-chart-3/30">
                Synced
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            {isSynced ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={onUnsyncCalendar}
                data-testid={`button-unsync-calendar-${id}`}
              >
                <CalendarX className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={onSyncCalendar}
                data-testid={`button-sync-calendar-${id}`}
              >
                <CalendarPlus className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onEdit}
              data-testid={`button-edit-task-${id}`}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              data-testid={`button-delete-task-${id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="text-lg font-medium mb-2" data-testid={`text-task-title-${id}`}>
          {title}
        </h3>
        {description && (
          <p className="text-sm text-muted-foreground mb-3">{description}</p>
        )}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>{format(dueDate, "MMM d, yyyy")}</span>
          </div>
          <div className={`flex items-center gap-1 ${urgencyColor}`}>
            <Clock className="h-3.5 w-3.5" />
            <span data-testid={`text-days-until-${id}`}>
              {isOverdue
                ? `${Math.abs(daysUntil)} days overdue`
                : daysUntil === 0
                ? "Due today"
                : `${daysUntil} days left`}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
