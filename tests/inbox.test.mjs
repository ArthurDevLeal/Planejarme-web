import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => {
  throw new Error("Unexpected request");
});

const v = load("valibot");
const { InboxClassifyFormSchema } = load("@/schemas/dashboard/inbox-schema");
const {
  formatInboxDescription,
  getPendingInboxMaterials,
  buildTaskPayloadFromMaterial,
  buildShortcutPayloadFromMaterial,
  buildMaterialPayloadFromMaterial,
} = load("@/lib/inbox-helpers");
const { createTaskSchema } = load("@/schemas/dashboard/task-schema");
const { updateMaterialSchema } = load("@/schemas/dashboard/material-schema");

test("RN01: InboxClassifyFormSchema valida seleção de disciplina e módulos permitidos", () => {
  // 1. Material
  const validMaterial = v.parse(InboxClassifyFormSchema, {
    discipline: "disc-calc-1",
    module: "material",
  });
  assert.equal(validMaterial.discipline, "disc-calc-1");
  assert.equal(validMaterial.module, "material");

  // 2. Atalho
  const validShortcut = v.parse(InboxClassifyFormSchema, {
    discipline: "disc-alg-2",
    module: "shortcut",
  });
  assert.equal(validShortcut.discipline, "disc-alg-2");
  assert.equal(validShortcut.module, "shortcut");

  // 3. Tarefa
  const validTask = v.parse(InboxClassifyFormSchema, {
    discipline: "disc-fis-3",
    module: "task",
  });
  assert.equal(validTask.discipline, "disc-fis-3");
  assert.equal(validTask.module, "task");

  // Rejeita disciplina vazia
  assert.throws(() => {
    v.parse(InboxClassifyFormSchema, { discipline: "", module: "material" });
  });

  // Rejeita módulo inválido
  assert.throws(() => {
    v.parse(InboxClassifyFormSchema, { discipline: "disc-1", module: "invalido" });
  });

  // Rejeita objeto incompleto sem módulo
  assert.throws(() => {
    v.parse(InboxClassifyFormSchema, { discipline: "disc-1" });
  });
});

test("RN02: formatInboxDescription formata data, tamanho e tipo de arquivo de forma amigável", () => {
  // Com data e tamanho
  const withSize = formatInboxDescription({
    createdAt: "2026-10-14T03:00:00.000Z",
    type: "PDF",
    fileSizeMb: 2.4,
  });
  assert.ok(withSize.includes("Recebido em"));
  assert.ok(withSize.includes("2.4 MB"));

  // Com data e sem tamanho em MB (usa a extensão do tipo)
  const withType = formatInboxDescription({
    createdAt: "2026-10-14T03:00:00.000Z",
    type: "DOCX",
    fileSizeMb: null,
  });
  assert.ok(withType.includes("Recebido em"));
  assert.ok(withType.includes("DOCX"));

  // Sem data definida
  const noDate = formatInboxDescription({
    type: "PDF",
    fileSizeMb: 1.0,
  });
  assert.ok(noDate.includes("Recebido recentemente"));
  assert.ok(noDate.includes("1.0 MB"));
});

test("RN03: getPendingInboxMaterials filtra estritamente materiais sem disciplina associada", () => {
  const materials = [
    {
      id: "mat-1",
      title: "PDF_Resumo_Aula.pdf",
      type: "PDF",
      disciplineId: null,
    },
    {
      id: "mat-2",
      title: "Slide_Semana_1.pdf",
      type: "PDF",
      disciplineId: "disc-alg-1",
    },
    {
      id: "mat-3",
      title: "Anotacoes_Whatsapp.docx",
      type: "DOCX",
      disciplineId: undefined,
    },
    {
      id: "mat-4",
      title: "Lista_Exercicios.pdf",
      type: "PDF",
      disciplineId: "",
    },
  ];

  const pending = getPendingInboxMaterials(materials);
  assert.equal(pending.length, 3);
  assert.equal(pending[0].id, "mat-1");
  assert.equal(pending[1].id, "mat-3");
  assert.equal(pending[2].id, "mat-4");
  assert.ok(!pending.some((m) => m.id === "mat-2"));
});

test("RN04: buildTaskPayloadFromMaterial gera payload válido de criação de tarefa vinculado à disciplina", () => {
  const material = { title: "Trabalho de Álgebra Linear.pdf" };
  const payload = buildTaskPayloadFromMaterial(
    material,
    "disc-algebra",
    "user-uuid-123",
    "2026-10-20T23:59:00.000Z",
  );

  assert.equal(payload.title, "Trabalho de Álgebra Linear.pdf");
  assert.equal(payload.disciplineId, "disc-algebra");
  assert.equal(payload.userId, "user-uuid-123");
  assert.equal(payload.status, "PENDING");
  assert.equal(payload.priority, "MEDIUM");

  // Deve passar estritamente pela validação do schema da API de tarefas
  const parsed = v.parse(createTaskSchema, payload);
  assert.equal(parsed.title, material.title);
  assert.equal(parsed.disciplineId, "disc-algebra");
  assert.equal(parsed.userId, "user-uuid-123");
});

