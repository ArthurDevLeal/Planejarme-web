import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadProxyModule() {
  const filePath = path.join(__dirname, "../proxy.ts");
  const source = ts.transpileModule(fs.readFileSync(filePath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;

  const testModule = { exports: {} };

  const mockNextResponse = {
    redirect: (url) => ({
      status: 307,
      headers: { location: url.toString() },
      url: url.toString(),
    }),
    next: () => { const set = []; return { status: 200, headers: {}, ok: true, set, cookies: { set: (...args) => set.push(args) } }; },
  };

  vm.runInNewContext(
    source,
    {
      module: testModule,
      exports: testModule.exports,
      require: (dep) => {
        if (dep === "next/server") {
          return { NextResponse: mockNextResponse };
        }
        throw new Error(`Unexpected dependency: ${dep}`);
      },
      URL,
    },
    { filename: filePath },
  );

  return testModule.exports;
}

function loadAccountConfigModule() {
  const filePath = path.join(__dirname, "../lib/auth/account-config.ts");
  const source = ts.transpileModule(fs.readFileSync(filePath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;

  const testModule = { exports: {} };

  vm.runInNewContext(
    source,
    {
      module: testModule,
      exports: testModule.exports,
      require: () => ({ get: () => undefined, set: () => {} }),
      process: { env: { NODE_ENV: "test" } },
    },
    { filename: filePath },
  );

  return testModule.exports;
}

function createMockRequest(pathname, token, isConfigured = false) {
  const url = `https://planejarme.app${pathname}`;
  return {
    url,
    nextUrl: new URL(url),
    cookies: {
      get: (name) => {
        if (name === "auth_token" && token) return { value: token };
        if (name === "account_configured" && isConfigured) return { value: "true" };
        return undefined;
      },
    },
  };
}

test("RN01: Usuário não autenticado em rotas públicas (/auth/login, /auth/register, /steps/1)", () => {
  const { proxy } = loadProxyModule();

  const resLogin = proxy(createMockRequest("/auth/login"));
  assert.equal(resLogin.status, 200);

  const resRegister = proxy(createMockRequest("/auth/register"));
  assert.equal(resRegister.status, 200);

  const resSteps = proxy(createMockRequest("/steps/1"));
  assert.equal(resSteps.status, 200);
});

test("RN02: Usuário não autenticado em rota protegida é redirecionado para /auth/login", () => {
  const { proxy } = loadProxyModule();

  // "/" é a landing para visitante: não redireciona mais.
  assert.equal(proxy(createMockRequest("/")).status, 200);

  // O destino volta com os parâmetros: é o que leva "Assinar o Pro" da landing até Plano e cobrança.
  const resPlan = proxy(createMockRequest("/dashboard/configuracoes?secao=plano&assinar=monthly"));
  assert.equal(new URL(resPlan.url).searchParams.get("redirect"), "/dashboard/configuracoes?secao=plano&assinar=monthly");

  const resDashboard = proxy(createMockRequest("/dashboard/visao-hoje"));
  assert.equal(resDashboard.status, 307);
  assert.ok(resDashboard.url.includes("/auth/login?redirect="));
});

test("RN03: Usuário já autenticado: redireciona para /steps/1 se conta NÃO configurada ou para /dashboard/visao-hoje se configurada", () => {
  const { proxy } = loadProxyModule();
  const token = "mock-valid-jwt-token";

  const resLoginUnconfigured = proxy(createMockRequest("/auth/login", token, false));
  assert.equal(resLoginUnconfigured.status, 307);
  assert.equal(resLoginUnconfigured.url, "https://planejarme.app/steps/1");

  const resRegisterUnconfigured = proxy(createMockRequest("/auth/register", token, false));
  assert.equal(resRegisterUnconfigured.status, 307);
  assert.equal(resRegisterUnconfigured.url, "https://planejarme.app/steps/1");

  const resLoginConfigured = proxy(createMockRequest("/auth/login", token, true));
  assert.equal(resLoginConfigured.status, 307);
  assert.equal(resLoginConfigured.url, "https://planejarme.app/dashboard/visao-hoje");

  const resRegisterConfigured = proxy(createMockRequest("/auth/register", token, true));
  assert.equal(resRegisterConfigured.status, 307);
  assert.equal(resRegisterConfigured.url, "https://planejarme.app/dashboard/visao-hoje");
});

test("RN04: isAccountConfigured detecta corretamente contas configuradas e não configuradas", () => {
  const { isAccountConfigured } = loadAccountConfigModule();

  assert.equal(isAccountConfigured(undefined), false);
  assert.equal(isAccountConfigured({ course: null, institution: null, disciplinesCount: 0 }), false);
  assert.equal(isAccountConfigured({ course: "   ", institution: "", disciplinesCount: 0 }), false);

  assert.equal(isAccountConfigured({ course: "Engenharia de Software" }), true);
  assert.equal(isAccountConfigured({ institution: "USP" }), true);

  assert.equal(isAccountConfigured({ disciplinesCount: 3 }), true);

  assert.equal(isAccountConfigured(undefined, "true"), true);
});

test("RN05: Componentes de Auth e Steps redirecionam para as rotas corretas", () => {
  const registerContent = fs.readFileSync(path.join(__dirname, "../components/auth/register/form.tsx"), "utf8");
  assert.ok(registerContent.includes('router.push(takeReturnTo() ?? "/planos")'), "Register mostra a escolha de plano, salvo quem volta para um link (ex.: link da turma)");
  const planChoice = fs.readFileSync(path.join(__dirname, "../components/onboarding/plan-choice.tsx"), "utf8");
  assert.ok(planChoice.includes('const NEXT = "/steps/1"'), "Quem segue no gratuito vai para /steps/1");
  assert.ok(registerContent.includes("useSignIn"), "Register deve invocar auto sign-in");

  const loginContent = fs.readFileSync(path.join(__dirname, "../components/auth/login/form.tsx"), "utf8");
  assert.ok(loginContent.includes('isAccountConfigured'), "Login deve checar se a conta está configurada");
  assert.ok(loginContent.includes('router.push("/steps/1")'), "Login deve enviar contas não configuradas para /steps/1");

  const finishContent = fs.readFileSync(path.join(__dirname, "../components/steps/use-finish-wizard.ts"), "utf8");
  assert.ok(finishContent.includes('markAccountConfigured'), "Concluir o wizard deve marcar a conta como configurada");

  const guard = fs.readFileSync(path.join(__dirname, "../components/dashboard/session-guard.tsx"), "utf8");
  assert.ok(guard.includes('router.replace("/steps/1")'), "O painel deve redirecionar conta não configurada para /steps/1");
  assert.ok(guard.includes('router.replace("/auth/session-expired")'), "O painel deve tratar sessão expirada");
});

test("RN06: Concluir o wizard salva curso, disciplinas e atalhos na API", () => {
  const finish = fs.readFileSync(path.join(__dirname, "../components/steps/use-finish-wizard.ts"), "utf8");
  assert.ok(finish.includes("usersApi.update"), "Deve salvar curso e média");
  assert.ok(finish.includes("disciplinesApi.create"), "Deve salvar as disciplinas");
  assert.ok(finish.includes("materialsApi.create"), "Deve salvar os atalhos");

  const step1 = fs.readFileSync(path.join(__dirname, "../components/steps/forms/1/form.tsx"), "utf8");
  assert.ok(step1.includes('router.push("/steps/2")'), "Step 1 deve avançar para /steps/2");
});


test("afiliados: ?ref=CODIGO vira cookie de 30 dias; código fora do formato é ignorado", () => {
  const { proxy } = loadProxyModule();
  const tagged = proxy(createMockRequest("/auth/register?ref=abcd2345"));
  assert.equal(tagged.set.length, 1);
  const [name, value, options] = tagged.set[0];
  assert.deepEqual([name, value, options.maxAge, options.path], ["ref", "ABCD2345", 30 * 24 * 60 * 60, "/"]);

  assert.equal(proxy(createMockRequest("/auth/register")).set.length, 0);
  assert.equal(proxy(createMockRequest("/auth/register?ref=<script>")).set.length, 0);
  assert.equal(proxy(createMockRequest("/auth/register?ref=curto")).set.length, 0);
});
