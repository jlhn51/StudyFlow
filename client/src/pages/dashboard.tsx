import { useState } from "react";
import { StatsCard } from "@/components/stats-card";
import { TaskCard } from "@/components/task-card";
import { EmptyState } from "@/components/empty-state";
import { CreateTaskDialog } from "@/components/create-task-dialog";
import { Button } from "@/components/ui/button";
import { CheckSquare, Clock, AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { addDays } from "date-fns";

export default function Dashboard() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  
  // todo: remove mock functionality - replace with real data
  const tasks = [
    {
      id: "1",
      title: "Complete Calculus Problem Set",
      course: "Math 201",
      type: "problem-set" as const,
      dueDate: addDays(new Date(), 2),
      description: "Problems 15-30 from chapter 8",
    },
    {
      id: "2",
      title: "Physics Lab Report",
      course: "Physics 101",
      type: "homework" as const,
      dueDate: addDays(new Date(), 5),
      description: "Write up findings from pendulum experiment",
    },
    {
      id: "3",
      title: "Midterm Exam",
      course: "Chemistry 301",
      type: "exam" as const,
      dueDate: addDays(new Date(), 12),
    },
  ];

  const stats = [
    { title: "Total Tasks", value: tasks.length, icon: CheckSquare, trend: "+2 from last week" },
    { title: "Due Today", value: 0, icon: Clock },
    { title: "Overdue", value: 0, icon: AlertCircle },
    { title: "Completed This Week", value: 8, icon: CheckCircle2, trend: "+3 from last week" },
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
        {tasks.length > 0 ? (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                {...task}
                onEdit={() => console.log("Edit task", task.id)}
                onDelete={() => console.log("Delete task", task.id)}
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
        onSubmit={(task) => console.log("Task created:", task)}
      />
    </div>
  );
}
