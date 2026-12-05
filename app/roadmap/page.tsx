import { getAllLessons } from "@/lib/curriculum/build";
import { MONTHS, WEEKS } from "@/data/curriculum/weeks";
import { RoadmapView } from "@/components/dashboard/RoadmapView";

export const metadata = { title: "Lộ trình 182 ngày · English Learning Hub" };

export default function RoadmapPage() {
  const lessons = getAllLessons().map((l) => ({ day: l.day, week: l.week, title: l.title, isAssessment: l.isAssessment, isReviewDay: l.isReviewDay }));
  return <RoadmapView months={MONTHS} weeks={WEEKS} lessons={lessons} />;
}
