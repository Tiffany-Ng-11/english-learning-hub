"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLearnerData } from "@/components/LearnerDataProvider";

/** /lessons → today's lesson. */
export default function LessonsIndex() {
  const { loading, currentDay } = useLearnerData();
  const router = useRouter();
  useEffect(() => {
    if (!loading) router.replace(`/lessons/${Math.max(1, currentDay)}`);
  }, [loading, currentDay, router]);
  return <p className="text-slate-500">Đang mở bài học hôm nay…</p>;
}
