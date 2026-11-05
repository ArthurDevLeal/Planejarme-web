import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "../ui/button";

interface FooterProps {
  showSkip?: boolean;
  action?: ReactNode;
  actionType?: "button" | "submit";
  onBack?: () => void;
  onSkip?: () => void;
  onAction?: () => void;
}

export default function Footer({
  showSkip = true,
  action,
  actionType = "button",
  onBack,
  onSkip,
  onAction,
}: FooterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const currentStep = Number(pathname.split("/").filter(Boolean).at(-1));

  function handleBack() {
    if (onBack) return onBack();
    if (Number.isInteger(currentStep) && currentStep > 1) return router.push(`/steps/${currentStep - 1}`);
    router.back();
  }

  function handleSkip() {
    if (onSkip) return onSkip();
    router.push("/steps/3");
  }

  function handleAction() {
    if (onAction) return onAction();
    router.push(`/steps/${currentStep + 1}`);
  }

  return (
    <div className="mt-auto flex flex-col gap-2 pt-6 sm:flex-row sm:items-center">
      <Button type="button" variant="ghost" onClick={handleBack} className="px-4 text-muted-foreground">
        <IconArrowLeft className="size-4" />
        Voltar
      </Button>
      {showSkip && (
        <Button type="button" variant="ghost" onClick={handleSkip} className="px-4 text-muted-foreground">
          Pular configuração
        </Button>
      )}
      {action ?? (
        <Button
          type={actionType}
          onClick={actionType === "button" ? handleAction : undefined}
          className="px-6 sm:ml-auto"
        >
          Avançar etapa
          <IconArrowRight className="size-4 transition-transform group-hover/button:translate-x-0.5" />
        </Button>
      )}
    </div>
  );
}
