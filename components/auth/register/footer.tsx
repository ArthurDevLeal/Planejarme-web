import Link from "next/link";

export function Footer() {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="text-muted-foreground">
        Já possui uma conta?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
        >
          Entrar.
        </Link>
      </p>

      <p className="text-xs text-muted-foreground">
        Ao criar sua conta, você concorda com nossos{" "}
        <a href="#" className="font-medium text-foreground underline underline-offset-2">
          Termos de Uso
        </a>{" "}
        e{" "}
        <a href="#" className="font-medium text-foreground underline underline-offset-2">
          Política de Privacidade
        </a>
      </p>
    </div>
  );
}
