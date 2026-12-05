export interface MonthDef {
  month: number;
  title: string;
  objective: string;
  weeks: number[];
}

export interface WeekDef {
  week: number;
  month: number;
  title: string;
  project?: string;
}

export const MONTHS: MonthDef[] = [
  { month: 1, title: "Building the Foundation", weeks: [1, 2, 3, 4], objective: "Strengthen basic sentence construction, understand familiar conversations, and become more comfortable introducing oneself." },
  { month: 2, title: "Everyday Conversation", weeks: [5, 6, 7, 8], objective: "Respond more naturally, ask follow-up questions, and maintain short conversations." },
  { month: 3, title: "Practical Workplace English", weeks: [9, 10, 11, 12, 13], objective: "Communicate in common workplace situations and write clear professional messages." },
  { month: 4, title: "Building Fluency and Confidence", weeks: [14, 15, 16, 17], objective: "Express more complex thoughts, understand longer content, and improve conversational flow." },
  { month: 5, title: "Marketing and Business English", weeks: [18, 19, 20, 21], objective: "Apply English to familiar professional topics, especially marketing and e-commerce, without losing everyday communication practice." },
  { month: 6, title: "Integration and Real-life Application", weeks: [22, 23, 24, 25, 26], objective: "Combine the four skills in realistic situations and demonstrate independent communication." },
];

const WEEK_TITLES: string[] = [
  "Introducing Yourself",
  "Everyday Activities",
  "Places and Directions",
  "Basic Grammar and Communication",
  "Social Conversations",
  "Shopping and Services",
  "Health and Lifestyle",
  "Experiences and Storytelling",
  "Introducing Yourself at Work",
  "Emails and Messages",
  "Meetings and Discussions",
  "Problems and Solutions",
  "Workplace Communication Assessment",
  "Opinions and Reasons",
  "Longer Conversations",
  "Understanding Real-world Content",
  "Speaking with Confidence",
  "Marketing Fundamentals",
  "Performance Marketing and E-commerce",
  "Content and Brand Communication",
  "Business Communication",
  "Everyday Independence",
  "Workplace Independence",
  "Understanding and Summarizing Information",
  "Independent Communication Project",
  "Final Assessment and Next Steps",
];

export const WEEKS: WeekDef[] = WEEK_TITLES.map((title, i) => {
  const week = i + 1;
  const month = MONTHS.find((m) => m.weeks.includes(week))!.month;
  return {
    week,
    month,
    title,
    project: week === 25 ? "Plan and present a simple marketing campaign." : undefined,
  };
});

/** Weekly learning structure (blueprint 2.2). Index 0 = first day of each week (Monday). */
export const WEEKDAY_PURPOSES = [
  { name: "Monday", nameVi: "Thứ Hai", purpose: "Introduce a new topic and learn essential expressions" },
  { name: "Tuesday", nameVi: "Thứ Ba", purpose: "Understand the topic through listening and reading" },
  { name: "Wednesday", nameVi: "Thứ Tư", purpose: "Practice speaking and sentence construction" },
  { name: "Thursday", nameVi: "Thứ Năm", purpose: "Apply the topic to a realistic situation" },
  { name: "Friday", nameVi: "Thứ Sáu", purpose: "Practice longer communication and writing" },
  { name: "Saturday", nameVi: "Thứ Bảy", purpose: "Complete an integrated four-skill challenge" },
  { name: "Sunday", nameVi: "Chủ Nhật", purpose: "Review, take a weekly test, and reflect (lighter workload)" },
] as const;

/** Assessment schedule (blueprint 7.2): last day of these weeks is an assessment day. */
export const ASSESSMENT_WEEKS: Record<number, string> = {
  4: "Month 1 assessment",
  8: "Month 2 assessment",
  13: "Month 3 assessment",
  17: "Month 4 assessment",
  21: "Month 5 assessment",
  26: "Final assessment",
};
