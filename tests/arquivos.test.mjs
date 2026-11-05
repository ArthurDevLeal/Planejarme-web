import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => {
  throw new Error("Unexpected request");
});

const { formatFileSize, formatMaterialDate, filterMaterials, formatDomain, getFileKind, normalizeMaterialUrl, pickPreloadable, toDownloadUrl } = load("@/lib/arquivos-helpers");
const { parsePlace, placeHref, childFolders, filesIn, folderTrail, subtreeIds, buildMoveOptions, classifyPayload } = load("@/lib/drive-helpers");
const { getPendingInboxMaterials } = load("@/lib/inbox-helpers");
const { routes } = load("@/api/routes");
const { materialsApi } = load("@/api/resources");
const { ShortcutFormSchema } = load("@/schemas/dashboard/forms/shortcut-form-schema");
const v = load("valibot");

const folders = [
  { id: "a", name: "Provas", parentId: null, disciplineId: "d1" },
  { id: "b", name: "P1", parentId: "a", disciplineId: "d1" },
  { id: "c", name: "Pessoal", parentId: null, disciplineId: null },
];

test("drive: o endereço guarda o lugar aberto", () => {
  const params = (query) => new URLSearchParams(query);
  assert.equal(JSON.stringify(parsePlace(params("pasta=a"))), JSON.stringify({ kind: "folder", id: "a" }));
  assert.equal(JSON.stringify(parsePlace(params("disciplina=d1"))), JSON.stringify({ kind: "discipline", id: "d1" }));
  assert.equal(parsePlace(params("")).kind, "root");
  assert.equal(placeHref({ kind: "discipline", id: "d 1" }), "/dashboard/arquivos?disciplina=d%201");
  assert.equal(placeHref({ kind: "root" }), "/dashboard/arquivos");
});

test("drive: cada lugar mostra só as próprias pastas e arquivos", () => {
  assert.deepEqual(childFolders(folders, { kind: "root" }).map((f) => f.id), ["c"]);
  assert.deepEqual(childFolders(folders, { kind: "discipline", id: "d1" }).map((f) => f.id), ["a"]);
  assert.deepEqual(childFolders(folders, { kind: "folder", id: "a" }).map((f) => f.id), ["b"]);

  const files = [{ id: "1", disciplineId: null, folderId: null }, { id: "2", disciplineId: "d1", folderId: null }, { id: "3", disciplineId: "d1", folderId: "b" }];
  assert.deepEqual(filesIn(files, { kind: "root" }).map((f) => f.id), ["1"]);
  assert.deepEqual(filesIn(files, { kind: "discipline", id: "d1" }).map((f) => f.id), ["2"]);
  assert.deepEqual(filesIn(files, { kind: "folder", id: "b" }).map((f) => f.id), ["3"]);
});

test("drive: mover não oferece a própria pasta nem as de dentro dela", () => {
  assert.equal(folderTrail(folders, "b").map((f) => f.id).join(), "a,b");
  assert.equal([...subtreeIds(folders, "a")].sort().join(), "a,b");

  const disciplines = [{ id: "d1", name: "Redes" }];
  assert.equal(buildMoveOptions(disciplines, folders).map((o) => o.label + o.depth).join(), "Redes0,Provas1,P12,Pessoal0");
  assert.equal(buildMoveOptions(disciplines, folders, subtreeIds(folders, "a")).map((o) => o.label).join(), "Redes,Pessoal");
});

test("drive: classificar aceita pasta e arquivo em pasta sai da caixa de entrada", () => {
  assert.equal(classifyPayload("folder:c").folderId, "c");
  assert.equal(classifyPayload("d1").disciplineId, "d1");
  const base = { title: "a.pdf", type: "PDF", storagePath: "x", disciplineId: null, taskId: null };
  assert.equal(getPendingInboxMaterials([{ ...base, folderId: null }]).length, 1);
  assert.equal(getPendingInboxMaterials([{ ...base, folderId: "c" }]).length, 0);
});

