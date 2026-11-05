import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { SkySplit } from "@/components/ui/sky-shader";
import { IconArrowLeft } from "@tabler/icons-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <SkySplit>
      <main className="flex min-w-0 flex-col px-4 py-5 sm:px-8 lg:px-10 lg:py-6 xl:px-16">
        <Link href="/" aria-label="Planejar.me, página inicial" className="hidden w-fit lg:block">
          <Logo size="xs" variant="compact" />
        </Link>
        <section className="flex flex-1 flex-col justify-center gap-3 py-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Página não encontrada</h1>
          <p className="text-muted-foreground">Esse endereço não existe ou foi movido.</p>
          <Link href="/" className={buttonVariants({ className: "mt-3 w-fit gap-2 px-6" })}>
            <IconArrowLeft className="size-4" aria-hidden="true" />
            Voltar ao início
          </Link>
        </section>
      </main>
    </SkySplit>
  );
}
