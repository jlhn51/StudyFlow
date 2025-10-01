# Student Productivity Platform - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Productivity-Focused)  
**Primary Reference:** Linear + Notion hybrid approach  
**Rationale:** This is a utility-focused productivity tool where efficiency, clarity, and information hierarchy are paramount. Students need quick access to tasks, notes, and deadlines without visual clutter.

**Key Design Principles:**
- **Clarity Over Decoration:** Every element serves a functional purpose
- **Scan-ability:** Students should grasp their workload at a glance
- **Efficiency:** Minimize clicks to create/edit tasks and notes
- **Calm Interface:** Reduce cognitive load during study sessions

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background: 222 15% 11% (deep slate, not pure black)
- Surface: 222 15% 15% (cards, panels)
- Surface Elevated: 222 15% 18% (modals, dropdowns)
- Border: 222 10% 25% (subtle dividers)
- Text Primary: 0 0% 95% (high contrast)
- Text Secondary: 0 0% 65% (descriptions, metadata)

**Brand/Accent Colors:**
- Primary: 220 90% 56% (vibrant blue for CTAs, active states)
- Success: 142 71% 45% (completed tasks, positive feedback)
- Warning: 38 92% 50% (upcoming deadlines, 2-3 days away)
- Danger: 0 84% 60% (overdue tasks, urgent items)

**Task Type Color Coding:**
- Homework: 220 90% 56% (blue)
- Problem Set: 271 81% 56% (purple)
- Exam: 0 84% 60% (red - signifies importance)
- Project: 142 71% 45% (green - ongoing work)

### B. Typography

**Font Families:**
- Primary: 'Inter' (body text, UI elements) - excellent readability
- Monospace: 'JetBrains Mono' (code snippets in notes, task IDs)

**Type Scale:**
- Display (h1): text-4xl font-bold (36px, page headers)
- Heading (h2): text-2xl font-semibold (24px, section titles)
- Subheading (h3): text-lg font-medium (18px, card headers)
- Body: text-base (16px, default text)
- Small: text-sm (14px, metadata, timestamps)
- Tiny: text-xs (12px, labels, badges)

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8 consistently
- Micro spacing (within components): p-2, gap-2
- Standard spacing (between elements): p-4, gap-4, mb-6
- Section spacing (major divisions): py-8, mb-8
- Page margins: px-6 md:px-8

**Grid Structure:**
- Main dashboard: 12-column grid on desktop, single column on mobile
- Sidebar: 280px fixed width (collapsible on mobile)
- Content area: Flexible, max-w-6xl centered
- Card grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for task cards

---

## D. Component Library

### Navigation
**Sidebar (Persistent on Desktop):**
- Fixed left position, dark surface background
- Icons + labels for: Dashboard, Tasks, Notes, Calendar, Settings
- Active state: Background tint (primary color at 10% opacity), border-l-2 accent
- Collapsed state on tablet/mobile reveals on menu click

**Top Bar:**
- User avatar (top-right), notifications bell icon, quick add button (+)
- Search bar (center) with cmd+K shortcut hint
- Breadcrumb navigation for deep pages

### Dashboard Components

**Stats Cards (Top Row):**
- 4-card grid showing: Total Tasks, Due Today, Overdue, Completed This Week
- Large number display (text-3xl font-bold), small label below (text-sm text-secondary)
- Subtle background gradient (primary color at 5% opacity for active metrics)

**Task List View:**
- Compact rows with checkbox, task title, due date, course tag, priority indicator
- Hover state: Slight background lift (surface-elevated color)
- Quick actions on hover: Edit, Delete, Duplicate icons (appear on right)
- Group by: Overdue (red section) → Due Today (orange) → Upcoming (default)

**Calendar View:**
- Month grid with task dots under dates (color-coded by type)
- Click date to see day's tasks in side panel
- Week view option for detailed planning

### Task/Note Creation

