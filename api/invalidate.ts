import type { ScopedMutator } from "swr";
import { routes } from "@/api/routes";

export type ApiResource = Exclude<keyof typeof routes, "auth" | "publicShares">;
const dependencies: Record<ApiResource, ApiResource[]> = {
  users: [
    "users",
    "semesters",
    "disciplines",
    "tasks",
    "evaluations",
    "schedules",
    "materials",
    "inboxItems",
    "notifications",
    "trash",
    "folders",
    "shares",
  ],
  semesters: ["semesters", "disciplines", "tasks"],
  disciplines: [
    "disciplines",
    "evaluations",
    "schedules",
    "materials",
    "tasks",
  ],
  evaluations: ["evaluations", "disciplines"],
  schedules: ["schedules", "disciplines"],
  materials: ["materials", "disciplines", "trash", "shares"],
  tasks: ["tasks", "trash"],
  inboxItems: ["inboxItems"],
  notifications: ["notifications"],
  trash: ["trash", "tasks", "materials", "disciplines", "folders"],
  folders: ["folders", "materials", "trash", "shares"],
  shares: ["shares"],
};

export function affectedCacheKey(resource: ApiResource, key: unknown): boolean {
  if (typeof key !== "string") return false;
  if (/^\/users\/[^/]+\/(?:context|disciplines|tasks)(?:\?.*)?$/.test(key)) return true;
  return dependencies[resource].some((name) => {
    const path = routes[name].collection;
    return key === path || key.startsWith(`${path}/`);
  });
}

export async function invalidateResource(
  resource: ApiResource,
  mutate: ScopedMutator,
) {
  // Uma falha de revalidação pertence à consulta; a gravação já foi concluída.
  await Promise.allSettled([mutate((key) => affectedCacheKey(resource, key))]);
}
