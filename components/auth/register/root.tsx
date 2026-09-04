import { Children } from "@/types/children";

export function Root({ children }: { children: Children }) {
  return <div className="flex w-full max-w-105 flex-col items-center gap-6">{children}</div>;
}
