import * as v from "valibot";
import { request, parseInput } from "@/api/request";
import { routes } from "@/api/routes";
import { signInSchema, signInResponseSchema } from "@/schemas/auth/auth-schema";
import { dashboardSchema } from "@/schemas/dashboard/dashboard-schema";
import {
  userSchema,
  createUserSchema,
  updateUserSchema,
} from "@/schemas/dashboard/user-schema";
import {
  disciplineSchema,
  createDisciplineSchema,
  updateDisciplineSchema,
} from "@/schemas/dashboard/discipline-schema";
import {
  taskSchema,
  createTaskSchema,
  updateTaskSchema,
} from "@/schemas/dashboard/task-schema";
import {
  evaluationSchema,
  createEvaluationSchema,
  updateEvaluationSchema,
  evaluationSummarySchema,
} from "@/schemas/dashboard/evaluation-schema";
import {
  scheduleSchema,
  createScheduleSchema,
  updateScheduleSchema,
} from "@/schemas/dashboard/schedule-schema";
import {
  materialSchema,
  createMaterialSchema,
  updateMaterialSchema,
} from "@/schemas/dashboard/material-schema";
import {
  inboxItemSchema,
  createInboxItemSchema,
  updateInboxItemSchema,
} from "@/schemas/dashboard/inbox-item-schema";
import {
  notificationSchema,
  createNotificationSchema,
  updateNotificationSchema,
} from "@/schemas/dashboard/notification-schema";

const identifierSchema = v.pipe(v.string(), v.nonEmpty());
const validId = (id: string) => parseInput(identifierSchema, id);

function resource<
  R extends v.GenericSchema,
  C extends v.GenericSchema,
  U extends v.GenericSchema,
>(
  paths: { collection: string; byId: (id: string) => string },
  read: R,
  create: C,
  update: U,
  { publicCreate = false } = {},
) {
  const list = v.array(read);
  return {
    get: (path: string) => request(path, read),
    list: (path: string) => request(path, list),
    create: (input: v.InferInput<C>) =>
      request(paths.collection, read, {
        method: "POST",
        body: JSON.stringify(parseInput(create, input)),
        skipAuth: publicCreate,
      }),
    update: (id: string, input: v.InferInput<U>) =>
      request(paths.byId(validId(id)), read, {
        method: "PUT",
        body: JSON.stringify(parseInput(update, input)),
      }),
    remove: (id: string) =>
      request(paths.byId(validId(id)), v.null(), { method: "DELETE" }),
  };
}

export const authApi = {
  signIn: (input: v.InferInput<typeof signInSchema>) =>
    request(routes.auth.signIn, signInResponseSchema, {
      method: "POST",
      body: JSON.stringify(parseInput(signInSchema, input)),
      skipAuth: true,
    }),
};
export const usersApi = {
  ...resource(routes.users, userSchema, createUserSchema, updateUserSchema, {
    publicCreate: true,
  }),
  dashboard: (path: string) => request(path, dashboardSchema),
};
export const disciplinesApi = resource(
  routes.disciplines,
  disciplineSchema,
  createDisciplineSchema,
  updateDisciplineSchema,
);
export const tasksApi = {
  ...resource(routes.tasks, taskSchema, createTaskSchema, updateTaskSchema),
  complete: (id: string) =>
    request(routes.tasks.complete(validId(id)), taskSchema, {
      method: "PATCH",
    }),
};
export const evaluationsApi = {
  ...resource(
    routes.evaluations,
    evaluationSchema,
    createEvaluationSchema,
    updateEvaluationSchema,
  ),
  summary: (path: string) => request(path, evaluationSummarySchema),
};
export const schedulesApi = resource(
  routes.schedules,
  scheduleSchema,
  createScheduleSchema,
  updateScheduleSchema,
);
export const materialsApi = resource(
  routes.materials,
  materialSchema,
  createMaterialSchema,
  updateMaterialSchema,
);
export const inboxItemsApi = resource(
  routes.inboxItems,
  inboxItemSchema,
  createInboxItemSchema,
  updateInboxItemSchema,
);
export const notificationsApi = {
  ...resource(
    routes.notifications,
    notificationSchema,
    createNotificationSchema,
    updateNotificationSchema,
  ),
  markAsRead: (id: string) =>
    request(routes.notifications.markAsRead(validId(id)), notificationSchema, {
      method: "PATCH",
    }),
};
