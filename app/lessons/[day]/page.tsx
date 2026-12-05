import Link from "next/link";
import { notFound } from "next/navigation";
import { getLesson, TOTAL_DAYS } from "@/lib/curriculum/build";
import { SKILL_LABEL_VI, type Skill } from "@/lib/curriculum/types";
import { Badge, Card } from "@/components/ui/primitives";
import { LessonChecklist } from "@/components/lesson/LessonChecklist";
import { LessonTimer } from "@/components/lesson/LessonTimer";
import { QuestionList } from "@/components/lesson/QuestionList";
import { ListeningPlayer } from "@/components/lesson/ListeningPlayer";
import { ResourceLinks } from "@/components/lesson/ResourceLinks";
import { WritingEditor } from "@/components/lesson/WritingEditor";
import { SaveVocabButton } from "@/components/lesson/SaveVocabButton";
import { SpeakingRecorder } from "@/components/recorder/SpeakingRecorder";
import { WEEKDAY_PURPOSES } from "@/data/curriculum/weeks";

/** Use a word target from the task text (e.g. "Write 80 words", "a 150-word story"), else 50. */
function writingMinWords(task: string): number {
  const m = task.match(/(\d+)[-\s]word/i);
  return m ? Math.round(Number(m[1]) * 0.85) : 50;
}

export function generateStaticParams() {
  return Array.from({ length: TOTAL_DAYS }, (_, i) => ({ day: String(i + 1) }));
}

export async function generateMetadata(props: PageProps<"/lessons/[day]">) {
  const { day } = await props.params;
  const lesson = getLesson(Number(day));
  return { title: lesson ? `Day ${lesson.day}: ${lesson.title} · English Learning Hub` : "English Learning Hub" };
}

const SKILL_TONE: Record<Skill, "blue" | "violet" | "amber" | "green"> = {
  listening: "blue",
  speaking: "violet",
  reading: "amber",
  writing: "green",
};