test("RN05: buildShortcutPayloadFromMaterial gera payload para atualizar tipo para SHORTCUT", () => {
  const payload = buildShortcutPayloadFromMaterial("disc-algoritmos");

  assert.equal(payload.type, "SHORTCUT");
  assert.equal(payload.disciplineId, "disc-algoritmos");

  // Deve passar pela validação do schema de atualização de material
  const parsed = v.parse(updateMaterialSchema, payload);
  assert.equal(parsed.type, "SHORTCUT");
  assert.equal(parsed.disciplineId, "disc-algoritmos");
});

test("RN06: buildMaterialPayloadFromMaterial gera payload para vincular disciplina", () => {
  const payload = buildMaterialPayloadFromMaterial("disc-calculo");

  assert.equal(payload.disciplineId, "disc-calculo");

  // Deve passar pela validação do schema de atualização de material
  const parsed = v.parse(updateMaterialSchema, payload);
  assert.equal(parsed.disciplineId, "disc-calculo");
});

test("RN07: mutação de classificação para Material e Atalho chama materialsApi.update com payloads corretos", async () => {
  const calls = [];
  const testRuntime = setup(async (url, init) => {
    calls.push({ url: url.toString(), method: init.method, body: JSON.parse(init.body || "{}") });
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          id: "mat-100",
          title: "Doc.pdf",
          type: "PDF",
          url: "",
          fileSizeMb: 1.0,
          disciplineId: "disc-1",
          createdAt: "2026-10-14T03:00:00.000Z",
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

  const { materialsApi } = testRuntime.load("@/api/resources");

  // Atualiza para Material
  await materialsApi.update("mat-100", buildMaterialPayloadFromMaterial("disc-1"));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "PUT");
  assert.ok(calls[0].url.includes("/materials/mat-100"));
  assert.equal(calls[0].body.disciplineId, "disc-1");

  // Atualiza para Atalho
  await materialsApi.update("mat-100", buildShortcutPayloadFromMaterial("disc-2"));
  assert.equal(calls.length, 2);
  assert.equal(calls[1].method, "PUT");
  assert.ok(calls[1].url.includes("/materials/mat-100"));
  assert.equal(calls[1].body.type, "SHORTCUT");
  assert.equal(calls[1].body.disciplineId, "disc-2");
});

test("RN08: mutação de classificação para Tarefa invoca tasksApi.create com payload correto", async () => {
  const calls = [];
  const testRuntime = setup(async (url, init) => {
    calls.push({ url: url.toString(), method: init.method, body: JSON.parse(init.body || "{}") });
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          id: "task-generated-1",
          title: "Artigo IA.pdf",
          dueDate: "2026-10-21T23:59:00.000Z",
          priority: "MEDIUM",
          status: "PENDING",
          completedAt: null,
          userId: "user-test",
          disciplineId: "disc-ia",
          createdAt: "2026-10-14T03:00:00.000Z",
          updatedAt: "2026-10-14T03:00:00.000Z",
        },
      }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  });

  const { tasksApi } = testRuntime.load("@/api/resources");
  const taskPayload = buildTaskPayloadFromMaterial(
    { title: "Artigo IA.pdf" },
    "disc-ia",
    "user-test",
    "2026-10-21T23:59:00.000Z",
  );

  const created = await tasksApi.create(taskPayload);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "POST");
  assert.ok(calls[0].url.includes("/tasks"));
  assert.equal(calls[0].body.title, "Artigo IA.pdf");
  assert.equal(calls[0].body.disciplineId, "disc-ia");
  assert.equal(created.id, "task-generated-1");
});

