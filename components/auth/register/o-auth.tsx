import { Button } from "@/components/ui/button";
import { IconBrandGithub, IconBrandGoogle } from "@tabler/icons-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Navegação completa para a API, que redireciona ao provedor e volta em /auth/oauth/callback.
export function oAuth() {
  return (
    <div className="flex w-full flex-col gap-2.5">
      <Button nativeButton={false} variant={"outline"} className={"h-11"} render={<a href={`${API_URL}/auth/oauth/google`} />}>
        <span>Entrar com o Google</span>
        <IconBrandGoogle fill="text-foreground" className="h-4 w-4" />
      </Button>

      <Button nativeButton={false} variant={"outline"} className={"h-11"} render={<a href={`${API_URL}/auth/oauth/github`} />}>
        <span>Entrar com o Github</span>
        <IconBrandGithub className="h-4 w-4" />
      </Button>
    </div>
  );
}
