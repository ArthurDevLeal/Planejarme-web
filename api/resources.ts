import * as v from "valibot";
import { request, parseInput } from "@/api/request";
import { routes } from "@/api/routes";
import { adminAffiliatesSchema, adminCommissionsSchema, affiliateSchema, billingSchema, cancelSchema, publicPlansSchema, redirectSchema, type BillingInterval } from "@/schemas/dashboard/billing-schema";
import { createClientException } from "@/lib/api-errors";
import { ApiException, ErrorCode } from "@/types/api";
import { trashSchema, type TrashKind } from "@/schemas/dashboard/trash-schema";
import { forgotPasswordSchema, resetPasswordSchema, signInSchema, signInResponseSchema } from "@/schemas/auth/auth-schema";
import { userContextSchema } from "@/schemas/dashboard/dashboard-schema";
import {
  semesterItemSchema,
  createSemesterSchema,
  createSemesterRequestSchema,
  updateSemesterSchema,
  copyDisciplinesSchema,
} from "@/schemas/dashboard/semester-schema";
import {
  userSchema,
  createUserSchema,
  updateUserSchema,
  changePasswordSchema,
  usageSchema,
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
  attendanceSchema,
} from "@/schemas/dashboard/schedule-schema";
import {
  materialSchema,
  createMaterialSchema,
  updateMaterialSchema,
  downloadUrlSchema,
} from "@/schemas/dashboard/material-schema";
import { folderNameSchema, folderSchema } from "@/schemas/dashboard/folder-schema";
import {
  mySharesSchema,
  receivedSharesSchema,
  shareInviteSchema,
  shareLinkSchema,
  sharedContentSchema,
  sharedFileUrlSchema,
  type ShareExpiry,
  type ShareTarget,
} from "@/schemas/dashboard/share-schema";
import { classImportSchema, classPreviewSchema, classTemplateSchema } from "@/schemas/dashboard/class-template-schema";
import { calendarSchema } from "@/schemas/dashboard/calendar-schema";
import { reviewDoneSchema, reviewsSchema } from "@/schemas/dashboard/review-schema";
import { wrappedSchema } from "@/schemas/dashboard/wrapped-schema";
import { createDeckSchema, deckListSchema, deckSchema, deckSummarySchema, reviewInputSchema, reviewResultSchema, studySchema, type CreateDeckInput, type ReviewGrade } from "@/schemas/dashboard/flashcard-schema";
import { createQuizSchema, quizListSchema, quizSchema, submitQuizSchema, type CreateQuizInput, type QuizAnswerInput } from "@/schemas/dashboard/quiz-schema";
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
  forgotPassword: (input: v.InferInput<typeof forgotPasswordSchema>) =>
    request(routes.auth.forgotPassword, v.null(), {
      method: "POST",
      body: JSON.stringify(parseInput(forgotPasswordSchema, input)),
      skipAuth: true,
    }),
  resetPassword: (input: v.InferInput<typeof resetPasswordSchema>) =>
    request(routes.auth.resetPassword, v.null(), {
      method: "POST",
      body: JSON.stringify(parseInput(resetPasswordSchema, input)),
      skipAuth: true,
    }),
};
export const usersApi = {
  ...resource(routes.users, userSchema, createUserSchema, updateUserSchema, {
    publicCreate: true,
  }),
  context: (path: string) => request(path, userContextSchema),
  usage: (path: string) => request(path, usageSchema),
  disciplines: (path: string) => request(path, v.array(disciplineSchema)),
  tasks: (path: string) => request(path, v.array(taskSchema)),
  changePassword: (input: v.InferInput<typeof changePasswordSchema>) =>
    request(routes.users.password, v.null(), {
      method: "PATCH",
      body: JSON.stringify(parseInput(changePasswordSchema, input)),
    }),
  calendar: (path: string) => request(path, calendarSchema),
  createCalendar: () => request(routes.users.calendar, calendarSchema, post()),
  deleteCalendar: () => request(routes.users.calendar, calendarSchema, { method: "DELETE" }),
  exportData: () => request(routes.users.export, v.record(v.string(), v.unknown())),
  deleteAccount: (password: string) =>
    request(routes.users.me, v.null(), {
      method: "DELETE",
      body: JSON.stringify({ password }),
    }),
};
export const copyDisciplinesResultSchema = v.object({
  copied: v.number(),
  disciplines: v.array(disciplineSchema),
});
export const semestersApi = {
  ...resource(
    routes.semesters,
    semesterItemSchema,
    createSemesterSchema,
    updateSemesterSchema,
  ),
  createFor: (input: v.InferInput<typeof createSemesterSchema> & { userId: string }) =>
    request(routes.semesters.collection, semesterItemSchema, {
      method: "POST",
      body: JSON.stringify(parseInput(createSemesterRequestSchema, input)),
    }),
  setCurrent: (id: string) =>
    request(routes.semesters.setCurrent(validId(id)), semesterItemSchema, {
      method: "PATCH",
    }),
  copy: (id: string, input: v.InferInput<typeof copyDisciplinesSchema>) =>
    request(routes.semesters.copy(validId(id)), copyDisciplinesResultSchema, {
      method: "POST",
      body: JSON.stringify(
        parseInput(copyDisciplinesSchema, {
          ...input,
          copySchedules: input.copySchedules ?? false,
        }),
      ),
    }),
  wrapped: (path: string) => request(path, wrappedSchema),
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
export const schedulesApi = { ...resource(
  routes.schedules,
  scheduleSchema,
  createScheduleSchema,
  updateScheduleSchema,
),
  updateSeries: (id: string, input: v.InferInput<typeof updateScheduleSchema>) => request(routes.schedules.series(validId(id)), v.array(scheduleSchema), {
    method: "PUT", body: JSON.stringify(parseInput(updateScheduleSchema, input)),
  }),
  setAttendance: (id: string, attended: boolean) => request(routes.schedules.attendance(validId(id)), attendanceSchema, {
    method: "PATCH", body: JSON.stringify(parseInput(v.object({ attended: v.boolean() }), { attended })),
  }),
  setAttendanceOn: (id: string, date: string, attended: boolean) => request(routes.schedules.attendanceOn(validId(id), date), attendanceSchema, {
    method: "PATCH", body: JSON.stringify(parseInput(v.object({ attended: v.boolean() }), { attended })),
  }),
};
export const materialsApi = {
  ...resource(
    routes.materials,
    materialSchema,
    createMaterialSchema,
    updateMaterialSchema,
  ),
  // O arquivo vai direto ao Storage por URL assinada (a API não recebe corpos grandes); depois a API confere, comprime e registra.
  upload: async (formData: FormData) => {
    const file = formData.get("file") as File;
    const fields = Object.fromEntries([...formData].filter(([key, value]) => key !== "file" && typeof value === "string"));
    const { path, signedUrl } = await request(routes.materials.uploadUrl, v.object({ path: v.string(), signedUrl: v.string() }), {
      method: "POST",
      body: JSON.stringify({ fileName: file.name, sizeBytes: file.size }),
    });
    const sent = await fetch(signedUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file,
    }).catch(() => null);
    if (!sent) throw createClientException(ErrorCode.NETWORK_ERROR);
    if (!sent.ok) {
      throw new ApiException("O arquivo foi recusado no envio. Confira o tipo e o tamanho e tente novamente.", sent.status, ErrorCode.INVALID_DATA);
    }
    return request(routes.materials.upload, materialSchema, {
      method: "POST",
      body: JSON.stringify({ ...fields, path, fileName: file.name }),
    });
  },
  downloadUrl: (id: string) =>
    request(routes.materials.downloadUrl(validId(id)), downloadUrlSchema),
  byTask: (path: string) => request(path, v.array(materialSchema)),
};
const folderInput = v.object({
  name: folderNameSchema,
  parentId: v.nullable(v.string()),
  disciplineId: v.nullable(v.string()),
});
export const foldersApi = {
  list: (path: string) => request(path, v.array(folderSchema)),
  create: (input: v.InferInput<typeof folderInput>) =>
    request(routes.folders.collection, folderSchema, { method: "POST", body: JSON.stringify(parseInput(folderInput, input)) }),
  rename: (id: string, name: string) =>
    request(routes.folders.byId(validId(id)), folderSchema, { method: "PUT", body: JSON.stringify({ name: parseInput(folderNameSchema, name) }) }),
  move: (id: string, destination: { parentId: string | null; disciplineId: string | null }) =>
    request(routes.folders.move(validId(id)), folderSchema, { method: "PATCH", body: JSON.stringify(destination) }),
  remove: (id: string) => request(routes.folders.byId(validId(id)), v.null(), { method: "DELETE" }),
};
type ShareRef = Pick<ShareTarget, "kind" | "id">;
const shareRef = ({ kind, id }: ShareRef) => ({ kind, id });
export const sharesApi = {
  mine: (path: string) => request(path, mySharesSchema),
  saveLink: (target: ShareRef, expiresIn: ShareExpiry) =>
    request(routes.shares.links, shareLinkSchema, { method: "PUT", body: JSON.stringify({ target: shareRef(target), expiresIn }) }),
  revokeLink: (id: string) => request(routes.shares.link(validId(id)), v.null(), { method: "DELETE" }),
  invite: (target: ShareRef, email: string) =>
    request(routes.shares.invites, shareInviteSchema, { method: "POST", body: JSON.stringify({ target: shareRef(target), email }) }),
  revokeInvite: (id: string) => request(routes.shares.invite(validId(id)), v.null(), { method: "DELETE" }),
  received: (path: string) => request(path, receivedSharesSchema),
  leaveReceived: (id: string) => request(routes.shares.receivedById(validId(id)), v.null(), { method: "DELETE" }),
  readReceived: (id: string, folderId?: string) =>
    request(`${routes.shares.receivedById(validId(id))}${folderId ? `?folderId=${encodeURIComponent(folderId)}` : ""}`, sharedContentSchema),
  receivedFileUrl: (id: string, fileId: string) => request(routes.shares.receivedFile(validId(id), validId(fileId)), sharedFileUrlSchema),
};
export const publicSharesApi = {
  read: (token: string, folderId?: string) =>
    request(`${routes.publicShares.byToken(token)}${folderId ? `?folderId=${encodeURIComponent(folderId)}` : ""}`, sharedContentSchema, { skipAuth: true }),
  fileUrl: (token: string, fileId: string) => request(routes.publicShares.file(token, fileId), sharedFileUrlSchema, { skipAuth: true }),
};
export const classTemplatesApi = {
  get: (path: string) => request(path, v.nullable(classTemplateSchema)),
  create: (disciplineId: string) => request(routes.disciplines.classTemplate(validId(disciplineId)), classTemplateSchema, { method: "POST" }),
  revoke: (disciplineId: string) => request(routes.disciplines.classTemplate(validId(disciplineId)), v.null(), { method: "DELETE" }),
  preview: (path: string) => request(path, classPreviewSchema, { skipAuth: true }),
  import: (token: string) => request(routes.classTemplates.import(token), classImportSchema, { method: "POST" }),
};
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
  markAllAsRead: (userId: string) =>
    request(routes.notifications.readAll(userId), v.object({ updated: v.number() }), {
      method: "PATCH",
    }),
};
export const trashApi = {
  list: (path: string) => request(path, trashSchema),
  restore: (kind: TrashKind, id: string) =>
    request(routes.trash.restore(kind, validId(id)), v.null(), { method: "PATCH" }),
  deleteForever: (kind: TrashKind, id: string) =>
    request(routes.trash.item(kind, validId(id)), v.null(), { method: "DELETE" }),
};

