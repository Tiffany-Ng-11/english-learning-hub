-- English Learning Hub – initial schema (blueprint 6.3)
-- Run in the Supabase SQL editor, or with `supabase db push` if you use the Supabase CLI.
-- Curriculum tables are read-only for learners. Learner tables are protected by RLS (owner only).


-- ───────────────────────── Learner identity ─────────────────────────
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  preferred_language text not null default 'vi' check (preferred_language in ('vi', 'en')),
  timezone text not null default 'Asia/Ho_Chi_Minh'
);

create table if not exists public.learner_profiles (
  user_id uuid primary key references public.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  starting_cefr_level text not null default 'A2' check (starting_cefr_level in ('A1','A2','B1','B2','C1','C2')),
  current_level text not null default 'A2' check (current_level in ('A1','A2','B1','B2','C1','C2')),
  daily_study_minutes int not null default 45 check (daily_study_minutes between 10 and 240),
  learning_goal text check (char_length(learning_goal) <= 1000),
  target_duration text not null default '6 months',
  start_date date not null default current_date,
  baseline_assessment_id uuid,
  updated_at timestamptz not null default now()
);

-- Create users + learner_profiles rows automatically on sign-up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, email) values (new.id, new.email) on conflict (id) do nothing;
  insert into public.learner_profiles (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Curriculum (read-only) ─────────────────────────
create table if not exists public.curriculum_weeks (
  id int primary key,                      -- = week_number
  week_number int not null unique check (week_number between 1 and 26),
  month_number int not null check (month_number between 1 and 6),
  title text not null,
  learning_objective text not null
);

create table if not exists public.resources (
  id text primary key,
  title text not null,
  provider text not null,
  url text not null check (url ~ '^https://'),
  skill text[] not null,
  cefr_level text,
  topic text[] not null default '{}',
  duration int,                            -- minutes (estimate)
  last_checked_at timestamptz,             -- null = never checked
  availability_status text not null default 'unverified'
    check (availability_status in ('unverified', 'available', 'unavailable', 'replaced')),
  alternative_resource_id text references public.resources (id)
);

create table if not exists public.lessons (
  id int primary key,                      -- = day_number (1–182)
  day_number int not null unique check (day_number between 1 and 182),
  week_id int not null references public.curriculum_weeks (id),
  title text not null,
  topic text not null,
  learning_objective text not null,
  estimated_minutes int not null default 45,
  difficulty_level text not null default 'A2',
  lesson_content jsonb not null default '{}'::jsonb,
  status text not null default 'published' check (status in ('draft', 'published'))
);
create index if not exists lessons_week_idx on public.lessons (week_id);

create table if not exists public.lesson_activities (
  id uuid primary key default gen_random_uuid(),
  lesson_id int not null references public.lessons (id) on delete cascade,
  skill text not null check (skill in ('listening', 'speaking', 'reading', 'writing')),
  activity_type text not null default 'blueprint' check (activity_type in ('blueprint', 'suggested')),
  instructions text not null,
  resource_id text references public.resources (id),
  exercise_content jsonb,
  expected_output text,
  unique (lesson_id, skill)
);

create table if not exists public.grammar_topics (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  explanation text not null,
  examples jsonb not null default '[]'::jsonb,
  difficulty_level text not null default 'A2'
);

-- ───────────────────────── Learner data (owner only) ─────────────────────────
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  lesson_id int not null references public.lessons (id),
  skill text not null check (skill in ('listening', 'speaking', 'reading', 'writing', 'review')),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  score numeric(5, 2) check (score between 0 and 100),
  time_spent int not null default 0 check (time_spent >= 0),   -- seconds
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id, skill)
);
create index if not exists lesson_progress_user_idx on public.lesson_progress (user_id, lesson_id);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  lesson_id int not null references public.lessons (id),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  total_minutes numeric(6, 2) not null default 0 check (total_minutes >= 0)
);
create index if not exists study_sessions_user_idx on public.study_sessions (user_id, started_at desc);

