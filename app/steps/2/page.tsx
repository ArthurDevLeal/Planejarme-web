"use client";
import { Steps } from "@/components/steps";

export default function Step1() {
  return (
    <div className="flex min-h-full w-full flex-1 flex-col gap-10">
      <Steps.Header
        title="Cadastro de disciplinas"
        description="Cadastre rapidamente suas disciplinas para montar seu semestre!"
      />
      <div className="flex min-h-0 w-full flex-1 items-stretch justify-between gap-12">
        <Steps.DisciplineBoard />
        <Steps.Step />
      </div>
    </div>
  );
}
