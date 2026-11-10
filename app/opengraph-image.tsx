import { ImageResponse } from "next/og";

export const alt = "Planejar.me: notas, faltas e prazos da faculdade em um lugar só";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Imagem de compartilhamento gerada no servidor: o céu da tarde do app com a manchete.
// Provisória: se houver uma arte própria, salve como app/opengraph-image.png e apague este arquivo (ASSETS-NEEDED.md).
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "white",
          background: "linear-gradient(160deg, #6FA4FF 0%, #2F6BFF 45%, #10308F 100%)",
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 700 }}>Planejar.me</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.04, letterSpacing: -3, maxWidth: 980 }}>Notas, faltas e prazos da faculdade em um lugar só.</div>
          <div style={{ fontSize: 32, opacity: 0.9 }}>Com o que vence hoje primeiro, e quanto falta para passar.</div>
        </div>
      </div>
    ),
    size,
  );
}
