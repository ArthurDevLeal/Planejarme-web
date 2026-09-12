import { mutate } from "swr";

export function invalidateUsersList() {
  return mutate((key) => typeof key === "string" && key.startsWith("/users?"));
}
