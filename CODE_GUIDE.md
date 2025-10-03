# StudyFlow Code Guide for Beginners

This guide explains every file in the StudyFlow project in simple terms. If you're new to programming, this will help you understand what each piece of code does and why it's there.

## Table of Contents
1. [Project Overview](#project-overview)
2. [Shared Code](#shared-code)
3. [Backend (Server)](#backend-server)
4. [Frontend (Client)](#frontend-client)
5. [Configuration Files](#configuration-files)

---

## Project Overview

StudyFlow is divided into three main parts:
- **Shared**: Code that both the frontend and backend use (like data types)
- **Server**: The backend that handles data storage and Google Calendar
- **Client**: The frontend that users see and interact with

---

## Shared Code

### `shared/schema.ts`

**Purpose**: This file defines what our data looks like. Think of it as creating templates for our data.

#### What's in this file:

**1. Database Tables**
```typescript
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email"),
  name: varchar("name"),
  profileImage: varchar("profile_image"),
});
```
- **What it does**: Creates a "users" table in the database
- **Think of it like**: A spreadsheet with columns: id, email, name, profileImage
- **Why we need it**: To store information about each user who signs up

**2. Tasks Table**
```typescript
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  course: varchar("course").notNull(),
  type: varchar("type").notNull(),
  dueDate: timestamp("due_date").notNull(),
  description: text("description"),
  completed: boolean("completed").default(false),
  googleCalendarEventId: varchar("google_calendar_event_id"),
});
```
- **What it does**: Creates a "tasks" table to store student assignments
- **Key fields**:
  - `id`: Unique identifier (like a serial number) for each task
  - `userId`: Links the task to a specific user (so everyone sees only their tasks)
  - `title`: The assignment name (e.g., "Math Homework Chapter 5")
  - `course`: Which class it's for (e.g., "Mathematics 101")
  - `type`: What kind of assignment (homework, exam, project, problem-set)
  - `dueDate`: When it's due
  - `completed`: Whether the student finished it (true/false)
  - `googleCalendarEventId`: If synced to Google Calendar, stores the event ID

**3. Notes Table**
```typescript
export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  course: varchar("course").notNull(),
  content: text("content").notNull(),
  taskId: varchar("task_id").references(() => tasks.id),
});
```
- **What it does**: Creates a "notes" table for class notes
- **Special feature**: `taskId` can link a note to a specific task (optional)

**4. Zod Schemas (Validation)**

Zod schemas are like rules that say "this data must look exactly like this":

```typescript
export const insertTaskSchema = createInsertSchema(tasks, {
  dueDate: z.coerce.date(),
}).omit({ id: true, userId: true, googleCalendarEventId: true });
```
- **What it does**: Defines rules for creating a new task
- **`z.coerce.date()`**: Converts date strings to actual date objects
- **`.omit()`**: Says "don't include id, userId, or googleCalendarEventId when creating a task" (these are set automatically)

**5. TypeScript Types**

These create "types" so TypeScript knows what kind of data to expect:

```typescript
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
```
- **`Task`**: Describes what a complete task looks like when we get it from the database
- **`InsertTask`**: Describes what data we need to create a new task

---

## Backend (Server)

The backend runs on the server and handles:
- Storing and retrieving data
- Connecting to Google Calendar
- User authentication

### `server/db.ts`

**Purpose**: Connects to the PostgreSQL database

```typescript
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql);
```

**Line by line**:
1. Import the tools we need to connect to the database
2. Check if we have a database URL (the address of our database)
3. If not, stop and show an error
4. Create a connection using the database URL
5. Export `db` so other files can use it to talk to the database

### `server/storage.ts`

**Purpose**: Contains all functions that interact with the database. Think of this as a librarian who gets, adds, updates, or removes books (data).

#### Key Functions:

**1. Task Functions**

```typescript
async getTasks(userId: string): Promise<Task[]> {
  return db.select().from(tasks).where(eq(tasks.userId, userId));
}
```
- **What it does**: Gets all tasks for a specific user
- **How**: Asks the database "give me all tasks where userId matches this user"
- **Returns**: A list of tasks

```typescript
async createTask(userId: string, task: InsertTask): Promise<Task> {
  const [newTask] = await db
    .insert(tasks)
    .values({ ...task, userId })
    .returning();
  return newTask;
}
```
- **What it does**: Creates a new task
- **How**: 
  1. Takes the task data and adds the userId to it
  2. Inserts it into the database
  3. Gets back the newly created task (with its ID)
- **Returns**: The new task with all its information

```typescript
async updateTask(taskId: string, userId: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
  const [updated] = await db
    .update(tasks)
    .set(updates)
    .where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)))
    .returning();
  return updated;
}
```
- **What it does**: Updates an existing task
- **How**:
  1. Finds the task by its ID and userId (security: only update your own tasks)
  2. Changes the fields in `updates`
  3. Returns the updated task
- **`Partial<InsertTask>`**: Means you can update some fields, not all

```typescript
async deleteTask(taskId: string, userId: string): Promise<boolean> {
  const result = await db
    .delete(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)))
    .returning();
  return result.length > 0;
}
```
- **What it does**: Deletes a task
- **Returns**: `true` if deleted, `false` if not found

**2. Note Functions**

Similar to task functions but for notes:
- `getNotes()`: Get all notes for a user
- `createNote()`: Create a new note
- `updateNote()`: Update a note
- `deleteNote()`: Delete a note

**3. User Functions**

```typescript
async createOrUpdateUser(id: string, data: Omit<InsertUser, "id">): Promise<User> {
  const [user] = await db
    .insert(users)
    .values({ id, ...data })
    .onConflictDoUpdate({
      target: users.id,
      set: data,
    })
    .returning();
  return user;
}
```
- **What it does**: Creates a user if they don't exist, or updates them if they do
- **When used**: When someone logs in
- **`onConflictDoUpdate`**: If the user already exists (same ID), update their info instead of creating a duplicate

### `server/googleCalendar.ts`

**Purpose**: Handles all Google Calendar operations

#### Key Functions:

```typescript
export async function getCalendarClient(userId: string): Promise<calendar_v3.Calendar> {
  const tokenData = await getTokenForUser(userId);
  
  if (!tokenData?.access_token) {
    throw new Error("No access token available");
  }

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: tokenData.access_token,
  });

  return google.calendar({ version: 'v3', auth: oauth2Client });
}
```
- **What it does**: Creates a connection to Google Calendar for a specific user
- **How**:
  1. Gets the user's Google access token (permission to use their calendar)
  2. Creates an OAuth2 client (Google's way of handling permissions)
  3. Sets up the credentials
  4. Returns a calendar object we can use to create/update/delete events

```typescript
export async function createOrUpdateCalendarEvent(
  userId: string,
  task: Task
): Promise<string> {
  const calendarClient = await getCalendarClient(userId);
  
  const event = {
    summary: `${task.title} (${task.course})`,
    description: task.description || undefined,
    start: {
      dateTime: task.dueDate.toISOString(),
      timeZone: 'America/New_York',
    },
    end: {
      dateTime: new Date(task.dueDate.getTime() + 60 * 60 * 1000).toISOString(),
      timeZone: 'America/New_York',
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 },
        { method: 'popup', minutes: 60 },
      ],
    },
  };
```
- **What it does**: Creates or updates a calendar event
- **The event object**:
  - `summary`: Event title (e.g., "Math Homework (Math 101)")
  - `description`: Task description
  - `start`: When it starts (the due date/time)
  - `end`: When it ends (1 hour after start)
  - `reminders`: Email reminder 24 hours before, popup 1 hour before

```typescript
  if (task.googleCalendarEventId) {
    const response = await calendarClient.events.update({
      calendarId: 'primary',
      eventId: task.googleCalendarEventId,
      requestBody: event,
    });
    return response.data.id!;
  } else {
    const response = await calendarClient.events.insert({
      calendarId: 'primary',
      requestBody: event,
    });
    return response.data.id!;
  }
}
```
- **Logic**: 
  - If `googleCalendarEventId` exists → Update the existing event
  - If not → Create a new event
- **Returns**: The event ID from Google Calendar

```typescript
export async function deleteCalendarEvent(
  userId: string,
  eventId: string
): Promise<void> {
  const calendarClient = await getCalendarClient(userId);
  
  await calendarClient.events.delete({
    calendarId: 'primary',
    eventId: eventId,
  });
}
```
- **What it does**: Deletes a calendar event
- **When used**: When a user clicks "unsync" on a task

### `server/replitAuth.ts`

**Purpose**: Sets up authentication using Replit's login system

```typescript
import passport from "passport";
import { Issuer, Strategy as OpenIDStrategy } from "openid-client";
import type { Request } from "express";

export async function setupAuth() {
  const issuer = await Issuer.discover(process.env.ISSUER_URL as string);
  
  const client = new issuer.Client({
    client_id: "replit",
    client_secret: "",
  });
```
- **What it does**: Connects to Replit's authentication server
- **OIDC (OpenID Connect)**: A secure way to log in using another service
- **Issuer**: The authentication provider (Replit)

```typescript
  passport.use(
    "oidc",
    new OpenIDStrategy(
      {
        client,
        params: {
          redirect_uri: `${process.env.REPLIT_DEV_DOMAIN}/api/callback`,
        },
      },
      (tokenSet: any, done: any) => {
        return done(null, tokenSet.claims());
      }
    )
  );
```
- **What it does**: Tells Passport.js (authentication library) how to log in users
- **`redirect_uri`**: After login, send users back to this URL
- **`tokenSet.claims()`**: User information from Replit (email, name, etc.)

```typescript
  passport.serializeUser((user: any, done) => {
    done(null, user);
  });

  passport.deserializeUser((user: any, done) => {
    done(null, user);
  });
}
```
- **What it does**: Manages user sessions
- **`serializeUser`**: Save user info to the session (so they stay logged in)
- **`deserializeUser`**: Load user info from the session

### `server/routes.ts`

**Purpose**: Defines all API endpoints (URLs that the frontend can call to get or send data)

#### Authentication Routes:

```typescript
app.get("/api/login", passport.authenticate("oidc"));
```
- **What it does**: Starts the login process
- **When called**: When user clicks "Get Started" on landing page

```typescript
app.get(
  "/api/callback",
  passport.authenticate("oidc", {
    successRedirect: "/",
    failureRedirect: "/",
  })
);
```
- **What it does**: Handles the response from Replit after login
- **Redirects**: Sends user to homepage after successful login

```typescript
app.post("/api/logout", (req, res) => {
  req.logout(() => {
    res.json({ success: true });
  });
});
```
- **What it does**: Logs out the user
- **How**: Destroys the session

```typescript
app.get("/api/user", (req, res) => {
  if (req.isAuthenticated()) {
    res.json(req.user);
  } else {
    res.status(401).json({ error: "Not authenticated" });
  }
});
```
- **What it does**: Gets the current logged-in user
- **Logic**: If logged in → send user info, if not → send 401 error

#### Task Routes:

```typescript
app.get("/api/tasks", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const userId = (req.user as any).sub;
  const tasks = await storage.getTasks(userId);
  res.json(tasks);
});
```
- **What it does**: Gets all tasks for the logged-in user
- **Steps**:
  1. Check if user is logged in
  2. Get userId from the session
  3. Ask storage to get tasks for this user
  4. Send tasks as JSON

```typescript
app.post("/api/tasks", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const userId = (req.user as any).sub;
    const validatedTask = insertTaskSchema.parse(req.body);
    const task = await storage.createTask(userId, validatedTask);
    res.json(task);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: "Failed to create task" });
  }
});
```
- **What it does**: Creates a new task
- **Steps**:
  1. Check authentication
  2. Validate the request body using Zod schema
  3. Create the task in the database
  4. Send back the new task
- **Error handling**: If validation fails, send error details

```typescript
app.patch("/api/tasks/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const userId = (req.user as any).sub;
    const task = await storage.updateTask(req.params.id, userId, req.body);
    
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: "Failed to update task" });
  }
});
```
- **What it does**: Updates an existing task
- **`:id`**: URL parameter (e.g., `/api/tasks/123` where 123 is the task ID)
- **Security**: Only updates if the task belongs to the logged-in user

```typescript
app.delete("/api/tasks/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const userId = (req.user as any).sub;
  const success = await storage.deleteTask(req.params.id, userId);
  
  if (!success) {
    return res.status(404).json({ error: "Task not found" });
  }

  res.json({ success: true });
});
```
- **What it does**: Deletes a task
- **Returns**: Success or error

#### Google Calendar Routes:

```typescript
app.post("/api/tasks/:id/sync-calendar", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const userId = (req.user as any).sub;
    const task = await storage.getTaskById(req.params.id, userId);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    const eventId = await createOrUpdateCalendarEvent(userId, task);
    
    const updatedTask = await storage.updateTask(req.params.id, userId, {
      googleCalendarEventId: eventId,
    });

    res.json(updatedTask);
  } catch (error: any) {
    if (error.message.includes("No access token")) {
      return res.status(403).json({ 
        error: "Google Calendar not authorized",
        requiresAuth: true 
      });
    }
    res.status(500).json({ error: "Failed to sync calendar" });
  }
});
```
- **What it does**: Syncs a task to Google Calendar
- **Steps**:
  1. Check authentication
  2. Get the task from database
  3. Create or update the calendar event
  4. Save the event ID to the task
  5. Return the updated task
- **Error handling**: If Google Calendar not authorized, tell frontend

```typescript
app.delete("/api/tasks/:id/sync-calendar", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const userId = (req.user as any).sub;
    const task = await storage.getTaskById(req.params.id, userId);

    if (!task || !task.googleCalendarEventId) {
      return res.status(404).json({ error: "Task not found or not synced" });
    }

    await deleteCalendarEvent(userId, task.googleCalendarEventId);
    
    const updatedTask = await storage.updateTask(req.params.id, userId, {
      googleCalendarEventId: null,
    });

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: "Failed to unsync calendar" });
  }
});
```
- **What it does**: Removes a task from Google Calendar
- **Steps**:
  1. Get the task
  2. Delete the calendar event
  3. Remove the event ID from the task
  4. Return updated task

#### Note Routes:

Similar structure to task routes:
- `GET /api/notes` - Get all notes
- `POST /api/notes` - Create a note
- `PATCH /api/notes/:id` - Update a note
- `DELETE /api/notes/:id` - Delete a note

### `server/index.ts`

**Purpose**: The main server file that starts everything

```typescript
import express from "express";
import session from "express-session";
import passport from "passport";
import { setupAuth } from "./replitAuth";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
```
- **What it does**: Creates an Express app (web server)

```typescript
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
```
- **What it does**: Allows the server to understand JSON and form data from requests

```typescript
app.use(
  session({
    secret: process.env.SESSION_SECRET || "your-secret-key",
    resave: false,
    saveUninitialized: false,
    store: store,
    cookie: {
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    },
  })
);
```
- **What it does**: Sets up sessions so users stay logged in
- **Cookie**: Stores a small piece of data in user's browser for 30 days

```typescript
app.use(passport.initialize());
app.use(passport.session());
```
- **What it does**: Initializes authentication system

```typescript
(async () => {
  await setupAuth();
  const server = registerRoutes(app);
  
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const PORT = 5000;
  server.listen(PORT, "0.0.0.0", () => {
    log(`Server running on port ${PORT}`);
  });
})();
```
- **What it does**: Starts the server
- **Steps**:
  1. Set up authentication
  2. Register all routes
  3. If development → use Vite for hot reloading
  4. If production → serve static files
  5. Listen on port 5000

---

## Frontend (Client)

The frontend is what users see and interact with in their browser.

### `client/src/main.tsx`

**Purpose**: The entry point for the React app

```typescript
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```
- **What it does**: 
  1. Find the element with id="root" in index.html
  2. Create a React root there
  3. Render the App component
- **StrictMode**: Helps catch potential problems in development

### `client/src/App.tsx`

**Purpose**: Main app component with routing and providers

```typescript
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
```
- **What it does**: Imports all the pieces we need
- **Wouter**: Routing library (shows different pages)
- **QueryClient**: Manages API calls and caching
- **Providers**: Wrap the app to provide functionality

```typescript
function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/tasks" component={Tasks} />
      <Route path="/notes" component={Notes} />
      <Route path="/calendar" component={Calendar} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}
```
- **What it does**: Defines which component to show for each URL
- **Example**: Going to `/tasks` shows the Tasks component

```typescript
export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1">
              <header className="flex items-center justify-between p-2 border-b">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <ThemeToggle />
              </header>
              <main className="flex-1 overflow-hidden">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
```
- **What it does**: Sets up the app layout
- **Structure**:
  - Sidebar on the left
  - Header with toggle button and theme switcher
  - Main content area with Router
  - Toast notifications

### `client/src/lib/queryClient.ts`

**Purpose**: Configures React Query for API calls

```typescript
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const response = await fetch(queryKey[0] as string);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      },
    },
  },
});
```
- **What it does**: Creates a default way to fetch data
- **How it works**:
  1. Takes the queryKey (URL)
  2. Fetches from that URL
  3. If successful, returns JSON data
  4. If error, throws an error

```typescript
export async function apiRequest(
  method: "POST" | "PATCH" | "DELETE",
  url: string,
  data?: any
) {
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  return response.json();
}
```
- **What it does**: Helper function for POST, PATCH, DELETE requests
- **Parameters**:
  - `method`: HTTP method
  - `url`: API endpoint
  - `data`: Data to send (optional)

### `client/src/hooks/useAuth.ts`

**Purpose**: Custom hook for authentication

```typescript
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

export function useAuth() {
  const [, setLocation] = useLocation();

  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/user"],
    retry: false,
  });
```
- **What it does**: Fetches the current user
- **`retry: false`**: Don't retry if user is not logged in

```typescript
  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/logout"),
    onSuccess: () => {
      queryClient.clear();
      setLocation("/");
    },
  });
```
- **What it does**: Logs out the user
- **onSuccess**: 
  1. Clear all cached data
  2. Redirect to landing page

```typescript
  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    logout: () => logoutMutation.mutate(),
  };
}
```
- **What it returns**: User info, loading state, auth status, logout function

### `client/src/pages/dashboard.tsx`

**Purpose**: The main dashboard page

#### Key Parts:

**1. Fetch Tasks**
```typescript
const { data: tasks = [], isLoading } = useQuery<Task[]>({
  queryKey: ["/api/tasks"],
});
```
- **What it does**: Gets all tasks from the API
- **Default value**: Empty array if no data

**2. Calculate Statistics**
```typescript
const totalTasks = tasks.filter(t => !t.completed).length;
const dueTodayCount = tasks.filter(t => {
  if (t.completed) return false;
  const dueDate = new Date(t.dueDate);
  const today = new Date();
  return dueDate.toDateString() === today.toDateString();
}).length;
```
- **What it does**: Counts tasks by category
- **Logic**: Filter tasks based on conditions

**3. Task Mutations**
```typescript
const toggleCompleteMutation = useMutation({
  mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
    apiRequest("PATCH", `/api/tasks/${id}`, { completed }),
  onSuccess: async () => {
    await queryClient.refetchQueries({ queryKey: ["/api/tasks"] });
  },
});
```
- **What it does**: Toggles task completion
- **onSuccess**: Refetch tasks to update the UI

**4. Calendar Sync Mutations**
```typescript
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
        description: "Please authorize Google Calendar access",
        action: (
          <ToastAction altText="Authorize" onClick={handleAuthorizeCalendar}>
            Authorize
          </ToastAction>
        ),
      });
    }
  },
});
```
- **What it does**: Syncs a task to Google Calendar
- **Error handling**: If unauthorized, show toast with authorize button

**5. Render UI**
```typescript
return (
  <div className="p-6 space-y-6">
    <div className="flex justify-between items-center">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <CreateTaskDialog />
    </div>

    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Total Tasks"
        value={totalTasks}
        icon={<ListTodo className="h-4 w-4" />}
      />
      {/* More stats cards */}
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Upcoming Tasks</CardTitle>
      </CardHeader>
      <CardContent>
        {upcomingTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onSyncCalendar={handleSyncCalendar}
            onUnsyncCalendar={handleUnsyncCalendar}
          />
        ))}
      </CardContent>
    </Card>
  </div>
);
```
- **What it does**: Renders the dashboard UI
- **Structure**:
  - Header with title and "New Task" button
  - Stats cards showing counts
  - List of upcoming tasks

### `client/src/pages/tasks.tsx`

**Purpose**: Tasks management page with filtering

#### Key Features:

**1. Filters**
```typescript
const [typeFilter, setTypeFilter] = useState<string>("all");
const [courseFilter, setCourseFilter] = useState<string>("all");

const filteredTasks = tasks.filter((task) => {
  if (typeFilter !== "all" && task.type !== typeFilter) return false;
  if (courseFilter !== "all" && task.course !== courseFilter) return false;
  return true;
});
```
- **What it does**: Filters tasks by type and course
- **Logic**: Only show tasks that match selected filters

**2. UI with Tabs**
```typescript
<Tabs value={typeFilter} onValueChange={setTypeFilter}>
  <TabsList>
    <TabsTrigger value="all">All</TabsTrigger>
    <TabsTrigger value="homework">Homework</TabsTrigger>
    <TabsTrigger value="problem-set">Problem Sets</TabsTrigger>
    <TabsTrigger value="exam">Exams</TabsTrigger>
    <TabsTrigger value="project">Projects</TabsTrigger>
  </TabsList>
</Tabs>
```
- **What it does**: Tabs to filter by task type
- **Value**: Currently selected tab
- **onValueChange**: Update filter when tab clicked

### `client/src/components/task-card.tsx`

**Purpose**: Displays a single task with actions

```typescript
export function TaskCard({ 
  task, 
  onToggleComplete, 
  onEdit, 
  onDelete,
  onSyncCalendar,
  onUnsyncCalendar 
}: TaskCardProps) {
```
- **Props**: Task data and callback functions

**1. Compute Urgency**
```typescript
const getUrgency = (dueDate: Date, completed: boolean): "overdue" | "urgent" | "normal" => {
  if (completed) return "normal";
  
  const now = new Date();
  const due = new Date(dueDate);
  
  if (due < now) return "overdue";
  
  const diffTime = due.getTime() - now.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  
  if (diffDays <= 2) return "urgent";
  
  return "normal";
};
```
- **What it does**: Determines if task is overdue, urgent, or normal
- **Logic**:
  - If completed → normal
  - If due date passed → overdue
  - If due within 2 days → urgent
  - Otherwise → normal

**2. Compute Time Until Due**
```typescript
const getTimeUntilDue = (dueDate: Date): string => {
  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due.getTime() - now.getTime();
  
  if (diffMs < 0) return "Overdue";
  
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  if (diffDays > 0) return `${diffDays}d ${diffHours}h`;
  return `${diffHours}h`;
};
```
- **What it does**: Shows how much time until due date
- **Format**: "3d 5h" or "5h" or "Overdue"

**3. Render Sync Status**
```typescript
const isSynced = !!task.googleCalendarEventId;

{isSynced && (
  <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
    <Check className="w-3 h-3 mr-1" />
    Synced
  </Badge>
)}
```
- **What it does**: Shows "Synced" badge if task is in Google Calendar
- **Logic**: `!!task.googleCalendarEventId` → true if event ID exists

**4. Sync/Unsync Buttons**
```typescript
{isSynced ? (
  <Button
    variant="ghost"
    size="icon"
    onClick={() => onUnsyncCalendar?.(task.id)}
    data-testid={`button-unsync-calendar-${task.id}`}
  >
    <CalendarX className="h-4 w-4" />
  </Button>
) : (
  <Button
    variant="ghost"
    size="icon"
    onClick={() => onSyncCalendar?.(task.id)}
    data-testid={`button-sync-calendar-${task.id}`}
  >
    <CalendarPlus className="h-4 w-4" />
  </Button>
)}
```
- **What it does**: Shows unsync button if synced, sync button if not
- **Conditional rendering**: Different button based on sync status

### `client/src/components/create-task-dialog.tsx`

**Purpose**: Dialog for creating/editing tasks

**1. Form Setup**
```typescript
const form = useForm<InsertTask>({
  resolver: zodResolver(insertTaskSchema),
  defaultValues: task || {
    title: "",
    course: "",
    type: "homework",
    dueDate: new Date(),
    description: "",
    completed: false,
  },
});
```
- **What it does**: Sets up form with validation
- **Resolver**: Uses Zod schema for validation
- **Default values**: Empty form or existing task data (for editing)

**2. Submit Handler**
```typescript
const onSubmit = (data: InsertTask) => {
  if (task) {
    editMutation.mutate({ id: task.id, ...data });
  } else {
    createMutation.mutate(data);
  }
};
```
- **What it does**: Creates or updates task based on whether we're editing
- **Logic**: If `task` exists → edit, otherwise → create

**3. Form Fields**
```typescript
<FormField
  control={form.control}
  name="title"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Title</FormLabel>
      <FormControl>
        <Input placeholder="e.g., Complete Math Homework" {...field} />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```
- **What it does**: Renders a form field with label, input, and error message
- **`{...field}`**: Spreads field props (value, onChange, etc.)

### `client/src/lib/authUtils.ts`

**Purpose**: Helper functions for authentication

```typescript
export function isUnauthorizedError(error: any): boolean {
  return error?.requiresAuth === true || 
         error?.error?.includes("not authorized") ||
         error?.error?.includes("No access token");
}
```
- **What it does**: Checks if an error means user needs to authorize Google Calendar
- **Used in**: Error handling for calendar sync

```typescript
export function handleAuthorizeCalendar() {
  window.open(
    "https://replit.com/@username/project-name#calendar-connector",
    "_blank"
  );
}
```
- **What it does**: Opens Replit's integration page to authorize Google Calendar
- **Note**: This is a simplified version; actual implementation may vary

---

## Configuration Files

### `tailwind.config.ts`

**Purpose**: Configures Tailwind CSS styling

```typescript
export default {
  darkMode: ["class"],
  content: [
    "./client/index.html",
    "./client/src/**/*.{ts,tsx}",
  ],
```
- **darkMode**: Use class-based dark mode (add/remove "dark" class)
- **content**: Files to scan for Tailwind classes

```typescript
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        // ... more colors
      },
    },
  },
```
- **colors**: Uses CSS variables from index.css
- **Why**: Allows dynamic theming

### `vite.config.ts`

**Purpose**: Configures Vite (build tool)

```typescript
export default defineConfig({
  plugins: [
    react(),
    replitDevBanner(),
    cartographer(),
    runtimeErrorModal(),
  ],
```
- **plugins**: Add React support and Replit-specific tools

```typescript
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client/src"),
      "@shared": path.resolve(__dirname, "./shared"),
      "@assets": path.resolve(__dirname, "./attached_assets"),
    },
  },
```
- **alias**: Shortcut paths
- **Example**: `import X from "@/components/X"` instead of `"../../components/X"`

### `tsconfig.json`

**Purpose**: TypeScript configuration

```typescript
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```
- **What it does**: Tells TypeScript how to check your code
- **strict**: Enable all strict type checking
- **noUnusedLocals**: Warn about unused variables

---

## Key Concepts for Beginners

### 1. Frontend vs Backend

- **Frontend (Client)**: What users see and interact with in their browser. Written in React.
- **Backend (Server)**: Runs on a server, handles data storage and business logic. Written in Express.

### 2. API (Application Programming Interface)

Think of APIs as a restaurant:
- **Frontend**: The customer (orders food)
- **API Endpoint**: The menu (what you can order)
- **Backend**: The kitchen (prepares the order)

Example: `GET /api/tasks` is like ordering "give me all my tasks"

### 3. React Hooks

Special functions that let you use React features:
- **useState**: Store data that can change (like a variable that triggers re-render)
- **useQuery**: Fetch data from an API
- **useMutation**: Send data to an API (create, update, delete)
- **useEffect**: Run code when something changes

### 4. TypeScript Types

Types tell TypeScript what kind of data to expect:
```typescript
function greet(name: string): string {
  return `Hello, ${name}!`;
}
```
- `name: string` → name must be text
- `: string` after ) → function returns text

### 5. Async/Await

Used for operations that take time (like API calls):
```typescript
async function getTasks() {
  const response = await fetch("/api/tasks");
  const data = await response.json();
  return data;
}
```
- `async`: This function does asynchronous work
- `await`: Wait for this to finish before continuing

### 6. Props

Data passed from parent to child component:
```typescript
function TaskCard({ task }: { task: Task }) {
  return <div>{task.title}</div>;
}
```
- `{ task }`: Destructure the props object
- `{ task: Task }`: task is of type Task

### 7. State Management

React Query manages server data:
- **Queries**: Fetch data (GET requests)
- **Mutations**: Change data (POST, PATCH, DELETE)
- **Cache**: Stores data so you don't refetch unnecessarily

### 8. Routing

Wouter shows different pages without reloading:
```typescript
<Route path="/tasks" component={Tasks} />
```
- When URL is `/tasks`, show Tasks component

---

## Common Patterns

### 1. Protected Routes

```typescript
if (!req.isAuthenticated()) {
  return res.status(401).json({ error: "Not authenticated" });
}
```
- Check if user is logged in before doing anything

### 2. Error Handling

```typescript
try {
  // Try to do something
} catch (error) {
  // If it fails, handle the error
  res.status(500).json({ error: "Something went wrong" });
}
```

### 3. Optimistic Updates

```typescript
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
}
```
- After changing data, refetch to show updated info

### 4. Conditional Rendering

```typescript
{isLoading ? (
  <Skeleton />
) : (
  <TaskCard task={task} />
)}
```
- Show skeleton while loading, then show real data

---

## Tips for Understanding the Code

1. **Start with the data**: Look at `schema.ts` to understand what data we're working with
2. **Follow the flow**: User clicks button → Frontend calls API → Backend processes → Database updated → Frontend refetches
3. **Read component names**: `CreateTaskDialog` = dialog for creating tasks
4. **Look for patterns**: Similar code for tasks and notes
5. **Use comments**: Read inline comments for explanations
6. **Test small changes**: Modify one thing and see what happens

---

## Next Steps

To learn more:
1. **React docs**: reactjs.org
2. **TypeScript docs**: typescriptlang.org
3. **Express docs**: expressjs.com
4. **Drizzle ORM docs**: orm.drizzle.team
5. **TanStack Query docs**: tanstack.com/query

**Happy coding!** 🚀
