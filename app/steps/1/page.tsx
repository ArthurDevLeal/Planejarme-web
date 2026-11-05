"use client";
import { Steps } from "@/components/steps";

export default function Step1() {
  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <Steps.Header
        title="Configuração inicial"
        description="Uma simples configuração para poder começar a utilizar nossa plataforma de estudos!"
      />
      <Steps.Step1Form />
    </div>
  );
}
