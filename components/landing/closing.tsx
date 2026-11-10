"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { Accordion } from "@base-ui/react/accordion";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { IconCheck, IconPlus } from "@tabler/icons-react";
import { publicApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBytes } from "@/lib/arquivos-helpers";
import { formatBRL } from "@/lib/referral";
import type { BillingInterval, PublicPlans } from "@/schemas/dashboard/billing-schema";
import { NAV } from "./header";
import { Reveal, SectionTitle } from "./parts";

/** Preços, limites e regras de afiliado vêm da API (GET /public/plans): a landing não repete nenhum número. */
export function usePublicPlans() {
  return useSWR(routes.publicPlans, publicApi.plans, { revalidateOnFocus: false, shouldRetryOnError: false });
}

function limits(plan: PublicPlans["limits"]["FREE"]) {
  // Sem espaço = sem central de arquivos (é o caso do gratuito).
  const files = plan.storageBytes > 0
    ? ["Central de arquivos: envios, pastas, atalhos e compartilhamento", `${formatBytes(plan.storageBytes)} para seus arquivos`, `Arquivos de até ${formatBytes(plan.maxFileBytes)}`]
    : [];
  return [
    ...files,
    plan.maxDisciplinesPerSemester === null ? "Disciplinas ilimitadas por semestre" : `Até ${plan.maxDisciplinesPerSemester} disciplinas por semestre`,
  ];
}

function Features({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2 text-[0.95rem]">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <IconCheck className="mt-0.5 size-[1.1rem] shrink-0 text-primary" stroke={2.2} aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  );
}

const EVERY_PLAN = ["Visão hoje, calendário e pendências", "Calculadora de média e registro de faltas", "Lixeira de 30 dias"];

export function LandingPricing() {
  const { data, error } = usePublicPlans();
  const [interval, setInterval] = useState<BillingInterval>("yearly");

  return (
    <section id="precos" aria-labelledby="pricing-title" className="mx-auto flex w-full max-w-[1200px] scroll-mt-24 flex-col gap-10 px-5 sm:px-8 lg:px-10">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <SectionTitle id="pricing-title" lead="Organizar o semestre é grátis. O Pro libera a central de arquivos e tira o limite de disciplinas.">Grátis para organizar. Pro para guardar os arquivos.</SectionTitle>
        <SegmentedSwitch aria-label="Período de cobrança" value={interval} onValueChange={setInterval} options={[{ value: "monthly", label: "Mensal" }, { value: "yearly", label: "Anual" }]} />
      </Reveal>

      {error ? (
        <p role="alert" className="rounded-3xl bg-foreground/[0.035] px-5 py-4 text-sm text-muted-foreground">Não foi possível carregar os preços agora. Atualize a página em instantes.</p>
      ) : !data ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" aria-busy="true">
          <Skeleton className="h-80 rounded-[28px] lg:col-span-5" />
          <Skeleton className="h-80 rounded-[28px] lg:col-span-7" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Reveal className="flex flex-col gap-6 rounded-[28px] bg-foreground/[0.035] p-6 sm:p-8 lg:col-span-5">
            <div>
              <h3 className="text-lg font-bold">Gratuito</h3>
              <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">R$ 0</p>
              <p className="text-sm text-muted-foreground">Sem prazo para acabar.</p>
            </div>
            <Features items={[...EVERY_PLAN, ...limits(data.limits.FREE)]} />
            <Button nativeButton={false} variant="outline" render={<Link href="/auth/register" />} className="mt-auto">Criar conta grátis</Button>
          </Reveal>

          <Reveal delay={0.08} className="flex flex-col gap-6 rounded-[28px] bg-primary/[0.08] p-6 ring-1 ring-primary/20 sm:p-8 lg:col-span-7">
            <div>
              <h3 className="text-lg font-bold">Pro</h3>
              <p className="mt-3 tabular-nums">
                <span className="text-4xl font-bold tracking-tight">{formatBRL(interval === "monthly" ? data.prices.monthlyCents : data.prices.yearlyCents)}</span>
                <span className="text-muted-foreground"> {interval === "monthly" ? "por mês" : "por ano"}</span>
              </p>
              <p className="text-sm text-muted-foreground tabular-nums">
                {interval === "yearly" ? `Equivale a ${formatBRL(Math.round(data.prices.yearlyCents / 12))} por mês.` : `No anual sai por ${formatBRL(data.prices.yearlyCents)}.`}
              </p>
            </div>
            <Features items={["Tudo do plano gratuito", ...limits(data.limits.PRO)]} />
            <div className="mt-auto flex flex-col gap-2">
              {/* Sem conta a pessoa passa pelo cadastro e chega em Plano e cobrança com o período já escolhido. */}
              <Button nativeButton={false} render={<Link href={`/dashboard/configuracoes?secao=plano&assinar=${interval}`} />}>Assinar o Pro</Button>
              <p className="text-xs text-muted-foreground">Pagamento pela página segura da Abacate Pay. Sem período de teste; cancele quando quiser e seus arquivos continuam guardados.</p>
            </div>
          </Reveal>
        </div>
      )}
    </section>
  );
}

