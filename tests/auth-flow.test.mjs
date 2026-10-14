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
    next: () => ({ status: 200, headers: {}, ok: true }),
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

  const resRoot = proxy(createMockRequest("/"));
  assert.equal(resRoot.status, 307);
  assert.equal(resRoot.url, "https://planejarme.app/auth/login");

  const resDashboard = proxy(createMockRequest("/dashboard/visao-hoje"));
  assert.equal(resDashboard.status, 307);
  assert.ok(resDashboard.url.includes("/auth/login?redirect="));
});

test("RN03: Usuário já autenticado: redireciona para /steps/1 se conta NÃO configurada ou para /dashboard/visao-hoje se configurada", () => {
  const { proxy } = loadProxyModule();
  const token = "mock-valid-jwt-token";

  // Conta NÃO configurada
  const resLoginUnconfigured = proxy(createMockRequest("/auth/login", token, false));
  assert.equal(resLoginUnconfigured.status, 307);
  assert.equal(resLoginUnconfigured.url, "https://planejarme.app/steps/1");

  const resRegisterUnconfigured = proxy(createMockRequest("/auth/register", token, false));
  assert.equal(resRegisterUnconfigured.status, 307);
  assert.equal(resRegisterUnconfigured.url, "https://planejarme.app/steps/1");

  // Conta CONFIGURADA
  const resLoginConfigured = proxy(createMockRequest("/auth/login", token, true));
  assert.equal(resLoginConfigured.status, 307);
  assert.equal(resLoginConfigured.url, "https://planejarme.app/dashboard/visao-hoje");

  const resRegisterConfigured = proxy(createMockRequest("/auth/register", token, true));
  assert.equal(resRegisterConfigured.status, 307);
  assert.equal(resRegisterConfigured.url, "https://planejarme.app/dashboard/visao-hoje");
});

test("RN04: isAccountConfigured detecta corretamente contas configuradas e não configuradas", () => {
  const { isAccountConfigured } = loadAccountConfigModule();

  // Conta vazia/recém-criada
  assert.equal(isAccountConfigured(undefined), false);
  assert.equal(isAccountConfigured({ course: null, institution: null, disciplinesCount: 0 }), false);
  assert.equal(isAccountConfigured({ course: "   ", institution: "", disciplinesCount: 0 }), false);

  // Conta com curso ou instituição
  assert.equal(isAccountConfigured({ course: "Engenharia de Software" }), true);
  assert.equal(isAccountConfigured({ institution: "USP" }), true);

  // Conta com disciplinas cadastradas
  assert.equal(isAccountConfigured({ disciplinesCount: 3 }), true);

  // Conta com cookie ativo
  assert.equal(isAccountConfigured(undefined, "true"), true);
});

test("RN05: Componentes de Auth e Steps redirecionam para as rotas corretas", () => {
  const registerContent = fs.readFileSync(path.join(__dirname, "../components/auth/register/form.tsx"), "utf8");
  assert.ok(registerContent.includes('router.push("/steps/1")'), "Register deve redirecionar para /steps/1");
  assert.ok(registerContent.includes("useSignIn"), "Register deve invocar auto sign-in");

  const loginContent = fs.readFileSync(path.join(__dirname, "../components/auth/login/form.tsx"), "utf8");
  assert.ok(loginContent.includes('isAccountConfigured'), "Login deve checar se a conta está configurada");
  assert.ok(loginContent.includes('router.push("/steps/1")'), "Login deve enviar contas não configuradas para /steps/1");

  const footerContent = fs.readFileSync(path.join(__dirname, "../components/steps/footer.tsx"), "utf8");
  assert.ok(footerContent.includes('markAccountConfigured'), "Steps footer deve marcar conta configurada");

  const todayContent = fs.readFileSync(path.join(__dirname, "../lib/server/today-dashboard.ts"), "utf8");
  assert.ok(todayContent.includes('redirect("/steps/1")'), "Dashboard server helper deve redirecionar conta não configurada para /steps/1");
});

test("RN06: Integração de Steps 1, 2 e 3 com a API e SWR", () => {
  const step1 = fs.readFileSync(path.join(__dirname, "../components/steps/forms/1/form.tsx"), "utf8");
  assert.ok(step1.includes("usersApi.update"), "Step 1 deve chamar usersApi.update com dados do curso e média");
  assert.ok(step1.includes('router.push("/steps/2")'), "Step 1 deve avançar para /steps/2 ao salvar");

  const step2 = fs.readFileSync(path.join(__dirname, "../components/steps/forms/2/board.tsx"), "utf8");
  assert.ok(step2.includes('useUserDashboard("me")'), "Step 2 deve carregar dashboard do usuário via SWR");
  assert.ok(step2.includes("disciplinesApi.create"), "Step 2 deve persistir novas disciplinas na API");
  assert.ok(step2.includes("schedulesApi.create"), "Step 2 deve vincular dias via schedulesApi");
  assert.ok(step2.includes("disciplinesApi.remove"), "Step 2 deve remover disciplinas na API");

  const step3 = fs.readFileSync(path.join(__dirname, "../components/steps/forms/3/board.tsx"), "utf8");
  assert.ok(step3.includes('useMaterialsByUser("me")'), "Step 3 deve consultar atalhos via useMaterialsByUser");
  assert.ok(step3.includes("materialsApi.create"), "Step 3 deve salvar atalho na API");
  assert.ok(step3.includes("materialsApi.remove"), "Step 3 deve remover atalho na API");
});

