<!-- Compatibilidade com o link "voltar ao topo" -->
<a id="readme-top"></a>

<!-- SHIELDS -->
[![Demo][demo-shield]][demo-url]
[![Next.js 16][next-badge]][next-url]
[![React 19][react-badge]][react-url]
[![TypeScript][ts-badge]][ts-url]
[![Tailwind CSS 4][tailwind-badge]][tailwind-url]
[![API: Express + Prisma][api-badge]][api-url]
[![CI][ci-shield]][ci-url]
<br />
<br />

<!-- TÍTULO -->
<div align="center">
  <h1 align="center">Planejar.me <sub>· web</sub></h1>

  <p align="center">
    Notas, faltas e prazos da faculdade em um lugar só.
    <br />
    O semestre inteiro do estudante num painel que abre mostrando <strong>o que vence hoje</strong> e <strong>quanto falta para passar</strong>.
    <br />
    <br />
    <a href="https://planejarme-web.vercel.app"><strong>Abrir o app »</strong></a>
    <br />
    <br />
    <a href="https://github.com/ArthurDevLeal/Planejarme-api">API</a>
    &middot;
    <a href="https://github.com/ArthurDevLeal/Planejarme-web/issues/new?labels=bug">Reportar bug</a>
    &middot;
    <a href="https://github.com/ArthurDevLeal/Planejarme-web/issues/new?labels=enhancement">Sugerir recurso</a>
  </p>
</div>

<img src="docs/screenshots/hero.png" alt="Planejar.me: visão geral do semestre no desktop e no celular" width="100%">

> 📸 As capturas foram tiradas do app rodando localmente (build de desenvolvimento), em viewport de desktop e de iPhone, com a **conta demo** (`demo@planejarme.com`): Ana, um semestre com 5 disciplinas, notas, faltas, tarefas, arquivos, flashcards e simulados de exemplo.

---

<!-- ÍNDICE -->
<details>
  <summary>Índice</summary>
  <ol>
    <li><a href="#sobre">Sobre o projeto</a>
      <ul>
        <li><a href="#telas">Telas</a></li>
      </ul>
    </li>
    <li><a href="#funcionalidades">Funcionalidades</a></li>
    <li><a href="#planos">Planos e cobrança</a></li>
    <li><a href="#stack">Feito com</a></li>
    <li><a href="#comecando">Começando</a>
      <ul>
        <li><a href="#prerequisitos">Pré-requisitos</a></li>
        <li><a href="#instalacao">Instalação</a></li>
        <li><a href="#rodando">Rodando e testando</a></li>
        <li><a href="#docker">Docker</a></li>
      </ul>
    </li>
    <li><a href="#arquitetura">Arquitetura</a>
      <ul>
        <li><a href="#estrutura">Estrutura de pastas</a></li>
        <li><a href="#fluxo">Fluxo de dados</a></li>
      </ul>
    </li>
    <li><a href="#qualidade">Qualidade e testes</a></li>
    <li><a href="#docs">Documentação</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contribuindo">Contribuindo</a></li>
    <li><a href="#licenca">Licença</a></li>
    <li><a href="#contato">Contato</a></li>
    <li><a href="#agradecimentos">Agradecimentos</a></li>
  </ol>
</details>

---

<!-- SOBRE -->
<a id="sobre"></a>
## Sobre o projeto

Os professores mandam conteúdo por WhatsApp, postam aviso no sistema da faculdade, sobem arquivo no Drive e passam tarefa no Classroom. O resultado é sempre o mesmo: prazo perdido, arquivo perdido e aquela dúvida de quanto precisa tirar na final.

O **Planejar.me** junta tudo isso num painel só: **disciplinas, horários, faltas, avaliações, notas, tarefas, arquivos e links externos**, com um cálculo honesto de média e um "o que fazer hoje" que abre junto com o site. A ideia é reduzir o tempo gasto organizando o semestre a quase zero.

O que norteia o produto:

