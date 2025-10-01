import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertTaskSchema, insertNoteSchema } from "@shared/schema";
import { getUncachableGoogleCalendarClient } from "./googleCalendar";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Task routes
  app.get("/api/tasks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const taskData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData, userId);
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(400).json({ message: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const taskData = insertTaskSchema.partial().parse(req.body);
      const task = await storage.updateTask(id, userId, taskData);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(400).json({ message: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const deleted = await storage.deleteTask(id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // Note routes
  app.get("/api/notes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notes = await storage.getNotes(userId);
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.post("/api/notes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const noteData = insertNoteSchema.parse(req.body);
      const note = await storage.createNote(noteData, userId);
      res.json(note);
    } catch (error) {
      console.error("Error creating note:", error);
      res.status(400).json({ message: "Failed to create note" });
    }
  });

  app.patch("/api/notes/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const noteData = insertNoteSchema.partial().parse(req.body);
      const note = await storage.updateNote(id, userId, noteData);
      if (!note) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.json(note);
    } catch (error) {
      console.error("Error updating note:", error);
      res.status(400).json({ message: "Failed to update note" });
    }
  });

  app.delete("/api/notes/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const deleted = await storage.deleteNote(id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting note:", error);
      res.status(500).json({ message: "Failed to delete note" });
    }
  });

  // Google Calendar sync routes
  app.post("/api/tasks/:id/sync-calendar", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const task = await storage.getTask(id, userId);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      const calendar = await getUncachableGoogleCalendarClient();
      
      const eventStartDate = new Date(task.dueDate);
      eventStartDate.setHours(23, 59, 0, 0);
      
      const eventEndDate = new Date(eventStartDate);
      eventEndDate.setHours(23, 59, 59, 999);

      if (task.googleCalendarEventId) {
        await calendar.events.update({
          calendarId: 'primary',
          eventId: task.googleCalendarEventId,
          requestBody: {
            summary: `${task.course}: ${task.title}`,
            description: task.description || '',
            start: {
              dateTime: eventStartDate.toISOString(),
              timeZone: 'UTC',
            },
            end: {
              dateTime: eventEndDate.toISOString(),
              timeZone: 'UTC',
            },
          },
        });
        res.json({ success: true, action: 'updated', eventId: task.googleCalendarEventId });
      } else {
        const event = await calendar.events.insert({
          calendarId: 'primary',
          requestBody: {
            summary: `${task.course}: ${task.title}`,
            description: task.description || '',
            start: {
              dateTime: eventStartDate.toISOString(),
              timeZone: 'UTC',
            },
            end: {
              dateTime: eventEndDate.toISOString(),
              timeZone: 'UTC',
            },
            reminders: {
              useDefault: false,
              overrides: [
                { method: 'email', minutes: 24 * 60 },
                { method: 'popup', minutes: 60 },
              ],
            },
          },
        });

        await storage.updateTask(id, userId, { googleCalendarEventId: event.data.id || undefined });
        res.json({ success: true, action: 'created', eventId: event.data.id });
      }
    } catch (error) {
      console.error("Error syncing to Google Calendar:", error);
      res.status(500).json({ message: "Failed to sync to Google Calendar" });
    }
  });

  app.delete("/api/tasks/:id/sync-calendar", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const task = await storage.getTask(id, userId);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      if (!task.googleCalendarEventId) {
        return res.status(400).json({ message: "Task is not synced to Google Calendar" });
      }

      const calendar = await getUncachableGoogleCalendarClient();
      await calendar.events.delete({
        calendarId: 'primary',
        eventId: task.googleCalendarEventId,
      });

      await storage.updateTask(id, userId, { googleCalendarEventId: null });
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from Google Calendar:", error);
      res.status(500).json({ message: "Failed to remove from Google Calendar" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
