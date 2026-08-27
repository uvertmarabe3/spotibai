-- =========================================================
-- Spotibai Database Schema
-- Run this in the Supabase SQL editor (Project > SQL Editor)
-- =========================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------
-- PROFILES
-- Mirrors auth.users with public-facing profile data
-- ---------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  email text not null,
  avatar_url text,
  is_admin boolean default false,
  created_at timestamptz default now()
);

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------
-- SONGS
-- ---------------------------------------------------------
create table if not exists public.songs (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  artist text not null,
  album text,
  genre text,
  duration integer default 0, -- duration in seconds
  audio_url text not null,
  cover_url text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  play_count integer default 0,
  created_at timestamptz default now()
);

create index if not exists songs_title_idx on public.songs using gin (to_tsvector('english', title));
create index if not exists songs_artist_idx on public.songs using gin (to_tsvector('english', artist));

-- ---------------------------------------------------------
-- PLAYLISTS
-- ---------------------------------------------------------
create table if not exists public.playlists (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  cover_url text,
  user_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------
-- PLAYLIST_SONGS (join table)
-- ---------------------------------------------------------
create table if not exists public.playlist_songs (
  playlist_id uuid references public.playlists(id) on delete cascade,
  song_id uuid references public.songs(id) on delete cascade,
  added_at timestamptz default now(),
  primary key (playlist_id, song_id)
);

-- ---------------------------------------------------------
-- FAVORITES (liked songs)
-- ---------------------------------------------------------
create table if not exists public.favorites (
  user_id uuid references public.profiles(id) on delete cascade,
  song_id uuid references public.songs(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, song_id)
);

-- ---------------------------------------------------------
-- RECENTLY PLAYED
-- ---------------------------------------------------------
create table if not exists public.recently_played (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade,
  song_id uuid references public.songs(id) on delete cascade,
  played_at timestamptz default now()
);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table public.profiles enable row level security;
alter table public.songs enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_songs enable row level security;
alter table public.favorites enable row level security;
alter table public.recently_played enable row level security;

-- PROFILES policies
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- SONGS policies (public catalog, admin-managed writes)
create policy "Songs are viewable by everyone"
  on public.songs for select using (true);
create policy "Admins can insert songs"
  on public.songs for insert with check (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );
create policy "Admins can update songs"
  on public.songs for update using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );
create policy "Admins can delete songs"
  on public.songs for delete using (
    exists (select 1 from public.profiles where id = auth.uid() and is_admin = true)
  );

-- PLAYLISTS policies
create policy "Playlists are viewable by everyone"
  on public.playlists for select using (true);
create policy "Users can create their own playlists"
  on public.playlists for insert with check (auth.uid() = user_id);
create policy "Users can update their own playlists"
  on public.playlists for update using (auth.uid() = user_id);
create policy "Users can delete their own playlists"
  on public.playlists for delete using (auth.uid() = user_id);

-- PLAYLIST_SONGS policies
create policy "Playlist songs are viewable by everyone"
  on public.playlist_songs for select using (true);
create policy "Owners can add songs to their playlists"
  on public.playlist_songs for insert with check (
    exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid())
  );
create policy "Owners can remove songs from their playlists"
  on public.playlist_songs for delete using (
    exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid())
  );

-- FAVORITES policies
create policy "Users can view their own favorites"
  on public.favorites for select using (auth.uid() = user_id);
create policy "Users can add their own favorites"
  on public.favorites for insert with check (auth.uid() = user_id);
create policy "Users can remove their own favorites"
  on public.favorites for delete using (auth.uid() = user_id);

-- RECENTLY PLAYED policies
create policy "Users can view their own recently played"
  on public.recently_played for select using (auth.uid() = user_id);
create policy "Users can log their own plays"
  on public.recently_played for insert with check (auth.uid() = user_id);

-- =========================================================
-- STORAGE BUCKETS
-- Run once. Create via SQL or the Supabase Storage UI.
-- =========================================================
insert into storage.buckets (id, name, public)
values ('songs', 'songs', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('covers', 'covers', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Storage policies: public read, authenticated write
create policy "Public read access for songs bucket"
  on storage.objects for select using (bucket_id = 'songs');
create policy "Authenticated users can upload songs"
  on storage.objects for insert with check (bucket_id = 'songs' and auth.role() = 'authenticated');

create policy "Public read access for covers bucket"
  on storage.objects for select using (bucket_id = 'covers');
create policy "Authenticated users can upload covers"
  on storage.objects for insert with check (bucket_id = 'covers' and auth.role() = 'authenticated');

create policy "Public read access for avatars bucket"
  on storage.objects for select using (bucket_id = 'avatars');
create policy "Users can upload their own avatar"
  on storage.objects for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');