const post = (body?: unknown) => ({ method: "POST", ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

export const billingApi = {
  me: (path: string) => request(path, billingSchema),
  checkout: (interval: BillingInterval) => request(routes.billing.checkout, redirectSchema, post({ interval })),
  cancel: () => request(routes.billing.cancel, cancelSchema, post()),
};
export const affiliatesApi = {
  me: (path: string) => request(path, affiliateSchema),
  join: () => request(routes.affiliates.join, affiliateSchema, post()),
};
export const adminApi = {
  affiliates: (path: string) => request(path, adminAffiliatesSchema),
  commissions: (path: string) => request(path, adminCommissionsSchema),
  block: (id: string, reason: string) => request(routes.admin.affiliate(validId(id), "block"), v.null(), post({ reason })),
  unblock: (id: string) => request(routes.admin.affiliate(validId(id), "unblock"), v.null(), post()),
  pay: (id: string) => request(routes.admin.commission(validId(id), "pay"), v.null(), post()),
  cancel: (id: string) => request(routes.admin.commission(validId(id), "cancel"), v.null(), post()),
};

export const publicApi = {
  plans: (path: string) => request(path, publicPlansSchema, { skipAuth: true }),
};

export const quizzesApi = {
  list: (path: string) => request(path, quizListSchema),
  get: (path: string) => request(path, quizSchema),
  // A geração leva até ~50 s; o diálogo cancela pelo signal ao fechar.
  create: (input: CreateQuizInput, signal?: AbortSignal) =>
    request(routes.quizzes.collection, quizSchema, { ...post(parseInput(createQuizSchema, input)), signal }),
  submit: (id: string, answers: QuizAnswerInput[]) =>
    request(routes.quizzes.answers(validId(id)), quizSchema, { method: "PATCH", body: JSON.stringify(parseInput(submitQuizSchema, { answers })) }),
  retry: (id: string) => request(routes.quizzes.retry(validId(id)), quizSchema, post()),
};

export const reviewsApi = {
  list: (path: string) => request(path, reviewsSchema),
  setDone: (evaluationId: string, day: string, done: boolean) =>
    request(routes.reviews.day(validId(evaluationId), validId(day)), reviewDoneSchema, { method: "PUT", body: JSON.stringify({ done }) }),
};

export const flashcardsApi = {
  list: (path: string) => request(path, deckListSchema),
  get: (path: string) => request(path, deckSchema),
  study: (path: string) => request(path, studySchema),
  // A geração pode levar um minuto; o diálogo cancela pelo signal ao fechar.
  create: (input: CreateDeckInput, signal?: AbortSignal) =>
    request(routes.flashcards.collection, deckSummarySchema, { ...post(parseInput(createDeckSchema, input)), signal }),
  review: (cardId: string, grade: ReviewGrade) =>
    request(routes.flashcards.review(validId(cardId)), reviewResultSchema, post(parseInput(reviewInputSchema, { grade }))),
  remove: (id: string) => request(routes.flashcards.byId(validId(id)), v.null(), { method: "DELETE" }),
};