test("prévia: só baixa antes do clique o que abre na tela, dentro do limite", () => {
  const upload = (title, type, fileSizeMb = 1) => ({ title, type, fileSizeMb, storagePath: "x" });
  assert.equal(pickPreloadable([upload("a.pdf", "PDF"), upload("s.pptx", "PPTX"), { ...upload("l.pdf", "PDF"), storagePath: null }]).map((f) => f.title).join(), "a.pdf");
  assert.equal(pickPreloadable(Array.from({ length: 20 }, () => upload("a.png", "PNG"))).length, 12);
  assert.equal(pickPreloadable([upload("a.pdf", "PDF", 25), upload("b.pdf", "PDF", 25), upload("c.pdf", "PDF", 1)]).length, 1);
});

test("prévia: getFileKind usa o tipo, o mime e por último o título", () => {
  assert.equal(getFileKind({ title: "Aula 3", type: "PDF" }), "pdf");
  assert.equal(getFileKind({ title: "Foto", type: "FILE", mimeType: "image/png" }), "image");
  assert.equal(getFileKind({ title: "notas.DOCX", type: "FILE" }), "word");
  assert.equal(getFileKind({ title: "antigo.doc", type: "DOC" }), "word-legacy");
  assert.equal(getFileKind({ title: "Planilha", type: "XLSX" }), "sheet");
  assert.equal(getFileKind({ title: "Slides", type: "PPTX" }), "slides");
  assert.equal(getFileKind({ title: "sem extensao", type: "FILE" }), "other");
});

test("prévia: normalizeMaterialUrl completa o esquema e não deixa outro esquema passar", () => {
  assert.equal(normalizeMaterialUrl(" exemplo.com/a.pdf "), "https://exemplo.com/a.pdf");
  assert.equal(normalizeMaterialUrl("https://exemplo.com"), "https://exemplo.com");
  assert.equal(normalizeMaterialUrl("javascript:alert(1)"), "https://javascript:alert(1)");
  assert.equal(normalizeMaterialUrl("  "), null);
});

test("prévia: toDownloadUrl só muda arquivos enviados e garante a extensão", () => {
  const file = { title: "Prova 1", type: "PDF", storagePath: "u/1.pdf" };
  assert.equal(toDownloadUrl("https://s/a?token=1", file), "https://s/a?token=1&download=Prova%201.pdf");
  assert.equal(toDownloadUrl("https://s/a", { ...file, title: "b.docx" }), "https://s/a?download=b.docx");
  assert.equal(toDownloadUrl("https://e.com/a.pdf", { ...file, storagePath: null }), "https://e.com/a.pdf");
});

test("prévia: o filtro Imagens separa imagens dos outros arquivos", () => {
  const items = [{ title: "a.png", type: "PNG" }, { title: "b.pdf", type: "PDF" }];
  assert.deepEqual(filterMaterials(items, "", "Imagens").map((item) => item.title), ["a.png"]);
});

test("RN01: formatFileSize formata valores em KB, MB e trata nulos", () => {
  assert.equal(formatFileSize(null), "—");
  assert.equal(formatFileSize(undefined), "—");
  assert.equal(formatFileSize(0.008), "8 KB");
  assert.equal(formatFileSize(0.05), "51 KB");
  assert.equal(formatFileSize(1.5), "1.5 MB");
  assert.equal(formatFileSize(10.0), "10.0 MB");
});

test("RN02: formatMaterialDate formata datas corretamente em pt-BR", () => {
  assert.equal(formatMaterialDate(""), "—");
  const formatted = formatMaterialDate("2026-10-10T12:00:00.000Z");
  assert.ok(formatted.includes("2026"));
  assert.ok(formatted.includes("out"));
});

