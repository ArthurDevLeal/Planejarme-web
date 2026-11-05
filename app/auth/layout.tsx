import { Logo } from "@/components/ui/logo";
import { SkySplit } from "@/components/ui/sky-shader";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <SkySplit>
      <main className="flex min-w-0 flex-col px-4 py-5 sm:px-8 lg:px-10 lg:py-6 xl:px-16">
        <Logo size="xs" variant="compact" className="hidden lg:flex" />
        <div className="flex flex-1 items-center justify-center py-6">{children}</div>
      </main>
    </SkySplit>
  );
}
