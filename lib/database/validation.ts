import { z } from "zod";
import { CEFR_LEVELS } from "./types";

export const profileSchema = z.object({
  displayName: z.string().trim().max(80, "Tên tối đa 80 ký tự"),
  startingLevel: z.enum(CEFR_LEVELS),
  currentLevel: z.enum(CEFR_LEVELS),
  dailyMinutes: z.coerce.number().int().min(10, "Ít nhất 10 phút").max(240, "Tối đa 240 phút"),
  learningGoal: z.string().trim().max(1000, "Tối đa 1000 ký tự"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày không hợp lệ"),
  timezone: z.string().min(1),
});
