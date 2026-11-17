"use client";
import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body className="flex min-h-dvh items-center justify-center bg-[#E4EDFF] px-5 font-sans text-[#0B1530]">
        <main className="flex max-w-md flex-col gap-3">
          <h1 className="text-3xl font-bold tracking-tight">Algo deu errado</h1>
          <p className="text-[#56617D]">Tivemos um problema inesperado. Tente de novo; se continuar, volte em alguns minutos.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-3 w-fit rounded-full bg-[#2E5ED5] px-6 py-2.5 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5ED5]"
          >
            Tentar de novo
          </button>
        </main>
      </body>
    </html>
  );
}
