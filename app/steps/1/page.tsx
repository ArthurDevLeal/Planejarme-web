"use client";
import { Steps } from "@/components/steps";

export default function Step1() {
  return (
    <div className="flex min-h-full w-full flex-1 flex-col gap-10">
      <Steps.Header
        title="Configuração inicial"
        description="Uma simples configuração para poder começar a utilizar nossa plataforma de estudos!"
      />
      <div className="flex min-h-0 w-full flex-1 flex-col-reverse gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
        <Steps.Step1Form />
        <Steps.Step />
      </div>
    </div>
  );
}
