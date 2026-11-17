import type { Metadata } from "next";
import Link from "next/link";
import { CookiePreferencesButton } from "@/components/analytics/cookie-preferences-button";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Política de privacidade", robots: { index: false } };

// RASCUNHO. Texto de trabalho, sem validade jurídica: revisar com advogado antes de publicar (TODO.md).
export default function PrivacidadePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[72ch] flex-col gap-6 bg-card px-5 py-10 sm:px-8 sm:py-16">
      <Link href="/" aria-label="Planejar.me, página inicial" className="w-fit"><Logo size="xs" variant="compact" /></Link>
      <p role="note" className="rounded-2xl bg-[#F08A00]/14 px-4 py-3 text-sm font-semibold text-[#9A5300]">
        Rascunho. Este texto ainda não foi revisado por um advogado e não vale como documento final.
      </p>
      <h1 className="text-4xl font-bold tracking-tight">Política de privacidade</h1>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Quais dados guardamos</h2>
        <p className="leading-relaxed text-muted-foreground">Dados de cadastro (nome, e-mail, telefone se informado), o que você registra no app (disciplinas, notas, faltas, tarefas, horários) e os arquivos que envia.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Para que usamos</h2>
        <p className="leading-relaxed text-muted-foreground">Para fazer o app funcionar para você: mostrar o seu semestre, calcular médias e faltas, enviar os avisos de prazo e o e-mail de recuperação de senha.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Com quem compartilhamos</h2>
        <p className="leading-relaxed text-muted-foreground">Com os fornecedores que hospedam o serviço e processam o pagamento: hospedagem e banco de dados, armazenamento de arquivos, envio de e-mail e a Abacate Pay para a assinatura. Não vendemos dados.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Cookies</h2>
        <p className="leading-relaxed text-muted-foreground">Usamos cookies necessários para o app funcionar: o da sua sessão (auth_token), o que indica que sua conta foi configurada (account_configured) e, se você chegou por um link de indicação, um com o código do afiliado (ref) por 30 dias. Não há cookies de publicidade.</p>
        <p className="leading-relaxed text-muted-foreground">Com a sua permissão, usamos também o PostHog para medir como o site é usado. Se você recusar, ele não é carregado e nenhum cookie de análise é gravado. Para entender falhas, usamos o Sentry, que recebe dados técnicos do erro (página, navegador, mensagem), sem dados pessoais por padrão.</p>
        <CookiePreferencesButton />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Seus direitos</h2>
        <p className="leading-relaxed text-muted-foreground">Você pode baixar seus dados e excluir sua conta em Configurações &gt; Segurança. A exclusão apaga seus registros e arquivos.</p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold tracking-tight">Contato do responsável</h2>
        <p className="leading-relaxed text-muted-foreground">[Definir o responsável pelo tratamento e o canal de contato antes de publicar.]</p>
      </section>

      <p className="text-sm text-muted-foreground"><Link href="/" className="font-semibold text-primary underline-offset-4 hover:underline">Voltar ao início</Link></p>
    </main>
  );
}
