import { AuroraBackground } from "@/components/ui/auroraBackground";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden p-4">
      <AuroraBackground />
      <div className="relative z-10">{children}</div>
    </div>
  );
}