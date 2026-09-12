import * as v from 'valibot';
import { disciplineSchema } from './discipline-schema';
import { inboxItemSchema } from './inbox-item-schema';
import { notificationSchema } from './notification-schema';
import { taskSchema } from './task-schema';

export const dashboardSchema = v.object({
  user: v.object({
    id: v.string(),
    name: v.string(),
    email: v.pipe(v.string(), v.email()),
    phone: v.nullish(v.string()),
    course: v.nullish(v.string()),
    institution: v.nullish(v.string()),
    passingScore: v.number(),
    maxAbsencePct: v.number(),
  }),
  disciplines: v.array(disciplineSchema),
  tasks: v.array(taskSchema),
  inboxItems: v.array(inboxItemSchema),
  notifications: v.array(notificationSchema),
  summary: v.object({
    disciplineCount: v.number(),
    totalWorkloadHours: v.number(),
    totalAbsences: v.number(),
    scheduleCount: v.number(),
    materialCount: v.number(),
    evaluationCount: v.number(),
    pendingTaskCount: v.number(),
    unreadNotificationCount: v.number(),
  }),
});
export type Dashboard = v.InferOutput<typeof dashboardSchema>;
