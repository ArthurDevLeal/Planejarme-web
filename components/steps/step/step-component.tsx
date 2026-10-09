"use client";
import { usePathname } from "next/navigation";
import { Step } from ".";

export default function StepComponent() {
  const pathname = usePathname();
  const routeName = pathname.split("/").filter(Boolean).at(-1);
  const stepNumber = Number(routeName);
  const activeStep = Number.isInteger(stepNumber) ? Math.max(stepNumber - 1, 0) : 0;
  return (
    <Step.Root activeStep={activeStep} className="w-full shrink-0 lg:w-fit">
      <Step.Item>
        <Step.Label>Dados iniciais</Step.Label>
        <Step.Indicator>1</Step.Indicator>
        <Step.Connector />
      </Step.Item>
      <Step.Item>
        <Step.Label>Cadastro de disciplinas</Step.Label>
        <Step.Indicator>2</Step.Indicator>
        <Step.Connector />
      </Step.Item>
      <Step.Item>
        <Step.Label>Atalhos iniciais</Step.Label>
        <Step.Indicator>3</Step.Indicator>
        <Step.Connector />
      </Step.Item>
    </Step.Root>
  );
}
