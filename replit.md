# StudyFlow - Student Productivity Platform

## Overview

StudyFlow is a comprehensive student productivity platform designed to help students manage their academic workload effectively. The application combines task management, note-taking, and deadline tracking with a focus on clarity and efficiency. Built with a modern tech stack, it features a clean, productivity-focused interface inspired by Linear and Notion's design principles.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18+ with TypeScript for type safety and developer experience
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and data synchronization

**UI Component System:**
- Radix UI primitives for accessible, unstyled component foundations
- shadcn/ui design system with customized "new-york" style variant
- Tailwind CSS for utility-first styling with custom design tokens
- Dark mode as the primary theme with light mode support via CSS variables

**Design Philosophy:**
- Productivity-focused interface prioritizing clarity over decoration
- Custom color palette with semantic task type color coding (homework: blue, problem-set: purple, exam: red, project: green)
- Typography system using Inter for UI elements and JetBrains Mono for code snippets
- Consistent spacing and elevation system through hover/active states

### Backend Architecture

**Server Framework:**
- Express.js for REST API endpoints
- TypeScript for type-safe server-side code
- Session-based authentication using express-session

**API Design:**
- RESTful endpoints organized by resource type (tasks, notes, users)
- Middleware-based request logging and error handling
- JSON request/response format
- Centralized error handling with appropriate HTTP status codes

**Authentication & Authorization:**
- Replit Auth (OpenID Connect) for user authentication
- Passport.js strategy for OIDC integration
- Session storage in PostgreSQL for persistence
- User identification via OIDC claims (sub field)
- Row-level security ensuring users can only access their own data

### Data Storage & ORM

**Database:**
- PostgreSQL via Neon serverless adapter
- WebSocket connections for serverless compatibility
- Connection pooling for performance

**ORM & Schema Management:**
- Drizzle ORM for type-safe database queries
- Schema-first approach with TypeScript type inference
- Zod integration for runtime validation
- Migration system via drizzle-kit

**Data Models:**
- Users: Authentication profile with optional metadata (email, name, profile image)
- Tasks: Course assignments with type categorization, due dates, completion status
- Notes: Rich text content linked to courses with optional task associations
- Sessions: Server-side session storage for auth persistence

### External Dependencies

**Authentication:**
- Replit OpenID Connect provider for user authentication
- Session management via connect-pg-simple (PostgreSQL session store)

**Database:**
- Neon serverless PostgreSQL for cloud-hosted database
- Environment-based connection string configuration

**UI Libraries:**
- Radix UI component primitives (30+ components)
- Lucide React for consistent iconography
- date-fns for date manipulation and formatting
- cmdk for command palette functionality

**Development Tools:**
- Replit-specific Vite plugins for development experience (cartographer, dev-banner, runtime-error-modal)
- ESBuild for production server bundling
- TypeScript compiler for type checking

**Third-Party Services:**
- Font delivery via Google Fonts (Inter, JetBrains Mono)
- No external email service configured yet (planned feature based on design docs)