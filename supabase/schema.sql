-- EditWave production data contract. Apply in Supabase SQL editor.
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique not null check (handle ~ '^[a-zA-Z0-9_.-]{2,32}$'),
  display_name text not null default '',
  bio text not null default '',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.edits (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  song_id text not null,
  title text not null check (char_length(title) between 1 and 120),
  source_type text not null check (source_type in ('direct', 'embed')),
  source_url text not null,
  status text not null default 'pending_review' check (status in ('pending_review', 'published', 'rejected', 'takedown')),
  quality_label text not null default 'pending',
  view_count bigint not null default 0,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.saved_edits (
  user_id uuid not null references auth.users(id) on delete cascade,
  edit_id uuid not null references public.edits(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, edit_id)
);

alter table public.profiles enable row level security;
alter table public.edits enable row level security;
alter table public.saved_edits enable row level security;

create policy "published edits are public" on public.edits for select using (status = 'published' or creator_id = auth.uid());
create policy "creators can submit edits" on public.edits for insert with check (creator_id = auth.uid());
create policy "users manage their saves" on public.saved_edits for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "profiles are public" on public.profiles for select using (true);
create policy "users edit own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

insert into storage.buckets (id, name, public) values ('edit-masters', 'edit-masters', false) on conflict (id) do nothing;
create policy "owners upload edit masters" on storage.objects for insert with check (bucket_id = 'edit-masters' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "owners read edit masters" on storage.objects for select using (bucket_id = 'edit-masters' and auth.uid()::text = (storage.foldername(name))[1]);
