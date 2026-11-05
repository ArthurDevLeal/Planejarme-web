import Link from "next/link";

export function Footer() {
  return (
    <div className="flex flex-col text-sm">
      <p className="text-muted-foreground">
        Lembrou a senha?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
        >
          Entrar.
        </Link>
      </p>
    </div>
  );
}
