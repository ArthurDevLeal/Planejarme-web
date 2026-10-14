import { markAccountConfigured } from "@/lib/auth/account-config";
import { IconArrowLeft, IconArrowRight, IconPlayerSkipForward } from "@tabler/icons-react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "../ui/button";

interface FooterProps {
  actionLabel?: string;
  showSkip?: boolean;
  action?: ReactNode;
  actionType?: "button" | "submit";
  onBack?: () => void;
  onSkip?: () => void;
  onAction?: () => void;
}

export default function Footer({
  actionLabel = "Avançar etapa",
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
    markAccountConfigured();
    router.push("/dashboard/visao-hoje");
  }

  function handleAction() {
    if (onAction) return onAction();
    if (Number.isInteger(currentStep) && currentStep < 3) return router.push(`/steps/${currentStep + 1}`);
    markAccountConfigured();
    router.push("/dashboard/visao-hoje");
  }

  return (
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Button
        type="button"
        variant="outline"
        onClick={handleBack}
        className="min-h-11 h-auto flex-1 gap-2 py-2 text-muted-foreground"
      >
        <IconArrowLeft className="size-3.5" />
        Voltar
      </Button>
      {showSkip && (
        <Button
          type="button"
          variant="outline"
          onClick={handleSkip}
          className="min-h-11 h-auto flex-1 gap-2 py-2 text-muted-foreground"
        >
          <IconPlayerSkipForward className="size-3.5" />
          Pular configuração
        </Button>
      )}
      {action ?? (
        <Button
          type={actionType}
          onClick={actionType === "button" ? handleAction : undefined}
          className="min-h-11 h-auto flex-1 gap-2 py-2"
        >
          {actionLabel}
          <IconArrowRight className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