test("RN03: filterMaterials filtra por título e por nome da matéria", () => {
  const materials = [
    {
      id: "1",
      title: "Lista de Algoritmos.pdf",
      type: "PDF",
      url: "",
      discipline: { name: "Algoritmos" },
    },
    {
      id: "2",
      title: "Slides de Cálculo.pdf",
      type: "PDF",
      url: "",
      discipline: { name: "Cálculo I" },
    },
    {
      id: "3",
      title: "Roteiro de Física.docx",
      type: "DOCX",
      url: "",
      discipline: { name: "Física Geral" },
    },
    {
      id: "4",
      title: "Grupo WhatsApp",
      type: "LINK",
      url: "https://chat.whatsapp.com/test",
      discipline: { name: "Algoritmos" },
    },
  ];

  // Busca por nome do arquivo
  const searchFile = filterMaterials(materials, "Roteiro", "Todos");
  assert.equal(searchFile.length, 1);
  assert.equal(searchFile[0].title, "Roteiro de Física.docx");

  // Busca por nome da disciplina
  const searchDiscipline = filterMaterials(materials, "Cálculo", "Todos");
  assert.equal(searchDiscipline.length, 1);
  assert.equal(searchDiscipline[0].title, "Slides de Cálculo.pdf");

  // Tag "PDFs"
  const onlyPdfs = filterMaterials(materials, "", "PDFs");
  assert.equal(onlyPdfs.length, 2);
  assert.ok(onlyPdfs.every((m) => m.type === "PDF"));

  // Tag "Documentos"
  const onlyDocs = filterMaterials(materials, "", "Documentos");
  assert.equal(onlyDocs.length, 1);
  assert.equal(onlyDocs[0].title, "Roteiro de Física.docx");

  // Tag "Links"
  const onlyLinks = filterMaterials(materials, "", "Links");
  assert.equal(onlyLinks.length, 1);
  assert.equal(onlyLinks[0].title, "Grupo WhatsApp");
});

test("RN04: rotas de materials possuem upload, downloadUrl e byUser com semesterId", () => {
  assert.equal(routes.materials.collection, "/materials");
  assert.equal(routes.materials.upload, "/materials/upload");
  assert.equal(routes.materials.byUser("user-1"), "/materials/user/user-1");
  assert.equal(
    routes.materials.byUser("user-1", "sem-2026-2"),
    "/materials/user/user-1?semesterId=sem-2026-2",
  );
  assert.equal(
    routes.materials.downloadUrl("mat-123"),
    "/materials/mat-123/download-url",
  );
});

test("RN05: materialsApi possui métodos upload e downloadUrl definidos", () => {
  assert.equal(typeof materialsApi.upload, "function");
  assert.equal(typeof materialsApi.downloadUrl, "function");
  assert.equal(typeof materialsApi.list, "function");
  assert.equal(typeof materialsApi.create, "function");
  assert.equal(typeof materialsApi.remove, "function");
});

test("RN06: materialSchema valida material avulso com storagePath e sem disciplina", () => {
  const v = load("valibot");
  const { materialSchema } = load("@/schemas/dashboard/material-schema");

  const validAvulso = {
    id: "mat-avulso-1",
    title: "Documento Avulso.pdf",
    type: "PDF",
    url: "",
    fileSizeMb: 2.5,
    mimeType: "application/pdf",
    storagePath: "materials/user-1/doc-avulso.pdf",
    disciplineId: null,
    discipline: null,
    createdAt: "2026-10-14T03:00:00.000Z",
  };

  const parsed = v.parse(materialSchema, validAvulso);
  assert.equal(parsed.id, "mat-avulso-1");
  assert.equal(parsed.disciplineId, null);
  assert.equal(parsed.discipline, null);
  assert.equal(parsed.storagePath, "materials/user-1/doc-avulso.pdf");

  // Rejeita objeto com tipos inválidos
  assert.throws(() => {
    v.parse(materialSchema, { ...validAvulso, fileSizeMb: "invalido" });
  });
});

