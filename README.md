# StudyFlow - Student Productivity Platform

StudyFlow is a comprehensive student productivity platform designed to help students manage their academic workload effectively. The application combines task management, note-taking, and deadline tracking with Google Calendar integration to ensure students never miss a deadline.

## 🌟 Features

### Task Management
- **Create & Organize Tasks**: Add homework, problem sets, exams, and projects
- **Course Organization**: Group tasks by course for easy management
- **Smart Deadline Tracking**: Automatic urgency detection (overdue, urgent within 2 days, or normal)
- **Task Filtering**: Filter tasks by type and course
- **Completion Tracking**: Mark tasks as complete and track your progress

### Google Calendar Integration
- **One-Click Sync**: Sync any task to your Google Calendar instantly
- **Automatic Reminders**: Get email reminders 24 hours before and popup reminders 1 hour before due dates
- **Visual Status**: See which tasks are synced with a "Synced" badge
- **Easy Management**: Unsync tasks from your calendar anytime
- **Auto Updates**: When you update a synced task, re-sync to update the calendar event

### Note Taking
- **Organized Notes**: Create and organize class notes by course
- **Task Linking**: Link notes to specific tasks for assignment-related content
- **Search Functionality**: Quickly find notes across all courses
- **Rich Content**: Add detailed content to your notes

### Dashboard
- **Quick Stats**: See total tasks, tasks due today, overdue tasks, and completed tasks this week
- **Upcoming Tasks**: View all upcoming deadlines sorted by date
- **Visual Indicators**: Color-coded task types (Homework: blue, Problem Set: purple, Exam: red, Project: green)

### Authentication
- **Secure Login**: Login with Replit Auth (OpenID Connect)
- **User Privacy**: Your data is private and secure
- **Session Management**: Stay logged in across sessions

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- A Replit account (for authentication and deployment)
- Google account (for calendar integration)

### Installation

1. **Clone the repository** (or open in Replit)

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up the database**:
   The PostgreSQL database is already configured in Replit. The schema will be automatically created when you run the application.

4. **Connect Google Calendar**:
   - The Google Calendar integration is set up through Replit's connector
   - You'll be prompted to authorize access when you first sync a task

5. **Start the application**:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5000` or your Replit URL.

## 📖 How to Use

### Creating Your First Task

1. **Login**: Click "Get Started Free" on the landing page
2. **Navigate to Dashboard**: After login, you'll see your dashboard
3. **Click "New Task"**: A dialog will open
4. **Fill in the details**:
   - Title: What's the assignment?
   - Course: Which class is it for?
   - Type: Homework, Problem Set, Exam, or Project
   - Due Date: When is it due?
   - Description: Any additional details
5. **Submit**: Your task appears on the dashboard

### Syncing Tasks to Google Calendar

1. **Find your task**: On the Dashboard or Tasks page
2. **Click the calendar icon**: The calendar-plus icon on the task card
3. **Authorize (first time only)**: Grant access to your Google Calendar
4. **Done**: The task is now in your Google Calendar with reminders!

To unsync a task, click the calendar-x icon on synced tasks.

### Creating Notes

1. **Navigate to Notes page**: Use the sidebar navigation
2. **Click "New Note"**
3. **Fill in the details**:
   - Title: Note title
   - Course: Which class
   - Content: Your notes
   - (Optional) Link to a task
4. **Submit**: Your note is saved

### Managing Tasks

- **Filter by type**: Use the tabs (All, Homework, Problem Set, Exam, Project)
- **Filter by course**: Use the course dropdown
- **Mark complete**: Click the checkbox on any task
- **Edit/Delete**: Click the edit or delete buttons on task cards

## 🎨 Design

StudyFlow features a modern, productivity-focused design:
- **Dark Mode First**: Optimized for extended study sessions
- **Color-Coded Tasks**: Quick visual identification of task types
- **Clean Interface**: Inspired by Linear and Notion
- **Responsive**: Works on desktop and mobile devices

## 🏗️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Wouter** for routing
- **TanStack Query** for server state management
- **shadcn/ui** + **Radix UI** for accessible components
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Backend
- **Express.js** for API server
- **TypeScript** for type safety
- **Drizzle ORM** for database operations
- **PostgreSQL** (Neon serverless) for data storage
- **Passport.js** for authentication
- **Google Calendar API** for calendar integration

### Authentication & Services
- **Replit Auth** (OpenID Connect) for user authentication
- **Google Calendar API** via Replit connector
- **Session-based** authentication with PostgreSQL storage

## 📁 Project Structure

```
studyflow/
├── client/                 # Frontend React application
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── pages/          # Page components (Dashboard, Tasks, Notes, etc.)
│       ├── hooks/          # Custom React hooks
│       ├── lib/            # Utility functions and configurations
│       └── App.tsx         # Main app component with routing
├── server/                 # Backend Express application
│   ├── db.ts              # Database connection
│   ├── googleCalendar.ts  # Google Calendar integration
│   ├── replitAuth.ts      # Authentication setup
│   ├── routes.ts          # API endpoints
│   ├── storage.ts         # Database operations
│   └── index.ts           # Server entry point
├── shared/                 # Shared code between frontend and backend
│   └── schema.ts          # Database schema and TypeScript types
└── design_guidelines.md    # Design system documentation
```

## 🔐 Environment Variables

The following environment variables are automatically configured in Replit:
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption
- `ISSUER_URL`: Replit Auth OIDC issuer URL
- `REPLIT_DB_URL`: (if needed)

## 🧪 Testing

The application has been manually tested to ensure all features work correctly:
- User authentication flow (login/logout with Replit Auth)
- Task creation, editing, deletion, and completion
- Google Calendar sync and unsync functionality
- Note creation, editing, and deletion
- Dashboard statistics and filtering
- UI responsiveness and dark mode

**Note**: Automated test suites are planned for future development. Currently, all features have been verified through manual testing in development and production environments.

## 📝 API Endpoints

### Authentication
- `GET /api/login` - Initiate OIDC login
- `GET /api/callback` - OIDC callback handler
- `POST /api/logout` - Logout user
- `GET /api/user` - Get current user info

### Tasks
- `GET /api/tasks` - Get all tasks for current user
- `POST /api/tasks` - Create a new task
- `PATCH /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task
- `POST /api/tasks/:id/sync-calendar` - Sync task to Google Calendar
- `DELETE /api/tasks/:id/sync-calendar` - Unsync task from Google Calendar

### Notes
- `GET /api/notes` - Get all notes for current user
- `POST /api/notes` - Create a new note
- `PATCH /api/notes/:id` - Update a note
- `DELETE /api/notes/:id` - Delete a note

## 🤝 Contributing

This is a student project. If you'd like to contribute:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is for educational purposes.

## 🆘 Support

If you encounter any issues:
1. Check the console for error messages
2. Verify you're logged in
3. Make sure Google Calendar is authorized
4. Try refreshing the page

## 🚀 Future Features

Planned enhancements for Phase 2:
- Email reminders for upcoming deadlines
- AI-powered note summarization
- Study plan generation based on tasks
- Real-time collaboration for group projects
- Calendar view with monthly/weekly layouts
- Mobile app
- Integration with learning management systems (Canvas, Blackboard)

## 👨‍💻 Developer

Built with ❤️ to help students stay organized and succeed in their studies.

---

**Happy Studying! 📚✨**
