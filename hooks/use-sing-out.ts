import { removeToken } from "@/lib/auth/token";
import { useRouter } from "next/navigation";
import { mutate } from "swr";

export function useSignOut() {
  const router = useRouter();

  function signOut() {
    removeToken();
    mutate(() => true, undefined, { revalidate: false });
    router.push("/auth/login");
  }

  return { signOut };
}
