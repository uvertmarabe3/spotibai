# Spotibai 🎧

A modern, responsive, Spotify-inspired music streaming web app built with React, Vite, Bootstrap 5, and Supabase.

## Tech Stack

- React 18 + Vite
- React Router v6
- Bootstrap 5 + Bootstrap Icons
- Supabase (Postgres, Auth, Storage, Row Level Security)
- react-toastify for notifications
- Deployment-ready for Vercel

## Features

- Spotify-style dark theme, fully responsive (desktop/tablet/mobile), with a bottom mobile nav
- Email/password auth: login, register, forgot password, reset password, protected routes
- Home page: featured, trending, recently added songs, and recommended playlists
- Instant search across songs, artists, albums
- Persistent bottom music player: play/pause, next/previous, seek, volume, shuffle, repeat
- Library: user playlists, Liked Songs, recently played
- Playlist management: create, rename/describe/re-cover, delete, add/remove songs
- Admin dashboard: upload/edit/delete songs (audio + cover to Supabase Storage), manage user admin access
- Toast notifications, loading states, and empty states throughout

## 1. Project Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your Supabase project's URL and anon key (Project Settings → API):

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## 2. Supabase Setup

1. Create a new project at https://supabase.com.
2. Open the SQL editor and run the contents of `supabase/schema.sql`. This creates:
   - `profiles`, `songs`, `playlists`, `playlist_songs`, `favorites`, `recently_played` tables
   - A trigger that auto-creates a `profiles` row when a user signs up
   - Row Level Security policies for every table
   - Public storage buckets: `songs`, `covers`, `avatars`
3. In **Authentication → URL Configuration**, set your site URL (e.g. `http://localhost:5173` for local dev, your Vercel domain in production) and add `/reset-password` as an allowed redirect.
4. To make your own account an admin (so you can access `/admin`), run in the SQL editor:
   ```sql
   update public.profiles set is_admin = true where email = 'you@example.com';
   ```

## 3. Run locally

```bash
npm run dev
```

Visit http://localhost:5173.

## 4. Build & Deploy

```bash
npm run build
```

This project is Vercel-ready:

1. Push this repo to GitHub.
2. Import it in Vercel.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Environment Variables in the Vercel project settings.
4. Deploy — `vercel.json` already includes the SPA rewrite rule so client-side routing works.

## Folder Structure

```
src/
  components/   # Reusable UI: layout (Sidebar/Topbar/MainLayout), player, common (cards, rows, modal, loader)
  context/      # AuthContext, PlayerContext (React Context + hooks)
  hooks/        # useAuth, usePlayer, useDebounce
  pages/        # Route-level pages, including pages/auth and pages/admin
  routes/       # AppRoutes, ProtectedRoute, AdminRoute
  services/     # Supabase data-access functions (songs, playlists, favorites, storage)
  utils/        # Formatting helpers
  supabaseClient.js
  App.jsx
  main.jsx
  index.css     # Spotify-inspired dark theme (CSS variables)
supabase/
  schema.sql    # Full DB schema, RLS policies, storage buckets
```

## Notes

- All Supabase calls live in `src/services/*` — no raw queries in components.
- RLS enforces that only admins can write to `songs`, and only playlist owners can edit/delete their own playlists or playlist contents.
- The music player uses a single `<audio>` element held in `PlayerContext` so playback persists while navigating between pages.
