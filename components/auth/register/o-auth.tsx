import { Button } from "@/components/ui/button";
import { IconBrandGithubFilled, IconBrandGoogleFilled } from "@tabler/icons-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Navegação completa para a API, que redireciona ao provedor e volta em /auth/oauth/callback.
export function oAuth() {
  return (
    <div className="grid w-full grid-cols-2 gap-3">
      <Button
        nativeButton={false}
        variant="outline"
        aria-label="Entrar com o Google"
        render={<a href={`${API_URL}/auth/oauth/google`} />}
      >
        <IconBrandGoogleFilled />
        <span>Google</span>
      </Button>

      <Button
        nativeButton={false}
        variant="outline"
        aria-label="Entrar com o GitHub"
        render={<a href={`${API_URL}/auth/oauth/github`} />}
      >
        <IconBrandGithubFilled />
        <span>GitHub</span>
      </Button>
    </div>
  );
}
