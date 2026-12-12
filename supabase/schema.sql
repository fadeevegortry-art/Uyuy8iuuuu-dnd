-- D&D Companion: схема Supabase
-- Выполни этот SQL в SQL Editor своего проекта Supabase.

create table if not exists public.sessions (
  code text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.characters (
  id uuid primary key,
  owner uuid references auth.users (id) on delete set null,
  session_code text references public.sessions (code) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key,
  owner uuid references auth.users (id) on delete set null,
  data jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.characters enable row level security;
alter table public.items enable row level security;

-- Персонажи: владелец видит и изменяет своих; участники сессии — всех героев сессии.
drop policy if exists "characters select own" on public.characters;
create policy "characters select own" on public.characters
  for select using (auth.uid() = owner);

drop policy if exists "characters select session" on public.characters;
create policy "characters select session" on public.characters
  for select using (session_code is not null);

drop policy if exists "characters insert own" on public.characters;
create policy "characters insert own" on public.characters
  for insert with check (auth.uid() = owner);

drop policy if exists "characters update own" on public.characters;
create policy "characters update own" on public.characters
  for update using (auth.uid() = owner or session_code is not null);

drop policy if exists "characters delete own" on public.characters;
create policy "characters delete own" on public.characters
  for delete using (auth.uid() = owner);

-- Предметы: видны всем авторизованным (общая библиотека артефактов).
drop policy if exists "items select all" on public.items;
create policy "items select all" on public.items
  for select using (auth.uid() is not null);

drop policy if exists "items insert own" on public.items;
create policy "items insert own" on public.items
  for insert with check (auth.uid() = owner);

drop policy if exists "items update own" on public.items;
create policy "items update own" on public.items
  for update using (auth.uid() is not null);

drop policy if exists "items delete own" on public.items;
create policy "items delete own" on public.items
  for delete using (auth.uid() = owner);

-- Реальное время для персонажей сессии.
alter publication supabase_realtime add table public.characters;
alter publication supabase_realtime add table public.sessions;
