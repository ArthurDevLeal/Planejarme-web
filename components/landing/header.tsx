"use client";

import Link from "next/link";
import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

export const NAV = [
  { href: "#inicio", label: "Início" },
  { href: "#recursos", label: "Recursos" },
  { href: "#precos", label: "Preços" },
  { href: "#faq", label: "FAQ" },
  { href: "#afiliados", label: "Afiliados" },
];

/** Pílula flutuante. No topo fica encaixada no recorte branco do hero; ao rolar encolhe e ganha fundo de vidro. */
export function LandingHeader() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 24));

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 sm:px-4">
      <div
        className={cn(
          "pointer-events-auto flex w-full max-w-[1120px] items-center justify-between gap-3 rounded-full pr-2 pl-5 transition-[height,background-color,box-shadow,backdrop-filter] duration-300 ease-out-expo motion-reduce:transition-none",
          scrolled
            ? "h-14 bg-white/78 shadow-[0_1px_2px_rgb(20_40_100/0.08),0_12px_32px_-12px_rgb(20_40_100/0.28)] ring-1 ring-foreground/[0.06] backdrop-blur-xl backdrop-saturate-150"
            : "h-16 bg-white/0",
        )}
      >
        <Link href="#inicio" aria-label="Planejar.me, início da página" className="flex min-h-11 shrink-0 items-center rounded-full">
          <Logo size="xs" variant="compact" as="span" />
        </Link>

        <nav aria-label="Seções da página" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="flex h-10 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Button nativeButton={false} variant="outline" render={<Link href="/auth/login" />} className="h-10 px-5 max-sm:hidden">Entrar</Button>
          <Button nativeButton={false} render={<Link href="/auth/register" />} className="h-10 px-5">Criar conta</Button>

          <Dialog>
            <DialogTrigger render={<Button variant="ghost" size="icon-lg" aria-label="Abrir menu" className="size-11 lg:hidden" />}>
              <IconMenu2 aria-hidden />
            </DialogTrigger>
            {/* No celular o menu ocupa a tela inteira: cinco destinos e as duas ações, em tamanho de toque. */}
            <DialogContent showCloseButton={false} className="top-0 start-0 flex h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-5 sm:max-w-none rtl:translate-x-0">
              <div className="flex items-center justify-between">
                <DialogTitle render={<div />}><Logo size="xs" variant="compact" as="span" /></DialogTitle>
                <DialogDescription className="sr-only">Menu da página</DialogDescription>
                <DialogClose render={<Button variant="ghost" size="icon-lg" aria-label="Fechar menu" className="size-11" />}><IconX aria-hidden /></DialogClose>
              </div>
              <nav aria-label="Seções da página" className="flex flex-1 flex-col justify-center">
                <ul className="flex flex-col">
                  {NAV.map((item) => (
                    <li key={item.href}>
                      <DialogClose render={<a href={item.href} />} nativeButton={false} className="flex min-h-14 items-center text-3xl font-bold tracking-tight">
                        {item.label}
                      </DialogClose>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="grid grid-cols-2 gap-3">
                <Button nativeButton={false} variant="outline" render={<Link href="/auth/login" />}>Entrar</Button>
                <Button nativeButton={false} render={<Link href="/auth/register" />}>Criar conta</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
