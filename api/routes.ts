export const routes = {
  auth: {
    signIn: "/auth/signin",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  users: {
    byId: (userId: string) => `/users/${encodeURIComponent(userId)}`,
    password: "/users/me/password",
    me: "/users/me",
    export: "/users/me/export",
    context: "/users/me/context",
    usage: "/users/me/usage",
    calendar: "/users/me/calendar",
    disciplines: (semesterId: string, include: readonly string[] = []) =>
      `/users/me/disciplines?semesterId=${encodeURIComponent(semesterId)}${include.length ? `&include=${include.join(",")}` : ""}`,
    tasks: (semesterId: string) => `/users/me/tasks?semesterId=${encodeURIComponent(semesterId)}`,
    collection: "/users",
  },
  publicPlans: "/public/plans",
  billing: {
    collection: "/billing",
    me: "/billing/me",
    checkout: "/billing/checkout",
    cancel: "/billing/cancel",
  },
  affiliates: {
    collection: "/affiliates",
    me: "/affiliates/me",
    join: "/affiliates/join",
  },
  admin: {
    collection: "/admin",
    affiliates: "/admin/affiliates",
    affiliate: (id: string, action: "block" | "unblock") => `/admin/affiliates/${encodeURIComponent(id)}/${action}`,
    commissions: (status: string) => `/admin/commissions?status=${encodeURIComponent(status)}`,
    commission: (id: string, action: "pay" | "cancel") => `/admin/commissions/${encodeURIComponent(id)}/${action}`,
  },
  semesters: {
    collection: "/semesters",
    byId: (semesterId: string) => `/semesters/${encodeURIComponent(semesterId)}`,
    setCurrent: (semesterId: string) =>
      `/semesters/${encodeURIComponent(semesterId)}/current`,
    copy: (semesterId: string) =>
      `/semesters/${encodeURIComponent(semesterId)}/copy`,
    wrapped: (semesterId: string) => `/semesters/${encodeURIComponent(semesterId)}/wrapped`,
  },
  disciplines: {
    collection: "/disciplines",
    byUser: (userId: string) =>
      `/disciplines/user/${encodeURIComponent(userId)}`,
    byId: (disciplineId: string) =>
      `/disciplines/${encodeURIComponent(disciplineId)}`,
    classTemplate: (disciplineId: string) =>
      `/disciplines/${encodeURIComponent(disciplineId)}/class-template`,
  },
  evaluations: {
    collection: "/evaluations",
    byDiscipline: (disciplineId: string) =>
      `/evaluations/discipline/${encodeURIComponent(disciplineId)}`,
    summary: (disciplineId: string) =>
      `/evaluations/discipline/${encodeURIComponent(disciplineId)}/summary`,
    byId: (evaluationId: string) =>
      `/evaluations/${encodeURIComponent(evaluationId)}`,
  },
  schedules: {
    collection: "/schedules",
    attendance: (scheduleId: string) => `/schedules/${encodeURIComponent(scheduleId)}/attendance`,
    attendanceOn: (scheduleId: string, date: string) => `/schedules/${encodeURIComponent(scheduleId)}/attendance/${encodeURIComponent(date)}`,
    byUser: (userId: string) => `/schedules/user/${encodeURIComponent(userId)}`,
    byDiscipline: (disciplineId: string) =>
      `/schedules/discipline/${encodeURIComponent(disciplineId)}`,
    byId: (scheduleId: string) =>
      `/schedules/${encodeURIComponent(scheduleId)}`,
    series: (scheduleId: string) => `/schedules/${encodeURIComponent(scheduleId)}/series`,
  },
  materials: {
    collection: "/materials",
    upload: "/materials/upload",
    uploadUrl: "/materials/upload-url",
    byUser: (userId: string, semesterId?: string) =>
      `/materials/user/${encodeURIComponent(userId)}${semesterId ? `?semesterId=${encodeURIComponent(semesterId)}` : ""}`,
    byDiscipline: (disciplineId: string) =>
      `/materials/discipline/${encodeURIComponent(disciplineId)}`,
    byId: (materialId: string) =>
      `/materials/${encodeURIComponent(materialId)}`,
    downloadUrl: (materialId: string) =>
      `/materials/${encodeURIComponent(materialId)}/download-url`,
    byTask: (taskId: string) =>
      `/materials/task/${encodeURIComponent(taskId)}`,
  },
  tasks: {
    collection: "/tasks",
    byUser: (userId: string) => `/tasks/user/${encodeURIComponent(userId)}`,
    pendingByUser: (userId: string) =>
      `/tasks/user/${encodeURIComponent(userId)}/pending`,
    byId: (taskId: string) => `/tasks/${encodeURIComponent(taskId)}`,
    complete: (taskId: string) =>
      `/tasks/${encodeURIComponent(taskId)}/complete`,
  },
  inboxItems: {
    collection: "/inbox-items",
    byUser: (userId: string) =>
      `/inbox-items/user/${encodeURIComponent(userId)}`,
    byId: (itemId: string) => `/inbox-items/${encodeURIComponent(itemId)}`,
  },
  notifications: {
    collection: "/notifications",
    byUser: (userId: string) =>
      `/notifications/user/${encodeURIComponent(userId)}`,
    unreadByUser: (userId: string) =>
      `/notifications/user/${encodeURIComponent(userId)}/unread`,
    byId: (notificationId: string) =>
      `/notifications/${encodeURIComponent(notificationId)}`,
    markAsRead: (notificationId: string) =>
      `/notifications/${encodeURIComponent(notificationId)}/read`,
    readAll: (userId: string) =>
      `/notifications/user/${encodeURIComponent(userId)}/read-all`,
  },
  trash: {
    collection: "/trash",
    item: (kind: "task" | "material" | "folder", id: string) =>
      `/trash/${kind}/${encodeURIComponent(id)}`,
    restore: (kind: "task" | "material" | "folder", id: string) =>
      `/trash/${kind}/${encodeURIComponent(id)}/restore`,
  },
  folders: {
    collection: "/folders",
    byId: (folderId: string) => `/folders/${encodeURIComponent(folderId)}`,
    move: (folderId: string) => `/folders/${encodeURIComponent(folderId)}/move`,
  },
  shares: {
    collection: "/shares",
    links: "/shares/links",
    link: (id: string) => `/shares/links/${encodeURIComponent(id)}`,
    invites: "/shares/invites",
    invite: (id: string) => `/shares/invites/${encodeURIComponent(id)}`,
    received: "/shares/received",
    receivedById: (id: string) => `/shares/received/${encodeURIComponent(id)}`,
    receivedFile: (id: string, fileId: string) => `/shares/received/${encodeURIComponent(id)}/files/${encodeURIComponent(fileId)}`,
  },
  publicShares: {
    collection: "/public/shares",
    byToken: (token: string) => `/public/shares/${encodeURIComponent(token)}`,
    file: (token: string, fileId: string) => `/public/shares/${encodeURIComponent(token)}/files/${encodeURIComponent(fileId)}`,
  },
  classTemplates: {
    preview: (token: string) => `/public/class/${encodeURIComponent(token)}`,
    import: (token: string) => `/class/${encodeURIComponent(token)}/import`,
  },
  reviews: {
    collection: "/reviews",
    list: (days: number) => `/reviews?days=${days}`,
    day: (evaluationId: string, day: string) => `/reviews/${encodeURIComponent(evaluationId)}/${encodeURIComponent(day)}`,
  },
  quizzes: {
    collection: "/quizzes",
    byDiscipline: (disciplineId: string) => `/quizzes?disciplineId=${encodeURIComponent(disciplineId)}`,
    byId: (quizId: string) => `/quizzes/${encodeURIComponent(quizId)}`,
    answers: (quizId: string) => `/quizzes/${encodeURIComponent(quizId)}/answers`,
    retry: (quizId: string) => `/quizzes/${encodeURIComponent(quizId)}/retry`,
  },
  flashcards: {
    collection: "/flashcards/decks",
    byDiscipline: (disciplineId: string) => `/flashcards/decks?disciplineId=${encodeURIComponent(disciplineId)}`,
    byId: (deckId: string) => `/flashcards/decks/${encodeURIComponent(deckId)}`,
    study: (deckId: string) => `/flashcards/decks/${encodeURIComponent(deckId)}/study`,
    review: (cardId: string) => `/flashcards/cards/${encodeURIComponent(cardId)}/review`,
  },
} as const;
