"use client";
import { Steps } from "@/components/steps";

export default function Step3() {
  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <Steps.Header
        title="Atalhos Iniciais (Opcional)"
        description="Cole os atalhos que você mais usa (WhatsApp da turma, Google Drive, Moodle ou Teams)"
      />
      <Steps.ShortcutBoard />
    </div>
  );
}
