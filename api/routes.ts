export const routes = {
  auth: {
    signIn: '/auth/signin',
  },
  users: {
    byId: (userId: string) => `/users/${userId}`,
    dashboard: (userId: string) => `/users/${userId}/dashboard`,
    collection: '/users',
  },
  disciplines: {
    collection: '/disciplines',
    byUser: (userId: string) => `/disciplines/user/${userId}`,
    byId: (disciplineId: string) => `/disciplines/${disciplineId}`,
  },
  evaluations: {
    collection: '/evaluations',
    byDiscipline: (disciplineId: string) => `/evaluations/discipline/${disciplineId}`,
    summary: (disciplineId: string) => `/evaluations/discipline/${disciplineId}/summary`,
    byId: (evaluationId: string) => `/evaluations/${evaluationId}`,
  },
  schedules: {
    collection: '/schedules',
    byUser: (userId: string) => `/schedules/user/${userId}`,
    byDiscipline: (disciplineId: string) => `/schedules/discipline/${disciplineId}`,
    byId: (scheduleId: string) => `/schedules/${scheduleId}`,
  },
  materials: {
    collection: '/materials',
    byUser: (userId: string) => `/materials/user/${userId}`,
    byDiscipline: (disciplineId: string) => `/materials/discipline/${disciplineId}`,
    byId: (materialId: string) => `/materials/${materialId}`,
  },
  tasks: {
    collection: '/tasks',
    byUser: (userId: string) => `/tasks/user/${userId}`,
    pendingByUser: (userId: string) => `/tasks/user/${userId}/pending`,
    byId: (taskId: string) => `/tasks/${taskId}`,
    complete: (taskId: string) => `/tasks/${taskId}/complete`,
  },
  inboxItems: {
    collection: '/inbox-items',
    byUser: (userId: string) => `/inbox-items/user/${userId}`,
    byId: (itemId: string) => `/inbox-items/${itemId}`,
  },
  notifications: {
    collection: '/notifications',
    byUser: (userId: string) => `/notifications/user/${userId}`,
    unreadByUser: (userId: string) => `/notifications/user/${userId}/unread`,
    byId: (notificationId: string) => `/notifications/${notificationId}`,
    markAsRead: (notificationId: string) => `/notifications/${notificationId}/read`,
  },
} as const;