* **Simplicidade extrema.** Se for difícil no primeiro acesso, o aluno abandona.
* **Onboarding em menos de 3 minutos.** Semestre, disciplinas e horários configurados em três passos.
* **Foco na urgência.** A tela inicial responde "o que vence hoje e nesta semana?".
* **Centralização prática.** Não só guardar PDF: conectar onde os professores realmente mandam o conteúdo.
* **Privacidade e autonomia.** As pessoas podem exportar e apagar os próprios dados.

Este repositório é o **front-end** (Next.js). A API REST — Express 5, Prisma 7 e PostgreSQL — vive em [ArthurDevLeal/Planejarme-api](https://github.com/ArthurDevLeal/Planejarme-api): o web é só um dos clientes; bot de WhatsApp, app mobile e integrações usam os mesmos endpoints.

<img src="docs/screenshots/landing.jpg" alt="Landing pública do Planejar.me" width="100%">

<sub>Landing pública: hero, recursos, preços, FAQ, afiliados e uma calculadora de média antes mesmo do cadastro.</sub>

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

<!-- TELAS -->
<a id="telas"></a>
### Telas

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/visao-hoje.jpg" width="100%" alt="Visão hoje"><br><sub><b>Visão hoje</b> · aulas, tarefas e resumo das disciplinas</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/disciplinas.jpg" width="100%" alt="Disciplinas"><br><sub><b>Disciplinas</b> · média, faltas e próximo evento</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/disciplina.jpg" width="100%" alt="Detalhe da disciplina"><br><sub><b>Disciplina</b> · quanto falta para passar e evolução</sub></td>
  </tr>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/tarefas.jpg" width="100%" alt="Minhas pendências"><br><sub><b>Pendências</b> · atrasadas, a fazer e em andamento</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/calendario.jpg" width="100%" alt="Calendário unificado"><br><sub><b>Calendário</b> · aulas, provas e entregas na mesma grade</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/faltas.jpg" width="100%" alt="Registro de faltas"><br><sub><b>Faltas</b> · limite por disciplina e risco de reprovação</sub></td>
  </tr>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/calculadora.jpg" width="100%" alt="Calculadora de média"><br><sub><b>Calculadora</b> · média, nota na final e simulação</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/estatisticas.jpg" width="100%" alt="Estatísticas"><br><sub><b>Estatísticas</b> · CR, frequência e entregas no prazo</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/arquivos.jpg" width="100%" alt="Central de arquivos"><br><sub><b>Arquivos</b> · materiais, pastas e compartilhamento</sub></td>
  </tr>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/flashcards.jpg" width="100%" alt="Flashcards"><br><sub><b>Flashcards</b> · baralhos gerados com revisão espaçada</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/simulados.jpg" width="100%" alt="Simulados"><br><sub><b>Simulados</b> · questões de IA a partir dos materiais</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/wrapped.jpg" width="100%" alt="Wrapped do semestre"><br><sub><b>Wrapped</b> · o semestre em stories e PNG para o story</sub></td>
  </tr>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/planos.jpg" width="100%" alt="Planos"><br><sub><b>Planos</b> · Gratuito x Pro, trial e Abacate Pay</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/login.jpg" width="100%" alt="Login"><br><sub><b>Entrar</b> · Google, GitHub e e-mail/senha</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/cadastro.jpg" width="100%" alt="Cadastro"><br><sub><b>Criar conta</b> · trial de 7 dias do Pro sem cartão</sub></td>
  </tr>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/mobile-hoje.png" width="52%" alt="Visão hoje no celular"><br><sub><b>Mobile</b> · Visão hoje</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/mobile-tarefas.png" width="52%" alt="Pendências no celular"><br><sub><b>Mobile</b> · Pendências</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/mobile-calendario.png" width="52%" alt="Calendário no celular"><br><sub><b>Mobile</b> · Calendário</sub></td>
  </tr>
</table>

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- FUNCIONALIDADES -->
<a id="funcionalidades"></a>
## Funcionalidades

### 🚪 Conta e onboarding
- Cadastro com nome, telefone, e-mail e senha; login com **Google**, **GitHub** ou e-mail/senha (JWT da API em cookie `auth_token`, `sameSite: strict`, 7 dias).
- **Recuperação de senha** por e-mail (Resend), com link de uso único de 30 minutos e resposta igual exista ou não a conta.
- **Onboarding em 3 passos**: configuração inicial (curso/instituição/semestre), cadastro de disciplinas com dias e horários, e atalhos iniciais opcionais.
- **Trial de 7 dias do Pro** no cadastro, sem cartão; volta sozinho ao gratuito no fim.
- LGPD na prática: banner de cookies (analytics só depois do consentimento), **baixar meus dados** em JSON e **excluir a conta** de verdade (com senha e limpeza dos arquivos).

### 🏠 Visão hoje
- Saudação com o primeiro nome e o que está pegando ("Você tem 2 tarefas atrasadas").
- **Aulas de hoje** com a semana em chips, próxima aula e link para o calendário.
- **Resumo das disciplinas** com média atual, faltas e alerta de atenção; clique leva ao detalhe.
- Tarefas atrasadas, de hoje e da semana, com "Novo registro" para criar tarefa, nota, disciplina, material, falta, evento ou atalho sem sair da tela.

### 📚 Disciplinas e notas
- Cards por disciplina com professores, sala, horários, média e faltas; busca e criação em uma tela.
- Página da disciplina com **"Pode faltar mais X aulas"**, **"Precisa na próxima avaliação"** e **"Próxima avaliação"**, além do gráfico de evolução das notas.
- Status derivados: aprovado, atenção, risco — com aviso de **risco de reprovação** gerado no cron diário.
- **Peso das avaliações** limitado e validado; média simples (aritmética) ou ponderada, com preferência de arredondamento (cima, baixo, normal).
- **Plano de revisão** (Pro): sessões de revisão distribuídas até a data de cada prova.

### 🧮 Calculadora de média
- Simulação **simples** ou **ponderada**, com o histórico de avaliações editável na própria tabela.
- Mostra a **média atual**, a **nota que falta na final**, a **simulação da prova final** com a nota mínima para passar e o total de pesos cadastrados (avisa quando não fecham 100%).
- Versão pública na landing ("Calcular minha média") para quem ainda não tem conta.

### 📅 Faltas
- Resumo de disciplinas em dia, em atenção e em risco.
- Por disciplina: faltas acumuladas, limite em % da carga horária, barra de progresso e **registrar falta / desfazer** em um toque.
- Cálculo no servidor (mesma regra para bot e app), com limite configurável em Configurações.

### ✅ Tarefas e prazos
- Colunas **Atrasadas · Hoje · Esta semana · Depois**, com prioridade, disciplina e status.
- Concluir em um clique, editar, anexar **link ou arquivo** (até 10 MB) e ver os anexos da tarefa.
- Prazos aparecem também no calendário e alimentam as notificações de vencimento.

### 🗓️ Calendário unificado
- Visualizações **Semana**, **Mês** e **Lista**, com busca e filtro por disciplina.
- Aulas recorrentes, provas, tarefas e eventos na mesma grade; painel lateral com "Hoje" e "Próximas entregas".
- **Feed iCal público** de provas e tarefas (`/public/calendar/:token.ics`) para assinar no Google Calendar/Outlook.

### 🗂️ Central de arquivos
- **Meus arquivos** com visão geral, materiais por disciplina, pastas, atalhos (links que se abre sempre), caixa de entrada e compartilhados.
- Upload com **envio direto do navegador para o Supabase Storage** por URL assinada, miniaturas de imagem, prévia de PDF e contagem de armazenamento.
- Limites por plano (arquivos são só do Pro; 50 MB por arquivo, 5 GB no total).
- **Lixeira** com restauração e exclusão definitiva; o cron diário purga o que passou de 30 dias.

### 🤝 Compartilhamento
- Links e **convites** de arquivos por disciplina, com expiração.
- **Link da turma**: o representante gera um template de disciplina + horários que os colegas importam em um clique.
- Páginas públicas (`/compartilhado/:token` e `/turma/:token`) que não exigem conta.

### 📊 Estatísticas
- **CR do semestre**, frequência global, entregas no prazo e "matérias seguras", com a metodologia explicada embaixo de cada número.
- Gráfico de **evolução das notas no semestre** (uma linha por disciplina) e exportação de relatório.

### 🧠 Simulados com IA e flashcards
- **Simulados** gerados a partir dos materiais (PDF, DOC, DOCX, TXT) via **OpenRouter**, com correção, explicação por questão e refazer.
- Limites por plano (2/mês no gratuito, 15/mês no Pro) e cópia de retry que não conta de novo.
- **Flashcards** com baralhos gerados dos materiais, estudo com **flip 3D**, notas coloridas e **revisão espaçada** com prévia do próximo intervalo.

### 🎉 Wrapped do semestre
- Retrospectiva em telas de story: presença, faltas por dia da semana, tarefas concluídas, disciplinas e "maior virada".
- Botão **Salvar para o story** gera um PNG 1080×1920, no mesmo espírito dos resumos de fim de ano.

### 💳 Planos, cobrança e afiliados
- **Gratuito** para organizar o semestre; **Pro** libera arquivos, disciplinas ilimitadas e mais IA (tabela abaixo).
- Checkout de assinatura pela **Abacate Pay** (cartão; Pix Automático quando a loja habilitar), cobrança recorrente, trial sem cartão e rebaixamento automático no fim do período.
- **Programa de afiliados**: link com `?ref=CODIGO`, cookie de 30 dias, comissão de 30% por pagamento (com carência de 30 dias) e painel de admin para bloquear afiliados e marcar comissões como pagas.

### 🔍 Qualidade, monitoramento e SEO
- **Sentry** para erros no client/server e **PostHog** para produto — analytics só carrega depois do consentimento de cookies.
- Metadados por página, **Open Graph** gerado dinamicamente, `sitemap.xml` e `robots.txt`.
- Rotas protegidas por cookie no `proxy.ts` (com `redirect` de volta para onde a pessoa queria ir) e referência de afiliado preservada em qualquer página.

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- PLANOS -->
<a id="planos"></a>
## Planos e cobrança

| | **Gratuito** | **Pro** |
|---|---|---|
| Preço | R$ 0 para sempre | **R$ 119/ano** (≈ R$ 9,92/mês) ou R$ 14,90/mês |
| Disciplinas por semestre | 5 | ilimitadas |
| Simulados com IA | 2/mês | 15/mês |
| Baralhos de flashcards | 1/mês | 20/mês |
| Armazenamento de arquivos | — | 5 GB, 50 MB por arquivo |
| Plano de revisão até a prova | — | ✓ |
| Trial | — | **7 dias** sem cartão no cadastro |

Os limites ficam numa fonte única (`src/config/plans.ts` e `src/config/billing.ts` na API) e a assinatura é cobrada pela Abacate Pay; o web só exibe o que a API diz que o plano permite.

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- STACK -->
<a id="stack"></a>
## Feito com

[![Next.js][next-badge]][next-url]
[![React][react-badge]][react-url]
[![TypeScript][ts-badge]][ts-url]
[![Tailwind CSS][tailwind-badge]][tailwind-url]
[![SWR][swr-badge]][swr-url]
[![Valibot][valibot-badge]][valibot-url]
[![Base UI][baseui-badge]][baseui-url]
[![Motion][motion-badge]][motion-url]
[![Sentry][sentry-badge]][sentry-url]
[![PostHog][posthog-badge]][posthog-url]

| Camada | Escolha | Por quê |
|---|---|---|
| Framework | **Next.js 16 (App Router)** | rotas por pasta, SSR para landing/metadados, proxy de autenticação |
| UI | **React 19 + TypeScript 5** | componentes de composição, tipagem de ponta a ponta |
| Estilo | **Tailwind CSS 4** + shadcn + Base UI | tokens em CSS, componentes acessíveis sem reinventar controle |
| Dados | **SWR 2.5** + **Valibot 1.4** | cache por recurso e validação de payload/resposta antes de chegar na tela |
| Formulários | **@formisch/react** | formulários com schema e erros por campo |
| Editor | **Tiptap 3** | anotações/descrições com formatação |
| Gráficos | **Recharts 3** | evolução de notas, estatísticas e calendário |
| Datas | **date-fns 4** + `react-day-picker` | calendário e intervalos sem fuso errado |
| Arquivos | **react-pdf**, **mammoth**, **read-excel-file** | prévia e extração de texto de PDF/DOCX/XLSX |
| Animações | **Motion 13** + **Lenis** | transições e scroll suave da landing |
| Erros/Analytics | **Sentry 11** + **PostHog** | monitoramento e funil, com consentimento |
| Testes | **node:test** (`npm run test:api`) | contratos, hooks e regras puras sem framework extra |
| Deploy | **Vercel** / Docker | imagem `standalone` pronta para rodar em qualquer lugar |

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- COMEÇANDO -->
<a id="comecando"></a>
## Começando

O web não funciona sozinho: ele consome a API do Planejar.me. Suba a API primeiro (o README dela tem o passo a passo com Docker e com Postgres local) e uma conta demo já vem pronta pelo seed.

<a id="prerequisitos"></a>
### Pré-requisitos

* [Node.js](https://nodejs.org/) **24** (é a versão da CI e do Dockerfile; 20+ deve funcionar) e npm
* A **API** rodando em `http://localhost:3001` — veja o [README da API](https://github.com/ArthurDevLeal/Planejarme-api#readme)
* (Opcional) chaves de Sentry/PostHog, que só ligam o monitoramento
* (Opcional) Docker, para a imagem de produção

<a id="instalacao"></a>
### Instalação

1. Clone o repositório
   ```sh
   git clone https://github.com/ArthurDevLeal/Planejarme-web.git
   cd Planejarme-web
   ```

2. Instale as dependências
   ```sh
   npm install
   ```

3. Crie o `.env` a partir do exemplo
   ```sh
   cp .env.example .env
   ```
   ```dotenv
   NEXT_PUBLIC_API_URL=http://localhost:3001
   # opcionais: URL pública do site, Sentry e PostHog
   NEXT_PUBLIC_SITE_URL=
   NEXT_PUBLIC_SENTRY_DSN=
   SENTRY_AUTH_TOKEN=
   NEXT_PUBLIC_POSTHOG_KEY=
   NEXT_PUBLIC_POSTHOG_HOST=
   ```
   > Tudo que começa com `NEXT_PUBLIC_` vai para o navegador. Nunca coloque `JWT_SECRET` ou chave privilegiada do Supabase aqui.

4. Suba a API, rode o seed dela e entre com a conta demo `demo@planejarme.com` / `password123`.

<a id="rodando"></a>
### Rodando e testando

```sh
npm run dev        # desenvolvimento em http://localhost:3000
npm run build      # build de produção (standalone)
npm start          # serve o build
npm run lint       # ESLint (precisa terminar sem erros)
npm run test:api   # testes de contratos/hooks/regras (node --test)
npx tsc --noEmit   # typecheck
```

A CI roda exatamente essa sequência: lint → typecheck → testes → build (com `NEXT_PUBLIC_API_URL` de mentira, porque os testes não chamam a API de verdade).

<a id="docker"></a>
### Docker

O `dockerfile` usa build multi-stage e sobe o servidor `standalone` como usuário `node` na porta 3000. Como o Next congela as variáveis `NEXT_PUBLIC_*` **no build**, o endereço da API precisa existir na hora de construir a imagem. O `.dockerignore` exclui `.env` (para não vazar segredo), mas deixa passar `.env.production` de propósito — então coloque ali a configuração pública do build:

```sh
# .env.production (não é secreto, pode ir no contexto do build)
echo "NEXT_PUBLIC_API_URL=https://sua-api.example.com" > .env.production

docker build -t planejarme-web .
docker run -p 3000:3000 planejarme-web
```

Se preferir passar por argumento, declare `ARG NEXT_PUBLIC_API_URL` + `ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL` no estágio de build do `dockerfile` e use `docker build --build-arg NEXT_PUBLIC_API_URL=...`.

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- ARQUITETURA -->
<a id="arquitetura"></a>
## Arquitetura

O web é uma aplicação Next.js App Router com três áreas: **landing pública**, **fluxo de conta/onboarding** e **dashboard**. Ele não tem banco nem regra de negócio: toda a verdade vem da API, e a validação do que chega é feita com Valibot antes de renderizar.

```
Navegador
 └─ Next.js (App Router)
     ├─ proxy.ts ── cookie auth_token / ?ref / account_configured
     ├─ app/           rotas e layouts (landing, auth, steps, dashboard)
     ├─ components/    UI por domínio (auth, landing, steps, dashboard, ui)
     ├─ hooks/         SWR: leitura e mutação por recurso + invalidação de cache
     ├─ api/           apiClient + catálogo de rotas + envelopes {success,data,message}
     ├─ schemas/       Valibot (entrada de formulário e resposta da API)
     └─ lib/           token/cookie, datas, classes, erros, referência de afiliado

API (Express 5 + Prisma 7 + PostgreSQL + Supabase Storage + OpenRouter)
```

<a id="estrutura"></a>
### Estrutura de pastas

```
app/
  page.tsx                 # landing pública (ou redireciona quem já tem sessão)
  layout.tsx               # fontes, metadata, toaster
  auth/                    # login, cadastro, esqueci/redefinir senha, oauth, sessão expirada
  steps/1 · 2 · 3          # onboarding (configuração, disciplinas, atalhos)
  dashboard/               # visão-hoje, disciplinas, tarefas, arquivos, faltas,
                           # calculadora-media, estatisticas, flashcards, simulados,
                           # wrapped, configuracoes, lixeira, afiliados, admin
  planos/ termos/ privacidade/
  compartilhado/[token]/   # arquivo compartilhado público
  turma/[token]/           # importação de template de disciplina
  api/wrapped/...          # geração da imagem do wrapped
components/
  landing/ auth/ steps/ ui/
  dashboard/<área>/        # um barrel index.ts por área
hooks/                     # use-disciplinas, use-tarefas, use-arquivos…
api/                       # client.ts, routes.ts, invalidate.ts
schemas/                   # Valibot por recurso
lib/                       # auth (token), datas, erros de API, referência
docs/                      # código, integrações e screenshots
tests/                     # node:test (contratos, hooks e regras)
proxy.ts                   # proteção de rotas + cookie de afiliado
instrumentation*.ts        # Sentry (client/server)
```

<a id="fluxo"></a>
### Fluxo de dados

1. **Leitura:** o componente client chama um hook → SWR dispara o fetcher → `apiClient` monta a URL (`NEXT_PUBLIC_API_URL`), adiciona o `Bearer` e interpreta o envelope `{ success, data, message }` → o hook valida a resposta com Valibot → a tela renderiza.
2. **Escrita:** hook de mutação valida os argumentos, chama a API e **invalida** as entradas SWR do recurso afetado (`api/invalidate.ts`), então a tela atualiza sozinha.
3. **Sessão:** o login grava o JWT em cookie `auth_token`; o `proxy.ts` protege tudo que é privado, manda quem já tem conta embora das telas de login/cadastro e preserva `?redirect=` e `?ref=`.
4. **Erros:** a API devolve um `ErrorCode`; `lib/api-errors.ts` traduz para uma mensagem em PT-BR (inclusive "faça upgrade" quando o plano não permite).
5. **Segurança:** regras de dono e de plano são conferidas **na API**; o web não é fronteira de segurança.

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- QUALIDADE -->
<a id="qualidade"></a>
## Qualidade e testes

* **17 suítes e ~150 casos** com `node:test` em `tests/`: contratos da API, hooks, cálculo de média, aprovação, faltas, pendências, calendário, arquivos, wrapped, onboarding e autenticação.
* `npm run lint` (ESLint 9) e `npx tsc --noEmit` precisam terminar limpos — é o portão da CI, junto com testes e `next build`.
* **CI no GitHub Actions** em push para `main`/`develop` e em todo pull request.
* Monitoramento com Sentry (client e server) e PostHog só com consentimento; erros de API viram mensagem amigável em PT-BR.
* Layout responsivo: as capturas incluem desktop e celular; tabelas largas rolam dentro do card em vez de quebrar a página.

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- DOCS -->
<a id="docs"></a>
## Documentação

| Documento | O que tem |
|---|---|
| [`AGENTS.md`](AGENTS.md) | convenções de pastas, composição de componentes e o que não fazer |
| [`CLAUDE.md`](CLAUDE.md) | guia de trabalho para agentes no repositório |
| [`DESIGN.md`](DESIGN.md) | design system: "painéis de vidro flutuando sobre um céu que segue a hora do dia" |
| [`docs/INTEGRACAO-VISAO-HOJE.md`](docs/INTEGRACAO-VISAO-HOJE.md) | contrato da tela inicial com a API |
| [`docs/INTEGRACAO-CONFIGURACOES.md`](docs/INTEGRACAO-CONFIGURACOES.md) | semestres e configurações de conta |
| [`docs/codebase/`](docs/codebase) | mapa de código e responsividade (retrato do início do projeto; o código é a fonte da verdade) |
| [README da API](https://github.com/ArthurDevLeal/Planejarme-api#readme) | endpoints, modelo de dados, segurança e como subir o backend |
| [`TODO.md`](https://github.com/ArthurDevLeal/Planejarme-web) / planejamento | dívidas conhecidas e próximas fases |

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- ROADMAP -->
<a id="roadmap"></a>
## Roadmap

**Já no ar**
- [x] Onboarding em 3 passos, login social, recuperação de senha e exclusão de conta
- [x] Visão hoje, disciplinas, calculadora de média, faltas e tarefas
- [x] Calendário unificado, feed iCal e notificações de vencimento
- [x] Central de arquivos com upload direto, pastas, atalhos e compartilhamento
- [x] Estatísticas, Wrapped do semestre e exportação de dados
- [x] Simulados com IA e flashcards com revisão espaçada
- [x] Planos Free/Pro com trial, Abacate Pay e programa de afiliados
- [x] Landing pública com calculadora, Sentry, PostHog e consentimento de cookies

**Próximos passos** (dívidas reais documentadas no `TODO.md`)
- [ ] Bot de WhatsApp para jogar link/arquivo e receber lembretes
- [ ] App mobile nativo e widget de presença rápida
- [ ] Integração automática com Google Calendar / Outlook via iCal
- [ ] Tutor com IA sobre os PDFs e banco de questões
- [ ] Payout automático de afiliados e revisão jurídica de termos/privacidade
- [ ] Miniatura de PDF no servidor, progresso de upload e refinamentos da lixeira

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- CONTRIBUINDO -->
<a id="contribuindo"></a>
## Contribuindo

É um projeto pessoal de estudante — a ideia é ser útil para quem está no mesmo semestre. Sugestões e correções são muito bem-vindas:

1. Abra uma issue descrevendo o problema ou a ideia (com print se for visual).
2. Crie uma branch: `git checkout -b feat/minha-ideia`.
3. Rode `npm run lint`, `npx tsc --noEmit`, `npm run test:api` e `npm run build` antes de abrir o PR.
4. Siga as convenções do [`AGENTS.md`](AGENTS.md): composição em `app/`, lógica de dados em `hooks/`, validação em `schemas/`, componente reutilizável em `components/ui/`, texto em PT-BR.

Se a mudança for de contrato (endpoint, campo novo, erro novo), ela precisa da mudança correspondente no repositório da API — os testes de contrato do web existem justamente para avisar quando os dois lados divergem.

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- LICENÇA -->
<a id="licenca"></a>
## Licença

Projeto pessoal, **todos os direitos reservados**. Não há licença de código aberto neste repositório; o código e a identidade visual são do autor. Dependências de terceiros seguem as licenças delas.

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- CONTATO -->
<a id="contato"></a>
## Contato

**Arthur Dev Leal** — [@ArthurDevLeal](https://github.com/ArthurDevLeal)

Repositórios: [Planejarme-web](https://github.com/ArthurDevLeal/Planejarme-web) · [Planejarme-api](https://github.com/ArthurDevLeal/Planejarme-api)

App: [planejarme-web.vercel.app](https://planejarme-web.vercel.app)

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- AGRADECIMENTOS -->
<a id="agradecimentos"></a>
## Agradecimentos

* [Next.js](https://nextjs.org/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/) e [shadcn/ui](https://ui.shadcn.com/) pelas fundações da interface
* [SWR](https://swr.vercel.app/), [Valibot](https://valibot.dev/), [Base UI](https://base-ui.com/) e [Formisch](https://formisch.dev/) pelos dados e formulários
* [Motion](https://motion.dev/), [Lenis](https://lenis.dev/) e [Paper Shaders](https://paper.design/) pelo movimento e pelo céu da landing
* [Recharts](https://recharts.org/), [Tiptap](https://tiptap.dev/), [react-pdf](https://github.com/wojtekmaj/react-pdf) e [Mammoth](https://github.com/mwilliamson/mammoth.js) pelos gráficos e arquivos
* [Sentry](https://sentry.io/) e [PostHog](https://posthog.com/) pela observabilidade
* [Abacate Pay](https://abacatepay.com/) e [Supabase](https://supabase.com/) pela cobrança e pelo armazenamento
* [Best-README-Template](https://github.com/othneildrew/Best-README-Template), que inspirou a estrutura deste README

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

---

<!-- LINKS -->
[repo-url]: https://github.com/ArthurDevLeal/Planejarme-web
[api-url]: https://github.com/ArthurDevLeal/Planejarme-api
[demo-shield]: https://img.shields.io/badge/demo-planejarme--web.vercel.app-2E5ED5?style=for-the-badge&logo=vercel&logoColor=white
[demo-url]: https://planejarme-web.vercel.app
[next-badge]: https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[next-url]: https://nextjs.org/
[react-badge]: https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[react-url]: https://react.dev/
[ts-badge]: https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[ts-url]: https://www.typescriptlang.org/
[tailwind-badge]: https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white
[tailwind-url]: https://tailwindcss.com/
[swr-badge]: https://img.shields.io/badge/SWR-2-000000?style=for-the-badge&logo=vercel&logoColor=white
[swr-url]: https://swr.vercel.app/
[valibot-badge]: https://img.shields.io/badge/Valibot-1-0A0A0A?style=for-the-badge&logo=valibot&logoColor=white
[valibot-url]: https://valibot.dev/
[baseui-badge]: https://img.shields.io/badge/Base_UI-1-1A1A1A?style=for-the-badge
[baseui-url]: https://base-ui.com/
[motion-badge]: https://img.shields.io/badge/Motion-13-000000?style=for-the-badge&logo=framer&logoColor=white
[motion-url]: https://motion.dev/
[sentry-badge]: https://img.shields.io/badge/Sentry-11-362D59?style=for-the-badge&logo=sentry&logoColor=white
[sentry-url]: https://sentry.io/
[posthog-badge]: https://img.shields.io/badge/PostHog-analytics-000000?style=for-the-badge&logo=posthog&logoColor=white
[posthog-url]: https://posthog.com/
[api-badge]: https://img.shields.io/badge/API-Express_5_%2B_Prisma_7-2E5ED5?style=for-the-badge&logo=prisma&logoColor=white
[ci-shield]: https://img.shields.io/github/actions/workflow/status/ArthurDevLeal/Planejarme-web/ci.yml?style=for-the-badge&label=CI
[ci-url]: https://github.com/ArthurDevLeal/Planejarme-web/actions
