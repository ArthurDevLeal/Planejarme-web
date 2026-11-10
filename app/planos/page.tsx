import { Suspense } from "react";
import { PlanChoice } from "@/components/onboarding/plan-choice";

export const metadata = { title: "Escolha seu plano" };

export default function PlanosPage() {
  // useSearchParams precisa de Suspense para o build estático.
  return (
    <Suspense>
      <PlanChoice />
    </Suspense>
  );
}
