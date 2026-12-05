/**
 * Runs the migrations against an in-memory Postgres (PGlite) with a minimal stub of
 * Supabase's auth schema, then checks constraints and row-level security.
 *   npm run db:test
 */
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

const AUTH_STUB = `
create schema if not exists auth;
create table auth.users (id uuid primary key, email text);
create or replace function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create role authenticated nologin;
create role anon nologin;
grant usage on schema public, auth to authenticated;

-- Minimal stub of Supabase Storage
create schema if not exists storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid);
create or replace function storage.foldername(name text) returns text[] language sql immutable as
  $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
alter table storage.objects enable row level security;
grant usage on schema storage to authenticated;
grant select, insert, delete on storage.objects to authenticated;
`;

const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";

async function main() {
  const db = new PGlite();
  await db.exec(AUTH_STUB);
  const dir = path.join(process.cwd(), "database/migrations");
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(fs.readFileSync(path.join(dir, f), "utf8"));
    console.log("applied", f);
  }
  await db.exec(`grant select, insert, update, delete on all tables in schema public to authenticated;`);

  const one = async (sql: string) => (await db.query<Record<string, unknown>>(sql)).rows;
  const check = (name: string, ok: boolean) => {
    console.log(`${ok ? "✓" : "✗"} ${name}`);
    if (!ok) process.exitCode = 1;
  };

  check("182 lessons seeded", (await one("select count(*)::int n from lessons"))[0].n === 182);
  check("728 lesson activities seeded", (await one("select count(*)::int n from lesson_activities"))[0].n === 728);
  check("26 weeks seeded", (await one("select count(*)::int n from curriculum_weeks"))[0].n === 26);

  // Sign-up trigger
  await db.exec(`insert into auth.users (id, email) values ('${A}', 'a@example.com'), ('${B}', 'b@example.com');`);
  check("trigger created users + learner_profiles", (await one("select count(*)::int n from learner_profiles"))[0].n === 2);

  // Act as user A
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${A}', false);`);
  await db.exec(`insert into lesson_progress (user_id, lesson_id, skill, status) values ('${A}', 1, 'listening', 'completed');`);
  check("A sees own profile only", (await one("select count(*)::int n from learner_profiles"))[0].n === 1);
  check("A can read curriculum", (await one("select count(*)::int n from lessons"))[0].n === 182);

  let blocked = false;
  try {
    await db.exec(`insert into lesson_progress (user_id, lesson_id, skill, status) values ('${B}', 1, 'listening', 'completed');`);
  } catch {
    blocked = true;
  }
  check("A cannot write B's progress", blocked);

  let curriculumLocked = false;
  try {
    await db.exec(`update lessons set title = 'hacked' where id = 1;`);
    curriculumLocked = (await one("select title from lessons where id = 1"))[0].title !== "hacked";
  } catch {
    curriculumLocked = true;
  }
  check("A cannot modify curriculum", curriculumLocked);

  let badSkill = false;
  try {
    await db.exec(`insert into lesson_progress (user_id, lesson_id, skill) values ('${A}', 2, 'dancing');`);
  } catch {
    badSkill = true;
  }
  check("invalid skill rejected", badSkill);

  // Submissions + recordings storage (as A)
  await db.exec(`insert into submissions (user_id, lesson_id, skill, audio_path) values ('${A}', 1, 'speaking', '${A}/day-1/1.webm');`);
  await db.exec(`insert into storage.objects (bucket_id, name) values ('recordings', '${A}/day-1/1.webm');`);
  let foreignPath = false;
  try {
    await db.exec(`insert into submissions (user_id, lesson_id, skill, audio_path) values ('${A}', 1, 'speaking', '${B}/day-1/1.webm');`);
  } catch {
    foreignPath = true;
  }
  check("submission cannot point at another user's audio", foreignPath);
  let foreignUpload = false;
  try {
    await db.exec(`insert into storage.objects (bucket_id, name) values ('recordings', '${B}/day-1/x.webm');`);
  } catch {
    foreignUpload = true;
  }
  check("A cannot upload into B's recordings folder", foreignUpload);

  // Manual Claude Chat review (0005): original stays, corrected version saved separately
  const [{ id: wid }] = await one(`insert into submissions (user_id, lesson_id, skill, original_content) values ('${A}', 1, 'writing', 'I am work as a marketer.') returning id`);
  const fails = async (sql: string) => {
    try {
      await db.exec(sql);
      return false;
    } catch {
      return true;
    }
  };
  check("new submission starts as 'submitted'", (await one(`select status from submissions where id = '${wid}'`))[0].status === "submitted");
  check("original writing cannot be edited", await fails(`update submissions set original_content = 'changed' where id = '${wid}'`));
  await db.exec(
    `update submissions set status = 'reviewed', corrected_content = 'I work as a marketer.', tutor_feedback = 'Good start.', learning_notes = 'am + verb is wrong', feedback_source = 'claude_chat_manual', reviewed_at = now() where id = '${wid}'`,
  );
  const saved = (await one(`select original_content, corrected_content from submissions where id = '${wid}'`))[0];
  check("original and corrected versions stored separately", saved.original_content === "I am work as a marketer." && saved.corrected_content === "I work as a marketer.");
  check("only 'claude_chat_manual' feedback source allowed", await fails(`update submissions set feedback_source = 'api' where id = '${wid}'`));
  const [{ id: sid }] = await one(`select id from submissions where skill = 'speaking' limit 1`);
  await db.exec(`update submissions set transcript = 'I go to work by bus' where id = '${sid}'`);
  check("transcript can be added to a saved recording", (await one(`select transcript from submissions where id = '${sid}'`))[0].transcript === "I go to work by bus");
  check("recording path cannot be swapped", await fails(`update submissions set audio_path = '${A}/day-1/2.webm' where id = '${sid}'`));
  await db.exec(`insert into error_records (user_id, skill, error_category, original_text, corrected_text, submission_id) values ('${A}', 'writing', 'grammar', 'I am work', 'I work', '${wid}')`);
  check("mistake linked to its submission", (await one(`select count(*)::int n from error_records where submission_id = '${wid}'`))[0].n === 1);

  // Act as user B
  await db.exec(`select set_config('request.jwt.claim.sub', '${B}', false);`);
  check("B cannot see A's progress", (await one("select count(*)::int n from lesson_progress"))[0].n === 0);
  check("B cannot see A's submissions", (await one("select count(*)::int n from submissions"))[0].n === 0);
  check("B cannot see A's recordings", (await one("select count(*)::int n from storage.objects"))[0].n === 0);

  await db.exec("reset role;");
  await db.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
