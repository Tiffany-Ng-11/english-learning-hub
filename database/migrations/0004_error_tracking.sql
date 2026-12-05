-- Phase 4: link errors to lessons and track when a mistake was last seen.
alter table public.error_records add column if not exists lesson_id int references public.lessons (id);
alter table public.error_records add column if not exists last_seen_at timestamptz not null default now();
create index if not exists error_records_lookup_idx on public.error_records (user_id, error_category, lower(original_text));
