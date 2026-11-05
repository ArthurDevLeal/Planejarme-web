"use client";
import { Steps } from "@/components/steps";

export default function Step1() {
  return (
    <div className="flex w-full flex-1 flex-col gap-6">
      <Steps.Header
        title="Cadastro de disciplinas"
        description="Cadastre rapidamente suas disciplinas para montar seu semestre!"
      />
      <Steps.DisciplineBoard />
    </div>
  );
}
