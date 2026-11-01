import { Logo } from "@/components/ui/logo";

export function Header() {
  return (
    <div className="flex flex-col items-center text-center">
      <Logo variant="compact" size="sm" />
      <h2 className="mt-5 font-sans text-3xl font-medium tracking-tight text-foreground">
        Crie uma nova senha.
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Use pelo menos 6 caracteres. Depois é só entrar com a senha nova.
      </p>
    </div>
  );
}
