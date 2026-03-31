# Feedback Board

A modern, full-stack feedback management platform built with Next.js 14+, TypeScript, Supabase, and shadcn/ui.

## Features

- **Authentication**: Email/password and Google OAuth sign-in
- **CRUD Operations**: Create, read, update, and delete feedback posts
- **Categories**: Bug reports, feature requests, and improvements
- **Status Tracking**: Open, in progress, and closed statuses
- **File Attachments**: Upload images and PDFs (max 5MB)
- **Row Level Security**: Database-level access control with Supabase RLS
- **Real-time Updates**: Instant feedback synchronization
- **Responsive Design**: Mobile-first, professional UI with shadcn/ui
- **Toast Notifications**: User-friendly feedback on all actions

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd feedback-board
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://pneeskkvulesikgsqoia.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBuZWVza2t2dWxlc2lrZ3Nxb2lhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5Njk0NzQsImV4cCI6MjA5MDU0NTQ3NH0.hr_zWdG8S03qz74--gL9IzTcHw8qOmIH9fS7NYZeznM
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

### Profiles Table
- `id` (UUID): Primary key, references auth.users
- `username` (TEXT): Unique username
- `full_name` (TEXT): User's full name
- `avatar_url` (TEXT): Optional profile picture URL
- `created_at` (TIMESTAMP): Auto-generated
- `updated_at` (TIMESTAMP): Auto-updated

### Posts Table
- `id` (UUID): Primary key
- `title` (TEXT): Post title
- `description` (TEXT): Post description
- `category` (TEXT): bug | feature | improvement
- `status` (TEXT): open | in_progress | closed
- `attachment_url` (TEXT): Optional file URL
- `author_id` (UUID): References profiles.id
- `created_at` (TIMESTAMP): Auto-generated
- `updated_at` (TIMESTAMP): Auto-updated

## RLS Policies

### Profiles
- **SELECT**: Public (anyone can read)
- **INSERT**: Authenticated users (own profile only)
- **UPDATE**: Own profile only

### Posts
- **SELECT**: Public (anyone can read)
- **INSERT**: Authenticated users only
- **UPDATE**: Post author only
- **DELETE**: Post author only

### Storage (attachments bucket)
- **SELECT**: Public (anyone can view)
- **INSERT**: Authenticated users only
- **UPDATE**: File owner only
- **DELETE**: File owner only

## Project Structure

```
app/
├── (auth)/
│   ├── login/          # Login page
│   │   ├── page.tsx
│   │   ├── styles.css
│   │   └── widgets/
│   │       └── content.json
│   └── signup/         # Signup page
│       ├── page.tsx
│       ├── styles.css
│       └── widgets/
│           └── content.json
├── auth/
│   └── callback/       # OAuth callback handler
│       └── route.ts
├── dashboard/          # Main dashboard
│   ├── page.tsx
│   ├── styles.css
│   └── widgets/
│       └── content.json
├── create-post/        # Create new post
│   ├── page.tsx
│   ├── styles.css
│   └── widgets/
│       └── content.json
├── post/[id]/          # View/edit post
│   ├── page.tsx
│   ├── styles.css
│   └── widgets/
│       └── content.json
├── layout.tsx
└── page.tsx            # Landing page

lib/
├── supabase/
│   ├── client.ts       # Browser client
│   ├── server.ts       # Server client
│   └── middleware.ts   # Auth middleware
└── types/
    └── database.ts     # TypeScript types

components/
└── ui/                 # shadcn/ui components
```

## Test Account

For testing purposes, you can create a new account or use Google OAuth.

## Known Issues

None at the moment.

## Future Improvements

- Real-time updates with Supabase subscriptions
- Dark mode support
- Full-text search functionality
- Comment system on posts
- Email notifications
- Admin dashboard
- Analytics and reporting

## License

MIT
