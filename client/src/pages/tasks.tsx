import { useState } from "react";
import { TaskCard } from "@/components/task-card";
import { EmptyState } from "@/components/empty-state";
import { CreateTaskDialog } from "@/components/create-task-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckSquare, Plus, Filter } from "lucide-react";
import { addDays, subDays } from "date-fns";

export default function Tasks() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [filterCourse, setFilterCourse] = useState("all");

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
    {
      id: "4",
      title: "Research Paper Draft",
      course: "English 202",
      type: "project" as const,
      dueDate: addDays(new Date(), 20),
      description: "Submit first draft of research paper on Shakespeare",
    },
    {
      id: "5",
      title: "Late Assignment",
      course: "History 101",
      type: "homework" as const,
      dueDate: subDays(new Date(), 2),
      description: "Essay on World War II",
    },
  ];

  const courses = ["all", ...Array.from(new Set(tasks.map((t) => t.course)))];

  const filteredTasks = tasks.filter((task) => {
    if (filterType !== "all" && task.type !== filterType) return false;
    if (filterCourse !== "all" && task.course !== filterCourse) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Tasks</h1>
          <p className="text-muted-foreground mt-1">Manage all your assignments and deadlines</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-task">
          <Plus className="h-4 w-4 mr-2" />
          New Task
        </Button>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filters:</span>
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-type">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="homework">Homework</SelectItem>
            <SelectItem value="problem-set">Problem Set</SelectItem>
            <SelectItem value="exam">Exam</SelectItem>
            <SelectItem value="project">Project</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterCourse} onValueChange={setFilterCourse}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-course">
            <SelectValue placeholder="All Courses" />
          </SelectTrigger>
          <SelectContent>
            {courses.map((course) => (
              <SelectItem key={course} value={course}>
                {course === "all" ? "All Courses" : course}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredTasks.length > 0 ? (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => (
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
          title="No tasks found"
          description="Try adjusting your filters or create a new task"
          actionLabel="Create Task"
          onAction={() => setCreateDialogOpen(true)}
        />
      )}

      <CreateTaskDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={(task) => console.log("Task created:", task)}
      />
    </div>
  );
}