create table if not exists public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  word text not null,
  meaning text,                            -- Vietnamese meaning
  definition text,                         -- simple English definition
  pronunciation text,
  part_of_speech text,
  example text,
  collocations text[] not null default '{}',
  topic text,
  lesson_id int references public.lessons (id),
  learned_at date not null default current_date,
  mastery_status text not null default 'new' check (mastery_status in ('new', 'learning', 'familiar', 'mastered')),
  review_history jsonb not null default '[]'::jsonb,
  unique (user_id, word)
);

create table if not exists public.error_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  skill text not null check (skill in ('listening', 'speaking', 'reading', 'writing')),
  error_category text not null check (error_category in (
    'grammar', 'vocabulary', 'word_order', 'prepositions', 'articles', 'verb_tense',
    'sentence_structure', 'pronunciation', 'fluency', 'comprehension')),
  original_text text not null,
  corrected_text text not null,
  explanation text,
  occurrence_count int not null default 1 check (occurrence_count >= 1),
  related_exercise text,
  mastery_status text not null default 'open' check (mastery_status in ('open', 'improving', 'mastered')),
  created_at timestamptz not null default now()
);
create index if not exists error_records_user_idx on public.error_records (user_id, error_category);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  lesson_id int not null references public.lessons (id),
  skill text not null check (skill in ('listening', 'speaking', 'reading', 'writing')),
  original_content text,
  audio_path text,                         -- Supabase Storage path (speaking)
  transcript text,
  feedback jsonb,
  corrected_content text,
  score numeric(5, 2) check (score between 0 and 100),
  created_at timestamptz not null default now()
);
create index if not exists submissions_user_idx on public.submissions (user_id, lesson_id);

create table if not exists public.review_schedule (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  item_type text not null check (item_type in ('vocabulary', 'grammar', 'error', 'lesson')),
  item_id text not null,
  next_review_at date not null,
  review_interval int not null default 1 check (review_interval >= 1),   -- days
  review_status text not null default 'scheduled' check (review_status in ('scheduled', 'done', 'skipped')),
  unique (user_id, item_type, item_id)
);
create index if not exists review_schedule_due_idx on public.review_schedule (user_id, next_review_at);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  assessment_type text not null check (assessment_type in ('placement', 'weekly', 'monthly', 'final')),
  skill text not null check (skill in ('listening', 'speaking', 'reading', 'writing', 'grammar_vocabulary')),
  score numeric(5, 2) check (score between 0 and 100),
  assessment_data jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);

alter table public.learner_profiles
  drop constraint if exists learner_profiles_baseline_fk,
  add constraint learner_profiles_baseline_fk
    foreign key (baseline_assessment_id) references public.assessments (id) on delete set null;

-- ───────────────────────── Row-level security ─────────────────────────
alter table public.users enable row level security;
alter table public.learner_profiles enable row level security;
alter table public.curriculum_weeks enable row level security;
alter table public.resources enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_activities enable row level security;
alter table public.grammar_topics enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.study_sessions enable row level security;
alter table public.vocabulary enable row level security;
alter table public.error_records enable row level security;
alter table public.submissions enable row level security;
alter table public.review_schedule enable row level security;
alter table public.assessments enable row level security;

-- Curriculum: any signed-in user can read; nobody can write through the API.
do $$
declare t text;
begin
  foreach t in array array['curriculum_weeks', 'resources', 'lessons', 'lesson_activities', 'grammar_topics'] loop
    execute format('drop policy if exists "read curriculum" on public.%I', t);
    execute format('create policy "read curriculum" on public.%I for select to authenticated using (true)', t);
  end loop;
end $$;

-- users: read/update own row only (insert happens via trigger).
drop policy if exists "own user row" on public.users;
create policy "own user row" on public.users for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "update own user row" on public.users;
create policy "update own user row" on public.users for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- learner_profiles keyed by user_id.
drop policy if exists "own profile" on public.learner_profiles;
create policy "own profile" on public.learner_profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Every other learner table: full access to own rows only.
do $$
declare t text;
begin
  foreach t in array array['lesson_progress', 'study_sessions', 'vocabulary', 'error_records',
                           'submissions', 'review_schedule', 'assessments'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
