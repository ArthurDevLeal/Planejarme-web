import { Logo } from "@/components/ui/logo";
import { buttonVariants } from "@/components/ui/button";
import { IconArrowLeft, IconCompass } from "@tabler/icons-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[calc(100vh-2rem)] items-center justify-center overflow-hidden px-6 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/4 size-80 rounded-full bg-primary/20 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 size-96 rounded-full bg-chart-3/20 blur-[110px]"
      />

      <section className="relative flex w-full max-w-xl flex-col items-center text-center">
        <Link href="/" aria-label="Planejarme — página inicial" className="mb-14">
          <Logo size="md" />
        </Link>

        <div className="relative mb-8 flex size-40 items-center justify-center rounded-[2.5rem] border border-white/60 bg-card/80 shadow-xl shadow-primary/10 backdrop-blur-sm sm:size-48">
          <span className="font-heading text-7xl font-bold tracking-tight text-foreground sm:text-8xl">
            404
          </span>
          <span className="absolute -right-3 -top-3 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <IconCompass className="size-6" aria-hidden="true" />
          </span>
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Página não encontrada
        </p>
        <h1 className="max-w-md text-3xl font-semibold tracking-tight sm:text-4xl">
          Parece que você saiu da rota.
        </h1>
        <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
          O endereço pode estar incorreto ou a página pode ter sido movida. Vamos
          voltar para um lugar conhecido?
        </p>

        <Link href="/" className={buttonVariants({ className: "mt-8 gap-2 px-6" })}>
          <IconArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao início
        </Link>
      </section>
    </main>
  );
}