test("RN07: filterMaterials filtra por seletor/dropdown de disciplina (Todas as matérias vs matéria específica)", () => {
  const materials = [
    {
      id: "1",
      title: "Lista de Algoritmos.pdf",
      type: "PDF",
      url: "",
      disciplineId: "disc-alg",
      discipline: { id: "disc-alg", name: "Algoritmos" },
    },
    {
      id: "2",
      title: "Slides de Cálculo.pdf",
      type: "PDF",
      url: "",
      disciplineId: "disc-calc",
      discipline: { id: "disc-calc", name: "Cálculo I" },
    },
    {
      id: "3",
      title: "Upload Avulso Sem Disciplina.pdf",
      type: "PDF",
      url: "",
      disciplineId: null,
      discipline: null,
    },
  ];

  // Opção "Todas as matérias" ou "all" retorna todos os materiais
  const allMaterials = filterMaterials(materials, "", "Todos", "all");
  assert.equal(allMaterials.length, 3);

  const allWithLabel = filterMaterials(materials, "", "Todos", "Todas as matérias");
  assert.equal(allWithLabel.length, 3);

  // Filtrando por ID da disciplina
  const byDiscId = filterMaterials(materials, "", "Todos", "disc-alg");
  assert.equal(byDiscId.length, 1);
  assert.equal(byDiscId[0].title, "Lista de Algoritmos.pdf");

  // Filtrando por nome da disciplina
  const byDiscName = filterMaterials(materials, "", "Todos", "Cálculo I");
  assert.equal(byDiscName.length, 1);
  assert.equal(byDiscName[0].title, "Slides de Cálculo.pdf");

  // Itens avulsos não são incluídos quando uma matéria específica é selecionada
  assert.ok(!byDiscId.some((m) => m.id === "3"));
});

test("RN08: filterMaterials filtra por tag de disciplina com um clique no buscador", () => {
  const materials = [
    {
      id: "1",
      title: "Lista 1.pdf",
      type: "PDF",
      url: "",
      disciplineId: "disc-alg",
      discipline: { id: "disc-alg", name: "Algoritmos" },
    },
    {
      id: "2",
      title: "Lista 2.pdf",
      type: "PDF",
      url: "",
      disciplineId: "disc-calc",
      discipline: { id: "disc-calc", name: "Cálculo I" },
    },
  ];

  // Clicando na tag "Algoritmos"
  const tagAlgoritmos = filterMaterials(materials, "", "Algoritmos");
  assert.equal(tagAlgoritmos.length, 1);
  assert.equal(tagAlgoritmos[0].title, "Lista 1.pdf");

  // Clicando na tag "Cálculo I"
  const tagCalculo = filterMaterials(materials, "", "Cálculo I");
  assert.equal(tagCalculo.length, 1);
  assert.equal(tagCalculo[0].title, "Lista 2.pdf");
});

test("RN09: filterMaterials combina filtro de tipo de arquivo com filtro de disciplina", () => {
  const materials = [
    {
      id: "1",
      title: "Algoritmos - Slides.pdf",
      type: "PDF",
      url: "",
      disciplineId: "disc-alg",
      discipline: { id: "disc-alg", name: "Algoritmos" },
    },
    {
      id: "2",
      title: "Algoritmos - Grupo WhatsApp",
      type: "LINK",
      url: "https://chat.whatsapp.com/algo",
      disciplineId: "disc-alg",
      discipline: { id: "disc-alg", name: "Algoritmos" },
    },
    {
      id: "3",
      title: "Cálculo - Lista.pdf",
      type: "PDF",
      url: "",
      disciplineId: "disc-calc",
      discipline: { id: "disc-calc", name: "Cálculo I" },
    },
  ];

  // Matéria "Algoritmos" + tag de tipo "PDFs"
  const algPdfs = filterMaterials(materials, "", "PDFs", "disc-alg");
  assert.equal(algPdfs.length, 1);
  assert.equal(algPdfs[0].title, "Algoritmos - Slides.pdf");

  // Matéria "Algoritmos" + tag de tipo "Links"
  const algLinks = filterMaterials(materials, "", "Links", "disc-alg");
  assert.equal(algLinks.length, 1);
  assert.equal(algLinks[0].title, "Algoritmos - Grupo WhatsApp");

  // Matéria "Cálculo I" + tag de tipo "Links" (não possui links)
  const calcLinks = filterMaterials(materials, "", "Links", "disc-calc");
  assert.equal(calcLinks.length, 0);
});

