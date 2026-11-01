import { Toaster } from "@/components/ui/toast";
import type { Metadata } from "next";
import { Figtree, Raleway } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const jakarta = Raleway({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Planejar.me", template: "%s | Planejar.me" },
  description:
    "Disciplinas, notas, faltas, prazos e materiais do semestre em um só lugar, com o que importa hoje em primeiro lugar.",
  applicationName: "Planejar.me",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${figtree.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
      <Toaster />
    </html>
  );
}
