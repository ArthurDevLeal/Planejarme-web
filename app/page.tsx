import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { SkySplit } from "@/components/ui/sky-shader";
import Link from "next/link";

export default function Page() {
  return (
    <SkySplit>
      <main className="flex min-w-0 flex-col px-4 py-5 sm:px-8 lg:px-10 lg:py-6 xl:px-16">
        <Logo size="xs" variant="compact" className="hidden lg:flex" />
        <section className="flex flex-1 flex-col justify-center gap-3 py-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Organize o seu semestre</h1>
          <p className="text-muted-foreground">Entre na sua conta ou crie uma para começar.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/auth/login" className={buttonVariants({ className: "px-6" })}>Entrar</Link>
            <Link href="/auth/register" className={buttonVariants({ variant: "outline", className: "px-6" })}>Criar conta</Link>
          </div>
        </section>
      </main>
    </SkySplit>
  );
}
