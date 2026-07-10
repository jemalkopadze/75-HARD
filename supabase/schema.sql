create extension if not exists pgcrypto;

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  start_date date not null,
  current_day integer not null default 1,
  status text not null default 'active',
  restart_count integer not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint challenges_status_check check (status in ('active', 'completed', 'failed'))
);

create table if not exists public.daily_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  date date not null,
  day_number integer not null,
  workout1_completed boolean not null default false,
  workout2_completed boolean not null default false,
  diet_completed boolean not null default false,
  water_completed boolean not null default false,
  reading_completed boolean not null default false,
  photo_completed boolean not null default false,
  is_completed boolean not null default false,
  is_failed boolean not null default false,
  water_amount numeric not null default 0,
  pages_read integer not null default 0,
  weight numeric null,
  progress_photo_url text null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint daily_progress_challenge_date_unique unique (challenge_id, date)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists challenges_user_id_idx on public.challenges(user_id);
create index if not exists daily_progress_user_id_idx on public.daily_progress(user_id);
create index if not exists daily_progress_challenge_id_idx on public.daily_progress(challenge_id);
create index if not exists daily_progress_date_idx on public.daily_progress(date);

alter table public.challenges enable row level security;
alter table public.daily_progress enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "Users can select their own challenges" on public.challenges;
create policy "Users can select their own challenges"
  on public.challenges
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own challenges" on public.challenges;
create policy "Users can insert their own challenges"
  on public.challenges
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own challenges" on public.challenges;
create policy "Users can update their own challenges"
  on public.challenges
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own challenges" on public.challenges;
create policy "Users can delete their own challenges"
  on public.challenges
  for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can select their own daily progress" on public.daily_progress;
create policy "Users can select their own daily progress"
  on public.daily_progress
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own daily progress" on public.daily_progress;
create policy "Users can insert their own daily progress"
  on public.daily_progress
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own daily progress" on public.daily_progress;
create policy "Users can update their own daily progress"
  on public.daily_progress
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own daily progress" on public.daily_progress;
create policy "Users can delete their own daily progress"
  on public.daily_progress
  for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can select their own profile" on public.profiles;
create policy "Users can select their own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can delete their own profile" on public.profiles;
create policy "Users can delete their own profile"
  on public.profiles
  for delete
  using (auth.uid() = id);

insert into storage.buckets (id, name, public)
values ('progress-photos', 'progress-photos', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Users can read their own progress photos" on storage.objects;
create policy "Users can read their own progress photos"
  on storage.objects
  for select
  using (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can upload their own progress photos" on storage.objects;
create policy "Users can upload their own progress photos"
  on storage.objects
  for insert
  with check (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update their own progress photos" on storage.objects;
create policy "Users can update their own progress photos"
  on storage.objects
  for update
  using (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own progress photos" on storage.objects;
create policy "Users can delete their own progress photos"
  on storage.objects
  for delete
  using (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can read their own avatars" on storage.objects;
drop policy if exists "Authenticated users can read avatars" on storage.objects;
create policy "Authenticated users can read avatars"
  on storage.objects
  for select
  using (
    bucket_id = 'avatars'
    and auth.role() = 'authenticated'
  );

drop policy if exists "Users can upload their own avatars" on storage.objects;
create policy "Users can upload their own avatars"
  on storage.objects
  for insert
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update their own avatars" on storage.objects;
create policy "Users can update their own avatars"
  on storage.objects
  for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own avatars" on storage.objects;
create policy "Users can delete their own avatars"
  on storage.objects
  for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
