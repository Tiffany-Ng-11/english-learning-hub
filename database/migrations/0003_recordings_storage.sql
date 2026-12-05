-- Private Supabase Storage bucket for speaking recordings (Phase 3).
-- Files are stored as <user_id>/day-<n>/<timestamp>.<ext>; each user can only touch their own folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recordings', 'recordings', false, 20971520,  -- 20 MB
        array['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/wav'])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "recordings: read own" on storage.objects;
create policy "recordings: read own" on storage.objects for select to authenticated
  using (bucket_id = 'recordings' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "recordings: upload own" on storage.objects;
create policy "recordings: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'recordings' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "recordings: delete own" on storage.objects;
create policy "recordings: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'recordings' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- A speaking submission may only reference a file in the learner's own folder.
alter table public.submissions drop constraint if exists submissions_audio_path_owner;
alter table public.submissions add constraint submissions_audio_path_owner
  check (audio_path is null or split_part(audio_path, '/', 1) = user_id::text);
