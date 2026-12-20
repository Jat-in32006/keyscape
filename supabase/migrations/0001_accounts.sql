-- Keyscape accounts schema (Phase I). Run in the Supabase SQL editor on a test
-- project first. Each user can read and write only their own rows.
-- Guest data stays in localStorage. On first sign-in the client calls
-- merge_guest_data() once; local data is kept until every call succeeds.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  guest_merged boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id int not null check (lesson_id between 1 and 60),
  best_stars int not null default 0 check (best_stars between 0 and 5),
  best_wpm int not null default 0 check (best_wpm between 0 and 300),
  best_accuracy numeric(5,2) not null default 0 check (best_accuracy between 0 and 100),
  attempts int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id int not null,
  wpm int not null,
  accuracy numeric(5,2) not null,
  stars int not null check (stars between 0 and 5),
  duration_ms int not null,
  created_at timestamptz not null default now()
);
create index if not exists attempts_user_created_idx on public.attempts (user_id, created_at desc);

create table if not exists public.key_stats (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  presses int not null default 0,
  errors int not null default 0,
  total_ms bigint not null default 0,
  primary key (user_id, key)
);

alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.attempts enable row level security;
alter table public.key_stats enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "own progress" on public.lesson_progress;
create policy "own progress" on public.lesson_progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own attempts" on public.attempts;
create policy "own attempts" on public.attempts for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own keys" on public.key_stats;
create policy "own keys" on public.key_stats for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- One-time merge of guest data per account: best of each lesson field, key
-- stats added up. The flag makes a second call a no-op.
create or replace function public.merge_guest_data(p_lessons jsonb, p_keys jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if coalesce((select guest_merged from public.profiles where id = auth.uid()), false) then
    return;
  end if;

  insert into public.lesson_progress (user_id, lesson_id, best_stars, best_wpm, best_accuracy, attempts)
  select auth.uid(), (l->>'lesson_id')::int, (l->>'best_stars')::int, (l->>'best_wpm')::int,
         (l->>'best_accuracy')::numeric, coalesce((l->>'attempts')::int, 0)
  from jsonb_array_elements(coalesce(p_lessons, '[]'::jsonb)) l
  on conflict (user_id, lesson_id) do update set
    best_stars    = greatest(public.lesson_progress.best_stars, excluded.best_stars),
    best_wpm      = greatest(public.lesson_progress.best_wpm, excluded.best_wpm),
    best_accuracy = greatest(public.lesson_progress.best_accuracy, excluded.best_accuracy),
    attempts      = public.lesson_progress.attempts + excluded.attempts,
    updated_at    = now();

  insert into public.key_stats (user_id, key, presses, errors, total_ms)
  select auth.uid(), k->>'key', (k->>'presses')::int, (k->>'errors')::int, (k->>'total_ms')::bigint
  from jsonb_array_elements(coalesce(p_keys, '[]'::jsonb)) k
  on conflict (user_id, key) do update set
    presses  = public.key_stats.presses  + excluded.presses,
    errors   = public.key_stats.errors   + excluded.errors,
    total_ms = public.key_stats.total_ms + excluded.total_ms;

  update public.profiles set guest_merged = true where id = auth.uid();
end $$;
