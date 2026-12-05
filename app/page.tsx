import { getAllLessons } from "@/lib/curriculum/build";
import { Dashboard } from "@/components/dashboard/Dashboard";

export default function HomePage() {
  // Only the fields the dashboard needs (keeps the client payload small).
  const lessons = getAllLessons().map((l) => ({ day: l.day, week: l.week, month: l.month, title: l.title, weekTitle: l.weekTitle, reviewFromDays: l.reviewFromDays, isAssessment: l.isAssessment }));
  return <Dashboard lessons={lessons} />;
}
