create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  height_cm integer not null,
  weight_kg numeric(5, 1) not null,
  age integer not null,
  sex text not null check (sex in ('female', 'male')),
  activity_level text not null check (activity_level in ('sedentary', 'light', 'moderate', 'active', 'very_active')),
  goal text not null default 'fat_loss' check (goal in ('fat_loss')),
  current_calorie_target integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  normalized_name text not null,
  calories integer not null check (calories >= 0 and calories <= 10000),
  last_used_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, normalized_name)
);

create table if not exists public.food_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  food_name text not null,
  calories integer not null check (calories >= 0 and calories <= 10000),
  saved_food_id uuid references public.saved_foods(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (entry_date <= current_date)
);

create table if not exists public.daily_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  target_date date not null,
  calorie_target integer not null,
  source_profile_snapshot jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_date)
);

alter table public.profiles enable row level security;
alter table public.saved_foods enable row level security;
alter table public.food_entries enable row level security;
alter table public.daily_targets enable row level security;

create policy "profiles are private" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "saved foods are private" on public.saved_foods
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "food entries are private" on public.food_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "daily targets are private" on public.daily_targets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists saved_foods_user_last_used_idx on public.saved_foods (user_id, last_used_at desc);
create index if not exists food_entries_user_date_idx on public.food_entries (user_id, entry_date, created_at);
create index if not exists daily_targets_user_date_idx on public.daily_targets (user_id, target_date);
