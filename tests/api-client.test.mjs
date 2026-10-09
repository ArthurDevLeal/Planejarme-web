import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

import { setup } from "./helpers/runtime.mjs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status });

const statusCases = [
  [400, "INVALID_DATA", /dados são inválidos/],
  [401, "UNAUTHORIZED", /sessão expirou/],
  [403, "FORBIDDEN", /permissão/],
  [404, "NOT_FOUND", /não foi encontrado/],
  [408, "REQUEST_TIMEOUT", /demorou/],
  [409, "CONFLICT", /já existem ou foram alterados/],
  [422, "INVALID_DATA", /campos preenchidos/],
  [429, "TOO_MANY_REQUESTS", /Muitas tentativas/],
  [500, "INTERNAL_SERVER_ERROR", /erro no servidor/],
  [502, "SERVICE_UNAVAILABLE", /indisponível/],
  [503, "SERVICE_UNAVAILABLE", /indisponível/],
  [504, "REQUEST_TIMEOUT", /demorou/],
];

for (const [status, code, message] of statusCases) {
  test(`HTTP ${status} sem código: mensagem clara e tipo ${code}`, async () => {
    const { apiClient, ApiException } = setup(async () =>
      json({ message: "Technical error" }, status),
    );
    await assert.rejects(apiClient("/test"), (error) => {
      assert.ok(error instanceof ApiException);
      assert.equal(error.status, status);
      assert.equal(error.errorCode, code);
      assert.match(error.message, message);
      return true;
    });
  });
}

for (const [code, message] of [
  ["USER_NOT_FOUND", /conta com esse e-mail/],
  ["USER_ALREADY_EXISTS", /e-mail ou telefone já está cadastrado/],
  ["INVALID_CREDENTIALS", /E-mail ou senha incorretos/],
  ["INVALID_DATA", /campos preenchidos/],
  ["INTERNAL_SERVER_ERROR", /erro no servidor/],
  ["PASSWORD_RESET_TOKEN_EXPIRED", /Solicite um novo link/],
]) {
  test(`preserva e traduz o código existente ${code}`, async () => {
    const details = { email: ["Invalid email"] };
    const { apiClient } = setup(async () =>
      json({ success: false, errorCode: code, errors: details }, 400),
    );
    await assert.rejects(apiClient("/test"), (error) => {
      assert.equal(error.errorCode, code);
      assert.deepEqual(error.errors, details);
      assert.match(error.message, message);
      return true;
    });
  });
}

test("404 com INVALID_DATA diferencia registro inexistente e mantém o código recebido", () => {
  const { createApiException } = setup();
  const error = createApiException(404, { errorCode: "INVALID_DATA" });
  assert.equal(error.errorCode, "INVALID_DATA");
  assert.match(error.message, /registro solicitado não foi encontrado/);
});

test("código futuro é preservado, sem expor mensagem técnica", () => {
  const { createApiException } = setup();
  const error = createApiException(503, {
    errorCode: "FUTURE_CODE",
    message: "SQL connection credentials",
  });
  assert.equal(error.errorCode, "FUTURE_CODE");
  assert.match(error.message, /indisponível/);
  assert.doesNotMatch(error.message, /SQL/);
});

test("falha de rede vira ApiException com orientação de conexão", async () => {
  const { apiClient } = setup(async () => {
    throw new TypeError("Failed to fetch");
  });
  await assert.rejects(apiClient("/test"), (error) => {
    assert.equal(error.status, 0);
    assert.equal(error.errorCode, "NETWORK_ERROR");
    assert.match(error.message, /Confira sua conexão/);
    return true;
  });
});

test("cancelamento mantém o erro original", async () => {
  const abort = new Error("Aborted");
  abort.name = "AbortError";
  const { apiClient } = setup(async () => {
    throw abort;
  });
  await assert.rejects(apiClient("/test"), (error) => error === abort);
});

test("erro HTTP com HTML usa o status, sem vazar erro de parsing", async () => {
  const { apiClient } = setup(
    async () => new Response("<html>Bad gateway</html>", { status: 502 }),
  );
  await assert.rejects(
    apiClient("/test"),
    (error) => error.errorCode === "SERVICE_UNAVAILABLE",
  );
});

