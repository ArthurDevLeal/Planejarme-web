import { userSchema } from "./user-schema";
import * as v from "valibot";
import { disciplineSchema } from "./discipline-schema";
import { inboxItemSchema } from "./inbox-item-schema";
import { notificationSchema } from "./notification-schema";
import { semesterItemSchema } from "./semester-schema";
import { taskSchema } from "./task-schema";

export const dashboardSchema = v.object({
  today: v.optional(v.string()),
  currentSemesterId: v.optional(v.nullable(v.string())),
  currentSemesterName: v.optional(v.nullable(v.string())),
  semesters: v.optional(v.array(semesterItemSchema)),
  user: v.pick(userSchema, [
    "id",
    "name",
    "email",
    "phone",
    "course",
    "institution",
    "passingScore",
    "maxAbsencePct",
    "roundingMode",
    "defaultGradingSystem",
  ]),
  disciplines: v.array(disciplineSchema),
  tasks: v.array(taskSchema),
  inboxItems: v.array(inboxItemSchema),
  notifications: v.array(notificationSchema),
  summary: v.object({
    disciplineCount: v.pipe(v.number(), v.finite()),
    totalWorkloadHours: v.pipe(v.number(), v.finite()),
    totalAbsences: v.pipe(v.number(), v.finite()),
    scheduleCount: v.pipe(v.number(), v.finite()),
    materialCount: v.pipe(v.number(), v.finite()),
    evaluationCount: v.pipe(v.number(), v.finite()),
    pendingTaskCount: v.pipe(v.number(), v.finite()),
    unreadNotificationCount: v.pipe(v.number(), v.finite()),
  }),
});
export type Dashboard = v.InferOutput<typeof dashboardSchema>;