**Quick Add Modal:**
- Centered modal (max-w-2xl), dark surface with subtle shadow
- Form fields: Title (large input), Description (textarea), Due Date (date picker), Course (dropdown), Type (button group)
- Auto-focus on title field
- Keyboard shortcuts: Enter to save, Esc to cancel
- Save button (primary color), Cancel (outline variant)

**Rich Text Editor (Notes):**
- Toolbar: Bold, Italic, Heading, List, Link, Code block
- Clean editor area with focus state (border-primary)
- Auto-save indicator (small text, top-right: "Saved 2 minutes ago")
- Link notes to tasks via @ mention autocomplete

### Cards & Lists

**Task Cards:**
- Rounded corners (rounded-lg), border (subtle), padding (p-4)
- Header row: Task type badge + course tag
- Title (text-lg font-medium)
- Due date with countdown (text-sm, color based on urgency)
- Footer: Priority indicator + edit/delete actions

**Course Tags:**
- Small badge (px-2 py-1 rounded-full), background tint of assigned color
- Text color high contrast for readability
- Max 3 tags visible per task, "+2 more" if overflow

### Forms

**Input Fields:**
- Background: surface-elevated color
- Border: Thin (1px), border color from palette
- Focus state: border-primary, subtle glow (ring-2 ring-primary/20)
- Placeholder text: text-secondary
- Error state: border-danger, small helper text below

**Buttons:**
- Primary: bg-primary, rounded-md, px-4 py-2, font-medium
- Secondary: border variant, same hover lift
- Ghost: Transparent, visible on hover (used in toolbars)
- Icon buttons: Square (w-8 h-8), rounded, hover background

### Data Visualization

**Deadline Countdown:**
- Radial progress circle for exams (shows days remaining)
- Color changes as deadline approaches (green → yellow → red)
- Large number in center, label below

**Completion Tracker:**
- Horizontal bar chart showing completed vs. total tasks per week
- Subtle animation on page load (progress fills in)

---

## E. Interactions & States

**Hover Effects:**
- Subtle scale (transform: scale(1.02)) for cards
- Background color shift for buttons and links
- Cursor pointer for all interactive elements

**Loading States:**
- Skeleton screens for dashboard (gray animated pulse)
- Spinner (primary color) for save actions

**Empty States:**
- Centered illustration (simple line art) + message
- Prominent CTA button to create first task/note
- Example: "No tasks yet! Click + to add your first assignment"

**Transitions:**
- Use transition-all duration-200 for most hover states
- Page transitions: Subtle fade (opacity) for route changes
- Modal appearance: Scale from center with backdrop fade

---

## Images

**Hero Section:** None (utility app, not marketing)

**Empty State Illustrations:**
- Place simple, single-color line art SVGs for:
  - Empty task list (clipboard with checkmark)
  - Empty notes section (notebook icon)
  - Empty calendar (calendar icon)
- Use primary color with 60% opacity
- Center illustrations above empty state text

**User Avatars:**
- Circular, 32px × 32px (top bar), 40px × 40px (settings)
- Fallback: Initials on primary background

---

## Responsive Behavior

**Mobile (<768px):**
- Sidebar collapses to hamburger menu
- Task cards stack vertically
- Floating action button (+) bottom-right for quick add
- Bottom navigation bar (Dashboard, Tasks, Notes, Profile icons)

**Tablet (768px-1024px):**
- 2-column grid for task cards
- Sidebar visible with icons only (expands on hover)

**Desktop (>1024px):**
- Full sidebar with labels
- 3-column grid for task cards
- Multi-panel views (list + detail side-by-side)

---

## Accessibility & Polish

- Keyboard navigation: Tab through all interactive elements, Enter/Space to activate
- Focus indicators: 2px ring in primary color
- ARIA labels on icon-only buttons
- Dark mode optimized (all input fields with proper contrast backgrounds)
- Loading skeletons match actual content shape

This design creates a **focused, efficient, and visually cohesive** productivity platform that helps students manage their academic workload without unnecessary distractions.