/** O valor sobe até o número calculado. É conta de verdade (pessoas × preço × percentual), não estatística de enfeite. */
function Money({ cents }: { cents: number }) {
  const reduced = useReducedMotion();
  const value = useMotionValue(cents);
  const text = useTransform(value, (current) => formatBRL(Math.round(current)));
  useEffect(() => {
    if (reduced) return value.set(cents);
    const controls = animate(value, cents, { duration: 0.35, ease: "easeOut" });
    return () => controls.stop();
  }, [cents, reduced, value]);
  return <motion.span>{text}</motion.span>;
}

export function LandingAffiliates() {
  const { data } = usePublicPlans();
  const [people, setPeople] = useState(10);
  if (!data) return null;
  const { commissionPct, holdDays } = data.affiliate;
  const perMonth = Math.floor((data.prices.monthlyCents * commissionPct) / 100) * people;
  const perYear = Math.floor((data.prices.yearlyCents * commissionPct) / 100) * people;

  return (
    <section id="afiliados" aria-labelledby="affiliates-title" className="mx-auto grid w-full max-w-[1200px] scroll-mt-24 grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-10">
      <Reveal className="flex flex-col gap-6 lg:col-span-6">
        <SectionTitle
          id="affiliates-title"
          lead={`Qualquer conta pode pegar um link de indicação. Quando alguém assina o Pro por ele, ${commissionPct}% de cada pagamento é seu enquanto a assinatura durar. Cada comissão libera ${holdDays} dias depois do pagamento e é paga por Pix.`}
        >
          Indique e receba {commissionPct}% de cada pagamento
        </SectionTitle>
        <div>
          <Button nativeButton={false} variant="outline" render={<Link href="/auth/register" />}>Criar conta e pegar meu link</Button>
        </div>
      </Reveal>

      <Reveal delay={0.08} className="flex flex-col gap-6 rounded-[28px] bg-foreground/[0.035] p-6 sm:p-8 lg:col-span-6">
        <div className="flex flex-col gap-3">
          <label htmlFor="affiliate-people" className="text-sm font-medium">
            Se <span className="text-lg font-bold tabular-nums">{people}</span> {people === 1 ? "pessoa assinar" : "pessoas assinarem"} pelo seu link
          </label>
          <input id="affiliate-people" type="range" min={1} max={50} value={people} onChange={(event) => setPeople(Number(event.target.value))} className="h-11 w-full cursor-pointer accent-primary" />
        </div>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-live="polite">
          <div className="rounded-[22px] bg-card p-5">
            <dt className="text-xs font-medium text-muted-foreground">No plano mensal, você recebe</dt>
            <dd className="text-3xl font-bold tracking-tight tabular-nums"><Money cents={perMonth} /></dd>
            <dd className="text-xs text-muted-foreground">a cada mês pago</dd>
          </div>
          <div className="rounded-[22px] bg-card p-5">
            <dt className="text-xs font-medium text-muted-foreground">No plano anual, você recebe</dt>
            <dd className="text-3xl font-bold tracking-tight tabular-nums"><Money cents={perYear} /></dd>
            <dd className="text-xs text-muted-foreground">a cada ano pago</dd>
          </div>
        </dl>
        <p className="text-xs text-muted-foreground">Conta feita com os preços desta página. Reembolso dentro dos {holdDays} dias cancela a comissão daquele pagamento.</p>
      </Reveal>
    </section>
  );
}

