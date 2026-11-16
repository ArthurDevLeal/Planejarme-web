import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import * as v from "valibot";
import { routes } from "@/api/routes";
import { wrappedCards } from "@/lib/wrapped";
import { wrappedSchema } from "@/schemas/dashboard/wrapped-schema";

const SIZE = { width: 1080, height: 1920 };
const responseSchema = v.object({ data: wrappedSchema });

type Font = { name: string; data: ArrayBuffer; weight: 500 | 700; style: "normal" };

// next/font só gera woff2, que o ImageResponse não lê: busca o TTF da Figtree uma vez por processo.
// shortcut: depende do Google Fonts no ar; sem ele, o PNG sai na fonte padrão. Trocar por um .ttf no repositório se isso incomodar.
let figtree: Promise<Font[]> | null = null;
function loadFigtree() {
  figtree ??= (async () => {
    const css = await fetch("https://fonts.googleapis.com/css2?family=Figtree:wght@500;700").then((res) => res.text());
    const faces = [...css.matchAll(/font-weight:\s*(\d+);[^}]*?src:\s*url\(([^)]+)\)\s*format\('truetype'\)/g)];
    return Promise.all(faces.map(async ([, weight, url]) => ({
      name: "Figtree",
      data: await fetch(url).then((res) => res.arrayBuffer()),
      weight: Number(weight) as 500 | 700,
      style: "normal" as const,
    })));
  })().catch(() => {
    figtree = null;
    return [];
  });
  return figtree;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ semesterId: string; card: string }> }) {
  const { semesterId, card: cardId } = await params;
  const token = request.cookies.get("auth_token")?.value;
  if (!token) return new Response("Sessão expirada.", { status: 401 });

  const base = (process.env.NEXT_PUBLIC_API_URL || request.nextUrl.origin).trim().replace(/\/+$/, "");
  const [res, fonts] = await Promise.all([
    fetch(`${base}${routes.semesters.wrapped(semesterId)}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
    loadFigtree(),
  ]);
  if (!res.ok) return new Response("Não foi possível carregar a retrospectiva.", { status: res.status === 401 || res.status === 404 ? res.status : 502 });
  const parsed = v.safeParse(responseSchema, await res.json().catch(() => null));
  if (!parsed.success) return new Response("Resposta inválida da API.", { status: 502 });

  const card = wrappedCards(parsed.output.data).find((item) => item.id === cardId);
  if (!card) return new Response("Cartão sem dados.", { status: 404 });

  const closing = card.id === "fechamento";
  const valueSize = card.id === "abertura" ? 150 : (card.value?.length ?? 0) <= 4 ? 340 : 220;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "120px 96px",
          color: "white",
          fontFamily: "Figtree",
          // O shader não roda aqui: fica o céu do cartão em degradê simples, escuro embaixo como no app.
          background: `linear-gradient(180deg, ${card.sky.colors[0]}, ${card.sky.back})`,
        }}
      >
        <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>
          {!closing && <Wordmark />}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          {closing && <div style={{ display: "flex", fontSize: 110, fontWeight: 700, letterSpacing: -4, marginBottom: 40 }}><Wordmark /></div>}
          {card.value && (
            <div style={{ fontSize: valueSize, fontWeight: 700, lineHeight: 1, letterSpacing: valueSize * -0.04 }}>{card.value}</div>
          )}
          <div style={{ fontSize: 60, fontWeight: 500, lineHeight: 1.25, maxWidth: 860, opacity: 0.92 }}>{card.text}</div>
        </div>
        <div style={{ fontSize: 40, fontWeight: 500, opacity: 0.8 }}>planejar.me</div>
      </div>
    ),
    {
      ...SIZE,
      fonts,
      headers: { "Cache-Control": "private, no-store", "Content-Disposition": `inline; filename="planejar-me-${card.id}.png"` },
    },
  );
}

function Wordmark() {
  return (
    <div style={{ display: "flex" }}>
      Planejar<span style={{ opacity: 0.7 }}>me</span>
    </div>
  );
}
