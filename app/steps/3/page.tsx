"use client";
import { Steps } from "@/components/steps";

export default function Step3() {
  return (
    <div className="flex min-h-full w-full flex-1 flex-col gap-10">
      <Steps.Header
        title="Atalhos Iniciais (Opcional)"
        description="Cole os atalhos que você mais usa (WhatsApp da turma, Google Drive, Moodle ou Teams)"
      />
      <div className="flex min-h-0 w-full flex-1 flex-col-reverse gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
        <Steps.ShortcutBoard />
        <Steps.Step />
      </div>
    </div>
  );
}