test("RN10: filterMaterials busca por texto refinando dentro da matéria selecionada", () => {
  const materials = [
    {
      id: "1",
      title: "Capítulo 1 Introdução",
      type: "PDF",
      url: "",
      discipline: { name: "Algoritmos" },
    },
    {
      id: "2",
      title: "Capítulo 2 Grafos",
      type: "PDF",
      url: "",
      discipline: { name: "Algoritmos" },
    },
    {
      id: "3",
      title: "Capítulo 1 Funções",
      type: "PDF",
      url: "",
      discipline: { name: "Cálculo I" },
    },
  ];

  // Buscar "Capítulo 1" dentro da matéria "Algoritmos"
  const result = filterMaterials(materials, "Capítulo 1", "Todos", "Algoritmos");
  assert.equal(result.length, 1);
  assert.equal(result[0].title, "Capítulo 1 Introdução");
});

test("RN11: filterMaterials trata case-insensitivity de tags e valores 'todos' / 'all' sem esvaziar lista", () => {
  const materials = [
    { id: "1", title: "A.pdf", type: "PDF", discipline: { name: "Algoritmos" } },
    { id: "2", title: "B.docx", type: "DOCX", discipline: { name: "Cálculo I" } },
  ];

  assert.equal(filterMaterials(materials, "", "todos").length, 2);
  assert.equal(filterMaterials(materials, "", "TODOS").length, 2);
  assert.equal(filterMaterials(materials, "", "all").length, 2);
  assert.equal(filterMaterials(materials, "", "todas").length, 2);
  assert.equal(filterMaterials(materials, "", "   ").length, 2);
});

test("RN12: filterMaterials trata tags de tipo em minúsculas e novos formatos de documentos", () => {
  const materials = [
    { id: "1", title: "Relatório.xlsx", type: "XLSX" },
    { id: "2", title: "Apresentação.pptx", type: "PPTX" },
    { id: "3", title: "Notas.txt", type: "TXT" },
    { id: "4", title: "Livro.pdf", type: "PDF" },
    { id: "5", title: "Portal", type: "LINK", url: "https://example.com" },
  ];

  const docs = filterMaterials(materials, "", "documentos");
  assert.equal(docs.length, 3);
  assert.ok(docs.some((m) => m.title === "Relatório.xlsx"));
  assert.ok(docs.some((m) => m.title === "Apresentação.pptx"));
  assert.ok(docs.some((m) => m.title === "Notas.txt"));

  const pdfs = filterMaterials(materials, "", "pdfs");
  assert.equal(pdfs.length, 1);
  assert.equal(pdfs[0].title, "Livro.pdf");

  const links = filterMaterials(materials, "", "links");
  assert.equal(links.length, 1);
  assert.equal(links[0].title, "Portal");
});

test("RN13: filterMaterials lida com query nula/indefinida e resolve id via lista de disciplinas", () => {
  const materials = [
    {
      id: "1",
      title: "Exercícios 1.pdf",
      type: "PDF",
      disciplineId: "disc-alg",
      discipline: null, // disciplina não populada no objeto do material
    },
    {
      id: "2",
      title: "Exercícios 2.pdf",
      type: "PDF",
      disciplineId: "disc-calc",
      discipline: null,
    },
  ];

  const disciplines = [
    { id: "disc-alg", name: "Algoritmos" },
    { id: "disc-calc", name: "Cálculo I" },
  ];

  // Não deve lançar erro quando query é undefined
  const noError = filterMaterials(materials, undefined, "Todos", "all", disciplines);
  assert.equal(noError.length, 2);

  // Filtra por nome da disciplina mesmo quando o material só possui disciplineId
  const filteredByName = filterMaterials(materials, "", "Todos", "Algoritmos", disciplines);
  assert.equal(filteredByName.length, 1);
  assert.equal(filteredByName[0].id, "1");
});

