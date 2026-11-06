<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Guia do projeto Planejar.me

Este arquivo documenta a organização atual do projeto para orientar alterações futuras. Preserve o bloco automático do Next.js acima: ele pode ser atualizado pelo `next dev`.

## Visão geral

O projeto usa Next.js 16 com App Router, React 19, TypeScript e Tailwind CSS. O alias `@/*` aponta para a raiz do projeto, portanto prefira imports como `@/components/ui/button` em vez de caminhos relativos longos.

## Arquitetura de pastas

```text
app/
	layout.tsx              # layout raiz, fontes, metadata e Toaster
	page.tsx                # página inicial (/)
	globals.css             # estilos globais e tokens do tema
	auth/
		layout.tsx            # moldura compartilhada das telas de autenticação
		login/page.tsx        # rota /auth/login
		register/page.tsx     # rota /auth/register

components/
	auth/
		login/                # peças exclusivas do login e barrel de Login
		register/             # peças exclusivas do cadastro e barrel de Register
	ui/                     # componentes visuais reutilizáveis entre domínios

schemas/                  # schemas Valibot dos formulários
lib/                      # utilitários agnósticos de domínio
types/                    # tipos compartilhados
public/                   # arquivos estáticos
```

### Onde colocar cada mudança

- **Nova URL ou composição de uma tela:** crie ou altere a rota correspondente em `app/`. A página deve cuidar principalmente da composição.
- **Comportamento específico de login/cadastro:** mantenha em `components/auth/login` ou `components/auth/register`, respectivamente.
- **Controle visual reutilizável:** coloque em `components/ui` somente quando não depender de um fluxo específico.
- **Validação de entrada:** adicione ou altere o schema em `schemas/`; o formulário deve consumi-lo por `useForm`.
- **Função sem estado e reutilizável:** use `lib/`. Tipos usados por várias áreas pertencem a `types/`.
- **Imagem, fonte ou outro arquivo servido diretamente:** use `public/` e referencie-o pela URL pública.

Não coloque regras de negócio de autenticação em `components/ui` nem crie uma segunda implementação de um componente visual já existente.

## Padrão de composição

Os fluxos de autenticação usam um objeto exportado pelo `index.ts` para dar uma API de composição à página:

```tsx
<Login.Root>
  <Login.Header />
  <Login.Form />
  <Login.Divisor />
  <Login.oAuth />
  <Login.Footer />
</Login.Root>
```

Ao adicionar uma peça a um fluxo, crie o componente na pasta do fluxo, exporte-o pelo `index.ts` e componha-o na página da rota. Mantenha `Login` e `Register` independentes quando o comportamento ou o texto forem diferentes; extraia para `components/ui` apenas o que for realmente compartilhado.

## Convenções de implementação

- Use TypeScript estrito e mantenha os componentes tipados.
- Componentes que usam hooks, estado, eventos do navegador ou bibliotecas client-side precisam de `"use client"` no limite apropriado. Evite transformar layouts e páginas em client components sem necessidade.
- Use os componentes existentes de `components/ui` antes de criar markup visual novo.
- Use `@tabler/icons-react` para ícones, seguindo o padrão já usado nos botões.
- Mantenha textos voltados ao usuário em português do Brasil e preserve `lang="pt-BR"`.
- Mantenha validação e mensagens de erro acessíveis: associe labels aos inputs e preserve `aria-invalid` quando houver erro.
- Evite renomear exports públicos de `components/auth/*` sem atualizar as páginas consumidoras.
- Não misture refatorações de estilo ou dependências com uma mudança de comportamento não relacionada.

## Fluxo de trabalho

Antes de editar, localize a rota e o componente dono do comportamento. Depois valide a alteração com:

```bash
npm run lint
npm run build
```

Para desenvolvimento, use `npm run dev` e abra `http://localhost:3000`. O script correto é `npm run dev`, não `npm ru dev`.

## Implementação a partir do Figma

Quando houver prints, screenshots ou referências do Figma, implemente **uma tela por vez**, na ordem solicitada. Não tente construir várias telas simultaneamente.

Para cada tela:

1. Identifique a rota, o layout compartilhado e os componentes que pertencem àquela tela.
2. Compare o print com o código existente antes de editar, observando hierarquia, espaçamentos, tipografia, cores, bordas, ícones, imagens e estados dos componentes.
3. Implemente a tela completa, incluindo seus estados visíveis, interações e comportamento responsivo quando isso estiver indicado no Figma.
4. Reutilize componentes existentes quando forem equivalentes; crie componentes específicos dentro do domínio da tela quando não forem.
5. Execute lint/build e faça uma conferência visual da tela implementada em tamanhos desktop e mobile antes de começar a próxima.

Ao comparar com o Figma, priorize nesta ordem: estrutura e alinhamento, dimensões e espaçamentos, tipografia, cores e detalhes visuais. Não use uma aproximação genérica quando o print fornecer uma referência clara. Se faltar uma informação no Figma, preserve os padrões já usados no projeto e registre a decisão no código ou na conversa.