export function LandingFaq() {
  const { data } = usePublicPlans();
  const free = data?.limits.FREE;
  const items: [string, string][] = [
    ["É grátis mesmo?", free ? `Sim. O plano gratuito tem até ${free.maxDisciplinesPerSemester} disciplinas por semestre, sem prazo para acabar. Calendário, faltas, calculadora e tarefas não têm limite. A central de arquivos é do Pro.` : "Sim. O plano gratuito não tem prazo para acabar."],
    ["Preciso instalar alguma coisa?", "Não. O Planejar.me abre no navegador do celular e do computador, com a mesma conta."],
    ["Como a calculadora sabe quanto eu preciso tirar?", "Você informa a média de aprovação da sua faculdade (o padrão é 7) e se a média é simples ou ponderada. A partir das notas já lançadas, o app calcula o que falta na próxima avaliação, e também na prova final."],
    ["Posso pagar o Pro com Pix?", "O pagamento é pela página da Abacate Pay, uma empresa brasileira de pagamentos. As formas aceitas aparecem lá na hora de assinar."],
    ["O que acontece com meus arquivos se eu cancelar o Pro?", "Nada é apagado. Você continua vendo, baixando e apagando o que guardou; só não envia arquivos novos nem cria pastas, atalhos ou compartilhamentos até assinar de novo."],
    ["Dá para compartilhar materiais com a turma?", "Dá, no Pro. Você gera um link com prazo para um arquivo, uma pasta ou uma disciplina inteira, e quem recebe abre sem criar conta, mesmo sem assinar. Também dá para convidar alguém pelo e-mail."],
    ["Posso sair e levar meus dados?", "Pode. Em Configurações > Segurança você baixa tudo o que cadastrou em um arquivo e, se quiser, exclui a conta."],
    ["Como recebo as comissões de afiliado?", data ? `Por Pix. Cada comissão fica disponível ${data.affiliate.holdDays} dias depois do pagamento do indicado.` : "Por Pix, depois do período de carência de cada pagamento."],
  ];

  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto grid w-full max-w-[1200px] scroll-mt-24 grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-10">
      <Reveal className="lg:col-span-4">
        <SectionTitle id="faq-title">Perguntas de quem está chegando</SectionTitle>
      </Reveal>
      <Accordion.Root className="flex flex-col lg:col-span-8">
        {items.map(([question, answer]) => (
          <Accordion.Item key={question} className="border-t border-foreground/[0.08] last:border-b">
            <Accordion.Header render={<h3 />}>
              <Accordion.Trigger className="group flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-lg font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                {question}
                <IconPlus className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[panel-open]:rotate-45 motion-reduce:transition-none" aria-hidden />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel className="h-[var(--accordion-panel-height)] overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none">
              <p className="max-w-[65ch] pb-5 leading-relaxed text-pretty text-muted-foreground">{answer}</p>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}

/** O dia termina e o céu amanhece de novo. */
export function LandingFinalCta() {
  return (
    <section aria-labelledby="cta-title" className="relative">
      <div aria-hidden="true" className="absolute inset-0 -z-[1] bg-[#10308F]/30" />
      <Reveal className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-8 px-5 py-28 text-white sm:px-8 lg:px-10 lg:py-40">
        <h2 id="cta-title" className="max-w-[16ch] text-[clamp(2.5rem,6vw,5rem)] leading-[1.03] font-bold tracking-[-0.03em] text-balance">Cadastre as disciplinas hoje.</h2>
        <p className="max-w-[48ch] text-xl leading-relaxed text-white/90">Amanhã o app já abre com as suas aulas, e a próxima prova deixa de ser surpresa.</p>
        <Button nativeButton={false} variant="secondary" render={<Link href="/auth/register" />} className="h-12 px-7 text-base font-semibold shadow-[0_0_0_6px_rgb(255_255_255/0.14),0_12px_40px_-8px_rgb(255_255_255/0.55)]">
          Criar conta grátis
        </Button>
      </Reveal>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="rounded-t-[32px] bg-card sm:rounded-t-[48px]">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-5 py-12 sm:px-8 lg:flex-row lg:items-start lg:justify-between lg:px-10">
        <div className="flex flex-col gap-3">
          <Logo size="xs" variant="compact" as="span" className="items-start" />
          <p className="max-w-[36ch] text-sm text-muted-foreground">Notas, faltas, prazos e arquivos da faculdade em um lugar só.</p>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-12 gap-y-1 text-sm sm:grid-cols-3">
          {[...NAV.slice(1), { href: "/auth/login", label: "Entrar" }, { href: "/auth/register", label: "Criar conta" }, { href: "/termos", label: "Termos de uso" }, { href: "/privacidade", label: "Privacidade" }].map((item) => (
            <Link key={item.href} href={item.href} className="flex min-h-11 items-center text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="mx-auto w-full max-w-[1200px] px-5 pb-8 text-xs text-muted-foreground sm:px-8 lg:px-10">© {new Date().getFullYear()} Planejar.me</p>
    </footer>
  );
}
