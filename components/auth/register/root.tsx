import { Children } from "@/types/children";

export function Root({ children }: { children: Children }) {
  return <div className="flex w-full max-w-100 flex-col gap-6">{children}</div>;
}
