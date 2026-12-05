-- No AI API: the learner reviews work with Claude Chat themselves and saves the result here.
-- The original answer and the corrected version are stored in separate columns, and the
-- original can no longer change once it is saved.

alter table public.submissions add column if not exists status text not null default 'submitted';
alter table public.submissions drop constraint if exists submissions_status_check;
alter table public.submissions add constraint submissions_status_check check (status in ('draft', 'submitted', 'reviewed'));
alter table public.submissions add column if not exists tutor_feedback text;            -- feedback text pasted from Claude Chat
alter table public.submissions add column if not exists learning_notes text;            -- learner's own notes
alter table public.submissions add column if not exists feedback_source text;
alter table public.submissions drop constraint if exists submissions_feedback_source_check;
alter table public.submissions add constraint submissions_feedback_source_check check (feedback_source is null or feedback_source = 'claude_chat_manual');
alter table public.submissions add column if not exists reviewed_at timestamptz;
alter table public.submissions add column if not exists updated_at timestamptz not null default now();
-- Rows that already had feedback count as reviewed.
update public.submissions set status = 'reviewed', feedback_source = 'claude_chat_manual', reviewed_at = coalesce(reviewed_at, created_at)
  where feedback is not null and status = 'submitted';

-- Keep the original answer as it was submitted. A transcript may be added later, until the
-- work has been reviewed.
create or replace function public.protect_submission_original() returns trigger
language plpgsql as $$
begin
  if new.user_id is distinct from old.user_id or new.lesson_id is distinct from old.lesson_id
     or new.skill is distinct from old.skill or new.created_at is distinct from old.created_at then
    raise exception 'submission identity cannot change';
  end if;
  if old.status <> 'draft' and (new.original_content is distinct from old.original_content
     or new.audio_path is distinct from old.audio_path) then
    raise exception 'the original submission cannot be changed; save a corrected version instead';
  end if;
  if old.status = 'reviewed' and new.transcript is distinct from old.transcript then
    raise exception 'the transcript cannot change after feedback is saved';
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists submissions_protect_original on public.submissions;
create trigger submissions_protect_original before update on public.submissions
  for each row execute function public.protect_submission_original();

-- Which submission a mistake came from.
alter table public.error_records add column if not exists submission_id uuid references public.submissions (id) on delete set null;
create index if not exists error_records_submission_idx on public.error_records (submission_id);
