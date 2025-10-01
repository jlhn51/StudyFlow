import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckSquare, StickyNote, Calendar, Clock, Bell, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckSquare className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">StudyFlow</span>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login">Sign In</a>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-hero-title">
            Your Complete Student Productivity Platform
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Organize your coursework, manage deadlines, and never miss an assignment with smart task management and rich note-taking
          </p>
          <Button size="lg" asChild data-testid="button-get-started">
            <a href="/api/login">Get Started Free</a>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-16">
          <Card>
            <CardContent className="p-6">
              <CheckSquare className="h-10 w-10 text-chart-1 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Smart Task Management</h3>
              <p className="text-sm text-muted-foreground">
                Organize assignments by course, type, and deadline with automatic urgency tracking
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Clock className="h-10 w-10 text-chart-4 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Deadline Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Never miss a due date with intelligent countdown timers and priority sorting
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <StickyNote className="h-10 w-10 text-chart-3 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Rich Note-Taking</h3>
              <p className="text-sm text-muted-foreground">
                Create organized class notes and link them directly to related tasks
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Calendar className="h-10 w-10 text-chart-2 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Calendar View</h3>
              <p className="text-sm text-muted-foreground">
                Visualize all your deadlines and tasks in an organized calendar format
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Bell className="h-10 w-10 text-chart-5 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Email Reminders</h3>
              <p className="text-sm text-muted-foreground">
                Get automatic reminders before deadlines based on assignment type
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Users className="h-10 w-10 text-chart-1 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Future: Collaboration</h3>
              <p className="text-sm text-muted-foreground">
                Share notes and tasks with classmates for group projects (coming soon)
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to boost your productivity?</h2>
          <p className="text-muted-foreground mb-6">
            Join students who are staying organized and on top of their coursework
          </p>
          <Button size="lg" asChild data-testid="button-sign-up">
            <a href="/api/login">Sign Up Now</a>
          </Button>
        </div>
      </main>

      <footer className="border-t mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>© 2024 StudyFlow. Your complete student productivity solution.</p>
        </div>
      </footer>
    </div>
  );
}