test("RN14: ShortcutFormSchema valida atalhos com disciplineId opcional e rejeita dados inválidos", () => {
  // Atalho válido geral (sem disciplineId)
  const validGeneral = {
    name: "GitHub da Turma",
    link: "https://github.com/planejar-me",
  };
  const parsedGeneral = v.parse(ShortcutFormSchema, validGeneral);
  assert.equal(parsedGeneral.name, "GitHub da Turma");
  assert.equal(parsedGeneral.link, "https://github.com/planejar-me");
  assert.equal(parsedGeneral.disciplineId, undefined);

  // Atalho válido com disciplineId
  const validWithDiscipline = {
    name: "Notion de Algoritmos",
    link: "https://notion.so/algoritmos",
    disciplineId: "disc-alg-1",
  };
  const parsedDisc = v.parse(ShortcutFormSchema, validWithDiscipline);
  assert.equal(parsedDisc.name, "Notion de Algoritmos");
  assert.equal(parsedDisc.disciplineId, "disc-alg-1");

  // Atalho válido com disciplineId nulo
  const validWithNullDiscipline = {
    name: "Portal do Aluno",
    link: "https://portal.universidade.edu.br",
    disciplineId: null,
  };
  const parsedNull = v.parse(ShortcutFormSchema, validWithNullDiscipline);
  assert.equal(parsedNull.disciplineId, null);

  // Rejeita nome vazio
  assert.throws(() => {
    v.parse(ShortcutFormSchema, { name: "", link: "https://example.com" });
  });

  // Rejeita link vazio
  assert.throws(() => {
    v.parse(ShortcutFormSchema, { name: "Teste", link: "" });
  });

  // Rejeita link completamente inválido
  assert.throws(() => {
    v.parse(ShortcutFormSchema, { name: "Teste", link: "not a valid url ://" });
  });
});

test("RN15: filterMaterials busca por domínio/URL e título para links e atalhos rápidos", () => {
  const materials = [
    {
      id: "sh-1",
      title: "Repositório do Projeto",
      type: "SHORTCUT",
      url: "https://github.com/planejar-me/planejar-me",
      discipline: { name: "Engenharia de Software" },
    },
    {
      id: "sh-2",
      title: "Workspace da Turma",
      type: "SHORTCUT",
      url: "https://www.notion.so/workspace-planejarme",
      discipline: { name: "Algoritmos" },
    },
    {
      id: "sh-3",
      title: "Grupo Oficial",
      type: "LINK",
      url: "https://chat.whatsapp.com/invitation-xyz",
      discipline: null,
    },
  ];

  // Busca por domínio "github"
  const searchGithub = filterMaterials(materials, "github", "Todos");
  assert.equal(searchGithub.length, 1);
  assert.equal(searchGithub[0].id, "sh-1");

  // Busca por parte da URL "whatsapp"
  const searchWhatsapp = filterMaterials(materials, "whatsapp", "Todos");
  assert.equal(searchWhatsapp.length, 1);
  assert.equal(searchWhatsapp[0].id, "sh-3");

  // Busca por domínio "notion.so"
  const searchNotion = filterMaterials(materials, "notion.so", "Todos");
  assert.equal(searchNotion.length, 1);
  assert.equal(searchNotion[0].id, "sh-2");

  // Tag "Links" inclui materiais do tipo "SHORTCUT" e "LINK"
  const allLinks = filterMaterials(materials, "", "Links");
  assert.equal(allLinks.length, 3);
  assert.ok(allLinks.some((m) => m.type === "SHORTCUT"));
  assert.ok(allLinks.some((m) => m.type === "LINK"));
});

test("RN16: formatDomain extrai host limpo e filterMaterials filtra atalhos por disciplina", () => {
  // formatDomain extrai domínios corretamente
  assert.equal(formatDomain("https://github.com/facebook/react"), "github.com");
  assert.equal(formatDomain("https://www.notion.so/workspace"), "notion.so");
  assert.equal(formatDomain("http://localhost:3000/dashboard"), "localhost");
  assert.equal(formatDomain(""), "");
  assert.equal(formatDomain(null), "");
  assert.equal(formatDomain(undefined), "");

  // Filtragem de atalhos com disciplina vs Geral
  const shortcuts = [
    {
      id: "1",
      title: "Documentação React",
      type: "SHORTCUT",
      url: "https://react.dev",
      disciplineId: "disc-web",
      discipline: { id: "disc-web", name: "Desenvolvimento Web" },
    },
    {
      id: "2",
      title: "Portal Acadêmico",
      type: "SHORTCUT",
      url: "https://academico.edu.br",
      disciplineId: null,
      discipline: null,
    },
  ];

  const discWebFiltered = filterMaterials(shortcuts, "", "Todos", "disc-web");
  assert.equal(discWebFiltered.length, 1);
  assert.equal(discWebFiltered[0].id, "1");

  const allFiltered = filterMaterials(shortcuts, "", "Todos", "all");
  assert.equal(allFiltered.length, 2);
});

