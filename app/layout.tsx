import { SITE_URL } from "@/lib/site";
import { SkyCanvas } from "@/components/ui/sky-shader";
import { Toaster } from "@/components/ui/toast";
import { CookieBanner } from "@/components/analytics/cookie-banner";
import { PostHogProvider } from "@/components/analytics/posthog-provider";
import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const skyClock = `(function(){var h=new Date().getHours();document.documentElement.dataset.sky=h>=5&&h<12?"manha":h>=18||h<5?"noite":"tarde"})()`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Planejar.me", template: "%s | Planejar.me" },
  description:
    "Disciplinas, notas, faltas, prazos e materiais do semestre, com o que vence hoje primeiro.",
  applicationName: "Planejar.me",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${figtree.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skyClock }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <PostHogProvider />
        <CookieBanner />
      </body>
      <SkyCanvas />
      <Toaster />
    </html>
  );
}
