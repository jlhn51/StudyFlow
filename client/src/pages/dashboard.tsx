import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { StatsCard } from "@/components/stats-card";
import { TaskCard } from "@/components/task-card";
import { EmptyState } from "@/components/empty-state";
import { CreateTaskDialog } from "@/components/create-task-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CheckSquare, Clock, AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { differenceInDays } from "date-fns";
import type { Task } from "@shared/schema";

export default function Dashboard() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/tasks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task deleted successfully" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete task",
        variant: "destructive",
      });
    },
  });

  const syncCalendarMutation = useMutation({
    mutationFn: (id: string) => apiRequest("POST", `/api/tasks/${id}/sync-calendar`),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task synced to Google Calendar" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to sync to Google Calendar",
        variant: "destructive",
      });
    },
  });

  const unsyncCalendarMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/tasks/${id}/sync-calendar`),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task removed from Google Calendar" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to remove from Google Calendar",
        variant: "destructive",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/tasks", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task created successfully" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create task",
        variant: "destructive",
      });
    },
  });

  const now = new Date();
  const dueToday = tasks.filter((task) => {
    const diff = differenceInDays(new Date(task.dueDate), now);
    return diff === 0 && !task.completed;
  }).length;

  const overdue = tasks.filter((task) => {
    const diff = differenceInDays(new Date(task.dueDate), now);
    return diff < 0 && !task.completed;
  }).length;

  const completedThisWeek = tasks.filter((task) => {
    if (!task.completed) return false;
    const taskDate = new Date(task.updatedAt!);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return taskDate >= weekAgo;
  }).length;

  const upcomingTasks = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 6);

  const stats = [
    { title: "Total Tasks", value: tasks.filter(t => !t.completed).length, icon: CheckSquare },
    { title: "Due Today", value: dueToday, icon: Clock },
    { title: "Overdue", value: overdue, icon: AlertCircle },
    { title: "Completed This Week", value: completedThisWeek, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your tasks and deadlines</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-task">
          <Plus className="h-4 w-4 mr-2" />
          New Task
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatsCard key={stat.title} {...stat} />
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Upcoming Tasks</h2>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : upcomingTasks.length > 0 ? (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {upcomingTasks.map((task) => (
              <TaskCard
                key={task.id}
                id={task.id}
                title={task.title}
                course={task.course}
                type={task.type as any}
                dueDate={new Date(task.dueDate)}
                description={task.description || undefined}
                googleCalendarEventId={task.googleCalendarEventId}
                onEdit={() => console.log("Edit task", task.id)}
                onDelete={() => deleteMutation.mutate(task.id)}
                onSyncCalendar={() => syncCalendarMutation.mutate(task.id)}
                onUnsyncCalendar={() => unsyncCalendarMutation.mutate(task.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CheckSquare}
            title="No tasks yet"
            description="Create your first task to start organizing your coursework"
            actionLabel="Create Task"
            onAction={() => setCreateDialogOpen(true)}
          />
        )}
      </div>

      <CreateTaskDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={(task) => createMutation.mutate(task)}
      />
    </div>
  );
}
