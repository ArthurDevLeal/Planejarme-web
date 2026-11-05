import { Preview } from "@/components/steps/preview";
import { Progress } from "@/components/steps/progress";
import { WizardProvider } from "@/components/steps/wizard-context";
import { Logo } from "@/components/ui/logo";
import { SmoothBox } from "@/components/ui/smooth-box";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <WizardProvider>
      <div className="flex min-h-dvh w-full p-2 sm:p-3 lg:p-4">
        <SmoothBox
          radius={32}
          lift
          className="flex w-full min-w-0 flex-1"
          boxClassName="w-full"
          innerClassName="grid w-full gap-2 p-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
        >
          <main className="flex min-w-0 flex-col gap-8 px-4 py-5 sm:px-8 lg:px-10 lg:py-8 xl:px-16">
            <Logo size="xs" variant="compact" />
            <Progress />
            {children}
          </main>
          <Preview />
        </SmoothBox>
      </div>
    </WizardProvider>
  );
}