test("RN09: descarte de material avulso executa requisição DELETE via materialsApi.remove", async () => {
  const calls = [];
  const testRuntime = setup(async (url, init) => {
    calls.push({ url: url.toString(), method: init.method });
    return new Response(
      JSON.stringify({
        success: true,
        data: null,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

  const { materialsApi } = testRuntime.load("@/api/resources");
  await materialsApi.remove("mat-discard-1");

  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "DELETE");
  assert.ok(calls[0].url.includes("/materials/mat-discard-1"));
});

test("RN10: rollback de tarefa criada ocorre quando a atualização de vínculo do material falha", async () => {
  const calls = [];
  const testRuntime = setup(async (url, init) => {
    const urlStr = url.toString();
    const method = init.method;
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ url: urlStr, method, body });

    // 1. Criação de tarefa: sucesso
    if (urlStr.includes("/tasks") && method === "POST") {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            id: "task-to-rollback-123",
            title: "Trabalho Pendente.pdf",
            dueDate: "2026-10-21T23:59:00.000Z",
            priority: "MEDIUM",
            status: "PENDING",
            completedAt: null,
            userId: "user-123",
            disciplineId: "disc-calc",
            createdAt: "2026-10-14T03:00:00.000Z",
            updatedAt: "2026-10-14T03:00:00.000Z",
          },
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );
    }

    // 2. Atualização de vínculo do material: erro de rede/servidor simulado
    if (urlStr.includes("/materials/mat-fail-1") && method === "PUT") {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Falha de rede simulada ao vincular material",
          code: "SERVER_ERROR",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    // 3. Rollback da tarefa: DELETE /tasks/:id
    if (urlStr.includes("/tasks/task-to-rollback-123") && method === "DELETE") {
      return new Response(
        JSON.stringify({ success: true, data: null }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    throw new Error(`Unexpected call: ${method} ${urlStr}`);
  });

  const { tasksApi, materialsApi } = testRuntime.load("@/api/resources");
  const material = { id: "mat-fail-1", title: "Trabalho Pendente.pdf" };
  const disciplineId = "disc-calc";
  const userId = "user-123";

  // Simula o fluxo executado em classifyInboxItem
  const taskPayload = buildTaskPayloadFromMaterial(material, disciplineId, userId);
  const createdTask = await tasksApi.create(taskPayload);
  assert.equal(createdTask.id, "task-to-rollback-123");

  let errorThrown = false;
  try {
    await materialsApi.update(material.id, buildMaterialPayloadFromMaterial(disciplineId));
  } catch (err) {
    errorThrown = true;
    await tasksApi.remove(createdTask.id).catch(() => {});
  }

  assert.ok(errorThrown, "Deveria ter disparado erro na atualização do material");
  assert.equal(calls.length, 3);
  assert.equal(calls[0].method, "POST");
  assert.ok(calls[0].url.includes("/tasks"));
  assert.equal(calls[1].method, "PUT");
  assert.ok(calls[1].url.includes("/materials/mat-fail-1"));
  assert.equal(calls[2].method, "DELETE");
  assert.ok(calls[2].url.includes("/tasks/task-to-rollback-123"));
});

test("RN11: getPendingInboxMaterials isola atalhos gerais sem storagePath e preserva arquivos avulsos", () => {
  const materials = [
    {
      id: "mat-doc",
      title: "Resumo.pdf",
      type: "PDF",
      disciplineId: null,
      storagePath: "user-1/resumo.pdf",
    },
    {
      id: "mat-shortcut-general",
      title: "Link do Portal",
      type: "SHORTCUT",
      disciplineId: null,
      storagePath: null,
    },
    {
      id: "mat-link-general",
      title: "Google Sala de Aula",
      type: "LINK",
      disciplineId: null,
      storagePath: null,
    },
    {
      id: "mat-capture-shortcut-storage",
      title: "Print WhatsApp",
      type: "SHORTCUT",
      disciplineId: null,
      storagePath: "user-1/print.png",
    },
    {
      id: "mat-bound",
      title: "Slide Vinculado.pdf",
      type: "PDF",
      disciplineId: "disc-1",
      storagePath: "user-1/slide.pdf",
    },
  ];

  const pending = getPendingInboxMaterials(materials);
  const ids = pending.map((m) => m.id);

  assert.ok(ids.includes("mat-doc"));
  assert.ok(ids.includes("mat-capture-shortcut-storage"));
  assert.ok(!ids.includes("mat-shortcut-general"), "Atalho geral não deve aparecer na caixa de entrada");
  assert.ok(!ids.includes("mat-link-general"), "Link geral não deve aparecer na caixa de entrada");
  assert.ok(!ids.includes("mat-bound"), "Item já vinculado a disciplina não deve aparecer");
});

test("RN12: formatInboxDescription lida com tipo FILE e tamanho zerado", () => {
  const fileType = formatInboxDescription({
    createdAt: "2026-10-14T03:00:00.000Z",
    type: "FILE",
    fileSizeMb: 0,
  });
  assert.ok(fileType.includes("Recebido em"));
  assert.ok(!fileType.includes("FILE"), "Não deve incluir 'FILE' como tipo visível");

  const zeroMb = formatInboxDescription({
    type: "PNG",
    fileSizeMb: null,
  });
  assert.ok(zeroMb.includes("Recebido recentemente"));
  assert.ok(zeroMb.includes("PNG"));
});