test("RN17: filterMaterials busca por 'Geral' / 'sem matéria' e por matéria mesmo sem discipline populado", () => {
  const materials = [
    {
      id: "sh-geral",
      title: "Portal do Aluno",
      type: "SHORTCUT",
      url: "https://portal.universidade.edu.br",
      disciplineId: null,
      discipline: null,
    },
    {
      id: "sh-disc",
      title: "Slides de Redes",
      type: "SHORTCUT",
      url: "https://drive.google.com/redes",
      disciplineId: "disc-redes",
      discipline: null, // sem objeto discipline embutido
    },
  ];

  const disciplines = [{ id: "disc-redes", name: "Redes de Computadores" }];

  // Busca por "geral" deve retornar o atalho sem disciplina
  const searchGeral = filterMaterials(materials, "geral", "Todos", "all", disciplines);
  assert.equal(searchGeral.length, 1);
  assert.equal(searchGeral[0].id, "sh-geral");

  // Busca por "sem matéria" deve retornar o atalho sem disciplina
  const searchSemMateria = filterMaterials(materials, "sem matéria", "Todos", "all", disciplines);
  assert.equal(searchSemMateria.length, 1);
  assert.equal(searchSemMateria[0].id, "sh-geral");

  // Busca pelo nome da disciplina deve encontrar mesmo sem relation no objeto do material
  const searchRedes = filterMaterials(materials, "redes", "Todos", "all", disciplines);
  assert.equal(searchRedes.length, 1);
  assert.equal(searchRedes[0].id, "sh-disc");
});

test("RN18: filterMaterials suporta dropdown/filtro por 'general' e 'geral' isolando atalhos gerais", () => {
  const materials = [
    {
      id: "sh-geral",
      title: "GitHub Pessoal",
      type: "SHORTCUT",
      url: "https://github.com",
      disciplineId: null,
      discipline: null,
    },
    {
      id: "sh-calculo",
      title: "Geogebra",
      type: "SHORTCUT",
      url: "https://geogebra.org",
      disciplineId: "disc-calc",
      discipline: { id: "disc-calc", name: "Cálculo" },
    },
  ];

  const disciplines = [{ id: "disc-calc", name: "Cálculo" }];

  // Filtrando por "general"
  const filterGeneral = filterMaterials(materials, "", "Todos", "general", disciplines);
  assert.equal(filterGeneral.length, 1);
  assert.equal(filterGeneral[0].id, "sh-geral");

  // Filtrando por "geral"
  const filterGeral = filterMaterials(materials, "", "Todos", "geral", disciplines);
  assert.equal(filterGeral.length, 1);
  assert.equal(filterGeral[0].id, "sh-geral");

  // Filtrando pela disciplina específica
  const filterCalc = filterMaterials(materials, "", "Todos", "disc-calc", disciplines);
  assert.equal(filterCalc.length, 1);
  assert.equal(filterCalc[0].id, "sh-calculo");
});

test("RN19: formatDomain com portas, caminhos, localhost, query strings e normalização de URLs", () => {
  assert.equal(formatDomain("http://localhost:3000/dashboard/arquivos"), "localhost");
  assert.equal(formatDomain("https://sub.domain.co.uk:8080/path?query=1#hash"), "sub.domain.co.uk");
  assert.equal(formatDomain("github.com/planejar-me/planejar-me"), "github.com");
  assert.equal(formatDomain("www.notion.so/workspace"), "notion.so");
  assert.equal(formatDomain("   "), "");
  assert.equal(formatDomain(undefined), "");
  assert.equal(formatDomain(null), "");
});



