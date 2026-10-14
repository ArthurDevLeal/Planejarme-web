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

function createMockRequest(pathname, token) {
  const url = `https://planejarme.app${pathname}`;
  return {
    url,
    nextUrl: new URL(url),
    cookies: {
      get: (name) => (name === "auth_token" && token ? { value: token } : undefined),
    },
  };
}

test("RN01: Usuário não autenticado em rotas públicas (/auth/login, /auth/register, /steps/1)", () => {
  const { proxy } = loadProxyModule();

  // /auth/login e /auth/register são públicos
  const resLogin = proxy(createMockRequest("/auth/login"));
  assert.equal(resLogin.status, 200);

  const resRegister = proxy(createMockRequest("/auth/register"));
  assert.equal(resRegister.status, 200);

  // /steps e /steps/1 são permitidos após registro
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

test("RN03: Usuário já autenticado acessando /auth/login, /auth/register ou / é redirecionado para /dashboard/visao-hoje", () => {
  const { proxy } = loadProxyModule();
  const token = "mock-valid-jwt-token";

  const resLogin = proxy(createMockRequest("/auth/login", token));
  assert.equal(resLogin.status, 307);
  assert.equal(resLogin.url, "https://planejarme.app/dashboard/visao-hoje");

  const resRegister = proxy(createMockRequest("/auth/register", token));
  assert.equal(resRegister.status, 307);
  assert.equal(resRegister.url, "https://planejarme.app/dashboard/visao-hoje");

  const resRoot = proxy(createMockRequest("/", token));
  assert.equal(resRoot.status, 307);
  assert.equal(resRoot.url, "https://planejarme.app/dashboard/visao-hoje");
});

test("RN04: Usuário já autenticado pode acessar /steps e /dashboard sem redirecionamento forçado", () => {
  const { proxy } = loadProxyModule();
  const token = "mock-valid-jwt-token";

  const resSteps = proxy(createMockRequest("/steps/1", token));
  assert.equal(resSteps.status, 200);

  const resDashboard = proxy(createMockRequest("/dashboard/visao-hoje", token));
  assert.equal(resDashboard.status, 200);
});

test("RN05: Componentes de Auth e Steps redirecionam para as rotas corretas", () => {
  const registerContent = fs.readFileSync(path.join(__dirname, "../components/auth/register/form.tsx"), "utf8");
  assert.ok(registerContent.includes('router.push("/steps/1")'), "Register deve redirecionar para /steps/1");
  assert.ok(registerContent.includes("useSignIn"), "Register deve invocar auto sign-in");

  const loginContent = fs.readFileSync(path.join(__dirname, "../components/auth/login/form.tsx"), "utf8");
  assert.ok(loginContent.includes('router.push("/dashboard/visao-hoje")'), "Login deve redirecionar para /dashboard/visao-hoje");

  const footerContent = fs.readFileSync(path.join(__dirname, "../components/steps/footer.tsx"), "utf8");
  assert.ok(footerContent.includes('router.push("/dashboard/visao-hoje")'), "Concluir steps deve redirecionar para /dashboard/visao-hoje");

  const rootPageContent = fs.readFileSync(path.join(__dirname, "../app/page.tsx"), "utf8");
  assert.ok(rootPageContent.includes('redirect("/dashboard/visao-hoje")'), "Página raiz deve redirecionar para /dashboard/visao-hoje quando logado");
});
