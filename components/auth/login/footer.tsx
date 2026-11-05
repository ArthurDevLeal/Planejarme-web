import Link from "next/link";

export function Footer() {
  return (
    <div className="flex flex-col text-sm">
      <p className="text-muted-foreground">
        Não possui conta ainda?{" "}
        <Link
          href="/auth/register"
          className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
        >
          Criar.
        </Link>
      </p>
    </div>
  );
}