export default async function LessonPage(props: PageProps<"/lessons/[day]">) {
  const { day: dayParam } = await props.params;
  const lesson = getLesson(Number(dayParam));
  if (!lesson) notFound();
  const d = lesson.detail;
  const reviewLessons = lesson.reviewFromDays.map((n) => getLesson(n)!);

  const section = (skill: Skill, children?: React.ReactNode) => {
    const a = lesson.activities[skill];
    return (
      <Card
        key={skill}
        title={
          <span className="flex items-center gap-2">
            <Badge tone={SKILL_TONE[skill]}>{SKILL_LABEL_VI[skill]}</Badge>
            <span className="capitalize">{skill}</span>
            <span className="text-xs font-normal text-slate-500">· {a.minutes} phút</span>
          </span>
        }
      >
        <p className="text-sm text-slate-800">
          <span className="font-medium">Nhiệm vụ: </span>
          {a.task}
          {a.source === "suggested" && (
            <span className="ml-2 align-middle">
              <Badge tone="slate">Gợi ý bổ sung để đủ 4 kỹ năng</Badge>
            </span>
          )}
        </p>
        {children && <div className="mt-4 space-y-4">{children}</div>}
        <ResourceLinks ids={a.resourceIds} topic={lesson.title} />
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-slate-600">Tiêu chí tự đánh giá</summary>
          <ul className="mt-1 list-disc pl-5 text-slate-600">
            {lesson.feedbackCriteria[skill].map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </details>
      </Card>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        {lesson.day > 1 ? <Link href={`/lessons/${lesson.day - 1}`} className="text-slate-600 hover:underline">← Day {lesson.day - 1}</Link> : <span />}
        <Link href="/roadmap" className="text-slate-600 hover:underline">Lộ trình</Link>
        {lesson.day < TOTAL_DAYS ? <Link href={`/lessons/${lesson.day + 1}`} className="text-slate-600 hover:underline">Day {lesson.day + 1} →</Link> : <span />}
      </div>

      <header>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge>Tháng {lesson.month}</Badge>
          <Badge>Tuần {lesson.week}: {lesson.weekTitle}</Badge>
          <Badge>{WEEKDAY_PURPOSES[lesson.weekday - 1].nameVi}</Badge>
          {lesson.isAssessment && <Badge tone="red">Kiểm tra</Badge>}
          {lesson.isReviewDay && !lesson.isAssessment && <Badge tone="amber">Ôn tập (nhẹ hơn)</Badge>}
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Day {lesson.day}: {lesson.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">Mục đích của ngày: {lesson.weekdayPurpose}</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card title="Mục tiêu & tình huống">
            <p className="text-sm">
              <span className="font-medium">Objective: </span>
              {lesson.objective}
            </p>
            <p className="mt-2 text-sm">
              <span className="font-medium">Real-life situation: </span>
              {lesson.situation}
            </p>
            <p className="mt-2 text-xs text-slate-500">Nhiệm vụ gốc trong lộ trình: {lesson.blueprintTask}</p>
            {!d && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Bài này hiện có nhiệm vụ và nguồn tham khảo. Bài nghe/đọc gốc, từ vựng và ngữ pháp chi tiết đang được bổ sung (đã có cho Tuần 1).
              </p>
            )}
          </Card>

          {section(
            "listening",
            d?.listening && (
              <>
                <h3 className="font-semibold">{d.listening.title}</h3>
                <ListeningPlayer script={d.listening.script} />
                <QuestionList questions={d.listening.questions} day={lesson.day} skill="listening" />
              </>
            ),
          )}

          {section(
            "speaking",
            <>
              {d && (
              <>
                {d.speaking.prompts.map((p) => (
                  <p key={p} className="rounded-xl bg-violet-50 p-3 text-sm text-violet-900">
                    🎙 {p}
                  </p>
                ))}

                {d.speaking.usefulPhrases && (
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Useful phrases</div>
                    <ul className="mt-1 flex flex-wrap gap-2">
                      {d.speaking.usefulPhrases.map((p) => (
                        <li key={p} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm">
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
              )}
              <SpeakingRecorder day={lesson.day} ctx={{ day: lesson.day, topic: lesson.title, objective: lesson.objective, task: d?.speaking.prompts.join(" ") ?? lesson.activities.speaking.task }} prepSeconds={d?.speaking.prepSeconds ?? 60} targetSeconds={d?.speaking.targetSeconds ?? 60} />
            </>,
          )}

          {section(
            "reading",
            d?.reading && (
              <>
                <h3 className="font-semibold">{d.reading.title}</h3>
                <div className="whitespace-pre-line rounded-xl bg-amber-50/60 p-4 text-[15px] leading-relaxed">{d.reading.text}</div>
                <QuestionList questions={d.reading.questions} day={lesson.day} skill="reading" />
              </>
            ),
          )}

          {section(
            "writing",
            <>
              {d && (
                <>
                  <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">✍️ {d.writing.prompt}</p>
                  <ul className="list-disc pl-5 text-sm text-slate-700">
                    {d.writing.checklist.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </>
              )}
              <WritingEditor day={lesson.day} ctx={{ day: lesson.day, topic: lesson.title, objective: lesson.objective, task: d?.writing.prompt ?? lesson.activities.writing.task }} minWords={d?.writing.minWords ?? writingMinWords(lesson.activities.writing.task)} maxWords={d?.writing.maxWords} />
            </>,
          )}

          {d?.grammar && (
            <Card title={`Grammar: ${d.grammar.title}`}>
              <p className="rounded-lg bg-slate-100 px-3 py-2 font-mono text-sm">{d.grammar.structure}</p>
              <p className="mt-2 text-sm">{d.grammar.explanationVi}</p>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {d.grammar.examples.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <div className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Lỗi thường gặp</div>
              <ul className="mt-1 space-y-1 text-sm">
                {d.grammar.commonMistakes.map((m) => (
                  <li key={m.wrong}>
                    <span className="text-rose-700 line-through">{m.wrong}</span> → <span className="text-emerald-700">{m.right}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title={<span className="flex items-center gap-2"><Badge tone="slate">Từ vựng & ôn tập</Badge><span className="text-xs font-normal text-slate-500">5 phút</span></span>}>
            {d && d.vocabulary.length > 0 && (
              <div className="mb-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-1 pr-3">Phrase</th>
                      <th className="py-1 pr-3">Nghĩa</th>
                      <th className="py-1">Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.vocabulary.map((v) => (
                      <tr key={v.phrase} className="border-t border-slate-100 align-top">
                        <td className="py-2 pr-3">
                          <div className="font-medium">{v.phrase}</div>
                          <div className="text-xs text-slate-500">{v.partOfSpeech}</div>
                        </td>
                        <td className="py-2 pr-3">
                          <div>{v.meaningVi}</div>
                          <div className="text-xs text-slate-500">{v.definition}</div>
                        </td>
                        <td className="py-2 italic">{v.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-3">
                  <SaveVocabButton day={lesson.day} topic={lesson.title} items={d.vocabulary} />
                </div>
              </div>
            )}
            <p className="text-sm">{lesson.reviewTask}</p>
            {reviewLessons.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-2">
                {reviewLessons.map((r) => (
                  <li key={r.day}>
                    <Link href={`/lessons/${r.day}`} className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs hover:bg-slate-100">
                      Day {r.day}: {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          <Card title="Đồng hồ 45 phút">
            <LessonTimer day={lesson.day} />
          </Card>
          <Card title="Checklist">
            <LessonChecklist day={lesson.day} />
            <p className="mt-3 text-xs text-slate-500">Điều kiện hoàn thành: tick đủ 5 mục.</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
