import { AuroraBackground } from "@/components/ui/aurora-background";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden p-4">
      <AuroraBackground />
      <div className="relative z-10 w-full min-w-0 max-w-105">{children}</div>
    </div>
  );
}
