// Captura os prints da landing a partir do app real, com a conta de exemplo
// (planejarme-api/scripts/landing-demo-seed.ts). Precisa do web em :3000, da API em :3001 e do Edge instalado.
// Uso: LANDING_DEMO_PASSWORD=... node scripts/capture-landing.mjs
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const WEB = "http://localhost:3000";
const API = "http://localhost:3001";
const EDGE = process.env.EDGE_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const OUT = path.resolve("public/landing");
const PORT = 9333;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const login = await fetch(`${API}/auth/signin`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "demo-landing@planejarme.invalid", password: process.env.LANDING_DEMO_PASSWORD }),
}).then((response) => response.json());
const token = login.data?.token;
if (!token) throw new Error(`Login da conta de exemplo falhou: ${login.message}`);
const disciplines = await fetch(`${API}/disciplines/user/me`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json());
const calculo = disciplines.data.find((item) => item.name === "Cálculo II");

const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(path.join(tmpdir(), "landing-"))}`, "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
try {
  let version;
  for (let attempt = 0; !version && attempt < 40; attempt++) {
    await sleep(250);
    version = await fetch(`http://127.0.0.1:${PORT}/json/version`).then((r) => r.json()).catch(() => null);
  }
  if (!version) throw new Error("O Edge não abriu a porta de depuração.");
  const socket = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let nextId = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const pending = waiting.get(message.id);
    if (!pending) return;
    waiting.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      waiting.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const page = (method, params) => send(method, params, sessionId);
  await page("Page.enable");
  await page("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await page("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  // Céu da tarde em todas as capturas, seja qual for a hora em que o script roda; e sem o selo do Next em dev.
  await page("Page.addScriptToEvaluateOnNewDocument", {
    source: `Date.prototype.getHours = () => 14; addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "nextjs-portal{display:none!important}"; document.head.append(s); });`,
  });
  for (const [name, value] of [["auth_token", token], ["account_configured", "true"]]) {
    await page("Network.setCookie", { name, value, url: WEB });
  }

  mkdirSync(OUT, { recursive: true });
  const only = process.env.CAPTURE_ONLY?.split(",");
  const shots = [
    ["visao-hoje", "/dashboard/visao-hoje"],
    ["calendario", "/dashboard/tarefas/calendario"],
    ["faltas", "/dashboard/faltas"],
    ["arquivos", "/dashboard/arquivos"],
    ["disciplina", `/dashboard/disciplinas/${calculo.id}`],
    ["estatisticas", "/dashboard/estatisticas"],
    ["calculadora", "/dashboard/calculadora-media"],
  ].filter(([name]) => !only || only.includes(name));
  for (const [name, route] of shots) {
    await page("Page.navigate", { url: WEB + route });
    await sleep(Number(process.env.CAPTURE_WAIT_MS ?? 9000));
    const shoot = async (file) => {
      const { data } = await page("Page.captureScreenshot", { format: "webp", quality: 88 });
      writeFileSync(path.join(OUT, `${file}.webp`), Buffer.from(data, "base64"));
      console.log("capturado", file);
    };
    await shoot(name);
    if (name === "visao-hoje") {
      // Segunda captura da mesma tela, rolada até as tarefas: é a imagem da seção da noite.
      await page("Runtime.evaluate", { expression: `document.querySelector("[data-dashboard-scroll]").scrollTop = 560` });
      await sleep(1200);
      await shoot("visao-hoje-tarefas");
    }
  }
  socket.close();
} finally {
  edge.kill();
}
