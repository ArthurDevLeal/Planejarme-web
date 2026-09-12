import { mutate } from "swr";

export function invalidateUsersList() {
  return mutate((key) => typeof key === "string" && key.startsWith("/users/"));
}

export function invalidateResource(path: string) {
  return mutate((key) => typeof key === "string" && key.startsWith(path));
}
