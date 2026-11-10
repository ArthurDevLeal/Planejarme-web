import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Termos de uso", robots: { index: false } };

// RASCUNHO. Texto de trabalho, sem validade jurídica: revisar com advogado antes de publicar (TODO.md).
export default function TermosPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[72ch] flex-col gap-6 bg-card px-5 py-10 sm:px-8 sm:py-16">
      <Link href="/" aria-label="Planejar.me, página inicial" className="w-fit"><Logo size="xs" variant="compact" /></Link>
      <p role="note" className="rounded-2xl bg-[#F08A00]/14 px-4 py-3 text-sm font-semibold text-[#9A5300]">
        Rascunho. Este texto ainda não foi revisado por um advogado e não vale como documento final.
      </p>
      <h1 className="text-4xl font-bold tracking-tight">Termos de uso</h1>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">O serviço</h2>
        <p className="leading-relaxed text-muted-foreground">O Planejar.me é um organizador de semestre para estudantes: disciplinas, avaliações, faltas, tarefas, horários e arquivos. O serviço é oferecido como está e pode mudar.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Sua conta</h2>
        <p className="leading-relaxed text-muted-foreground">Você responde pelo que cadastra e por manter sua senha em segredo. Você pode exportar seus dados e excluir a conta a qualquer momento em Configurações.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Planos e pagamento</h2>
        <p className="leading-relaxed text-muted-foreground">Existe um plano gratuito e um plano Pro, cobrado por assinatura mensal ou anual no cartão, processada pelo Stripe. A assinatura renova automaticamente até ser cancelada. Ao cancelar, o acesso ao Pro vai até o fim do período já pago e nenhum arquivo é apagado.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Arquivos e compartilhamento</h2>
        <p className="leading-relaxed text-muted-foreground">Os arquivos enviados continuam sendo seus. Ao compartilhar por link ou convite, você decide quem vê. Itens apagados ficam 30 dias na lixeira antes da exclusão definitiva.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Programa de afiliados</h2>
        <p className="leading-relaxed text-muted-foreground">Quem participa recebe um percentual de cada pagamento das contas que assinarem o Pro pelo seu link. A comissão fica disponível 30 dias depois do pagamento e é cancelada se houver reembolso nesse prazo. O pagamento é feito por Pix. A participação pode ser suspensa em caso de fraude ou auto-indicação.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Contato</h2>
        <p className="leading-relaxed text-muted-foreground">[Definir o canal de contato antes de publicar.]</p>
      </section>

      <p className="text-sm text-muted-foreground"><Link href="/" className="font-semibold text-primary underline-offset-4 hover:underline">Voltar ao início</Link></p>
    </main>
  );
}
