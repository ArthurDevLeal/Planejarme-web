export const routes = {
  auth: {
    signIn: "/auth/signin",
  },
  users: {
    byId: (userId: string) => `/users/${encodeURIComponent(userId)}`,
    dashboard: (userId: string) =>
      `/users/${encodeURIComponent(userId)}/dashboard`,
    collection: "/users",
  },
  disciplines: {
    collection: "/disciplines",
    byUser: (userId: string) =>
      `/disciplines/user/${encodeURIComponent(userId)}`,
    byId: (disciplineId: string) =>
      `/disciplines/${encodeURIComponent(disciplineId)}`,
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
    byUser: (userId: string) => `/schedules/user/${encodeURIComponent(userId)}`,
    byDiscipline: (disciplineId: string) =>
      `/schedules/discipline/${encodeURIComponent(disciplineId)}`,
    byId: (scheduleId: string) =>
      `/schedules/${encodeURIComponent(scheduleId)}`,
  },
  materials: {
    collection: "/materials",
    byUser: (userId: string) => `/materials/user/${encodeURIComponent(userId)}`,
    byDiscipline: (disciplineId: string) =>
      `/materials/discipline/${encodeURIComponent(disciplineId)}`,
    byId: (materialId: string) =>
      `/materials/${encodeURIComponent(materialId)}`,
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
  },
} as const;
