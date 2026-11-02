-- Adds favourite genres to member profiles (used by ProfileSettings + GenreCloudModal).
-- Run in Supabase Dashboard → SQL Editor.

alter table public.profiles
    add column if not exists favourite_genres text[] not null default '{}';

-- Make PostgREST pick up the new column immediately (fixes "schema cache" error).
notify pgrst, 'reload schema';