for (const body of [
  null,
  [],
  {},
  { success: "true", data: [] },
  { success: true },
]) {
  test(`resposta 200 malformada ${JSON.stringify(body)} é identificada`, async () => {
    const { apiClient } = setup(async () => json(body));
    await assert.rejects(
      apiClient("/test"),
      (error) => error.errorCode === "INVALID_RESPONSE",
    );
  });
}

test("resposta 200 com JSON inválido é identificada", async () => {
  const { apiClient } = setup(async () => new Response("not json"));
  await assert.rejects(
    apiClient("/test"),
    (error) => error.errorCode === "INVALID_RESPONSE",
  );
});

test("success false com HTTP 200 usa o código retornado", async () => {
  const { apiClient } = setup(async () =>
    json({ success: false, errorCode: "INVALID_DATA" }),
  );
  await assert.rejects(
    apiClient("/test"),
    (error) => error.errorCode === "INVALID_DATA",
  );
});

test("401 invalida token mesmo com resposta não JSON", async () => {
  const { apiClient, tokens } = setup(
    async () => new Response("Unauthorized", { status: 401 }),
  );
  await assert.rejects(apiClient("/test"));
  assert.equal(tokens.removed, 1);
});

test("401 no login informa credenciais inválidas sem apagar sessão de outra solicitação", async () => {
  const { apiClient, tokens } = setup(async () =>
    json({ message: "Unauthorized" }, 401),
  );
  await assert.rejects(apiClient("/test", { skipAuth: true }), (error) => {
    assert.equal(error.errorCode, "INVALID_CREDENTIALS");
    assert.match(error.message, /E-mail ou senha incorretos/);
    return true;
  });
  assert.equal(tokens.removed, 0);
});

test("sucesso preserva dados, parâmetros, método e autenticação", async () => {
  const { apiClient } = setup(async (url, options) => {
    assert.equal(url, "http://api.example.test/test?search=a+b");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.get("Authorization"), "Bearer test-token");
    return json({ success: true, data: { id: "123" } });
  });
  assert.deepEqual(
    await apiClient("/test", { params: { search: "a b" }, method: "POST" }),
    { id: "123" },
  );
});

test("skipAuth não envia token e sucesso aceita data null", async () => {
  const { apiClient } = setup(async (_url, options) => {
    assert.equal(options.headers.get("Authorization"), null);
    return json({ success: true, data: null });
  });
  assert.equal(await apiClient("/test", { skipAuth: true }), null);
});

test("todos os códigos da API possuem uma mensagem específica no frontend", () => {
  const { ErrorCode, createApiException } = setup();
  const source = fs.readFileSync(
    path.join(__dirname, "../../planejarme-api/src/exceptions/root.ts"),
    "utf8",
  );
  const codes = [...source.matchAll(/^\s+(\w+) = "\w+",/gm)].map(
    (match) => match[1],
  );
  for (const code of codes) {
    assert.equal(ErrorCode[code], code, `Código ausente: ${code}`);
    const error = createApiException(200, { errorCode: code });
    assert.equal(error.errorCode, code);
    assert.notEqual(
      error.message,
      "Não foi possível concluir a solicitação. Tente novamente.",
      code,
    );
  }
});

test("validação detalha campos com rótulos em português", () => {
  const { createApiException } = setup();
  const error = createApiException(400, {
    errorCode: "INVALID_DATA",
    errors: [
      {
        field: "password",
        code: "too_small",
        message: "Deve conter pelo menos 6 caracteres.",
      },
    ],
  });
  assert.match(error.message, /Senha: Deve conter pelo menos 6 caracteres/);
});

test("detalhes malformados não quebram o tratamento de erro", () => {
  const { createApiException } = setup();
  const error = createApiException(400, {
    errorCode: "INVALID_DATA",
    errors: [null, { message: 123 }, { field: {}, message: "x" }],
  });
  assert.match(error.message, /Confira os campos/);
});
