# Agency Project Tracker

A web-based project & document tracker for Digital Buddies, backed by Supabase with shared workspaces, role-based access control, and storage. Track agency projects, manage team members, and securely share workspace documents with rich interactive previews.

## Stack

- **Frontend:** React 18 + Vite 5 + Vanilla CSS
- **Backend & Database:** Supabase (PostgreSQL + Auth + Storage + Row-Level Security)
- **Deployment:** Vercel (SPA with Serverless `/api/create-user`)

## Roles & Access Control

- **Admin (Workspace Owner):** Full project management, team member creation/role management, and exclusive permission to upload or delete workspace documents.
- **Intern:** Can view, create, and update projects. Can view, preview, and download documents.
- **Boss (Viewer):** Read-only visibility into projects and documents with download and preview access.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Database & Storage Setup**
   - For a fresh database, run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
   - If upgrading an existing database to add the **Documents** section, run [`supabase/migration_documents.sql`](supabase/migration_documents.sql).
   - This sets up the `documents` table, storage bucket, and RLS policies ensuring only admins can upload/delete documents while all workspace members can view, preview, and download them.

3. **Configure Environment Variables**
   Ensure `.env` contains:
   ```env
   VITE_SUPABASE_URL=https://<your-project>.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_...
   SUPABASE_SERVICE_ROLE_KEY=sb_secret_... # for Vercel /api/create-user serverless function
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## Features

- **Dashboard:** Real-time analytics, status breakdowns, hours metrics, and quick overviews.
- **Kanban Board:** Drag-and-drop status workflows with live search, column filtering, and sorting.
- **Project Table:** Search, filter by status, sort by dates/progress/hours, and export to CSV/JSON.
- **Documents Section:**
  - **Admin-Only Upload:** Drag-and-drop or browse files with category tags, custom display names, and notes.
  - **Team-Wide Downloads:** One-click downloads with preserved original filenames.
  - **Rich Interactive Previews:**
    - **PDFs:** Embedded viewer with page navigation and zoom.
    - **Images:** High-res responsive viewer with zoom controls.
    - **Code/Text:** Formatted syntax viewer with copy-to-clipboard.
    - **Audio/Video:** Native HTML5 media players.
    - **Office/Spreadsheet/ZIP:** Formatted file cards with direct download options.
  - **Full-Screen Mode:** Toggle full-screen previews on any device.
- **People Management (Admin only):** Create accounts without email verification, assign roles, and generate recovery reset links.
- **Toast Notifications:** Non-intrusive floating feedback for actions and error handling.
