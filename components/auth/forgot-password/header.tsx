import { Logo } from "@/components/ui/logo";

export function Header() {
  return (
    <div className="flex flex-col items-center text-center">
      <Logo variant="compact" size="sm" />
      <h2 className="mt-5 font-sans text-3xl font-medium tracking-tight text-foreground">
        Recuperar acesso.
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Informe seu e-mail e enviaremos um link para criar uma nova senha.
      </p>
    </div>
  );
}
