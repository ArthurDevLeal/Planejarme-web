"use client";

import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconRefresh } from "@tabler/icons-react";

const disciplines = [
  { value: "calculo-1", label: "Cálculo I" },
  { value: "fisica-aplicada", label: "Física Aplicada" },
  { value: "algoritmos", label: "Algoritmos" },
];

const inboxItems = Array.from({ length: 5 }, (_, index) => ({
  id: index,
  title: "PDF_Resumo_Aula_Grafos.pdf",
  description: "Capturado em 18 de outubro de 2023 · via WhatssApp (+55 11 99999-9999)",
}));

export default function InboxPage() {
  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header
        headerTitle="Caixa de entrada"
        message="Associe os conteúdos capturados pelo bot do WhatsApp às suas respectivas disciplinas"
        Actions={
          <>
            <Button size="lg" className="h-12">
              <IconRefresh /> Atualizar
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-5">
        {inboxItems.map((item) => (
          <Dashboard.Arquivos.Inbox.Card
            key={item.id}
            title={item.title}
            description={item.description}
            disciplines={disciplines}
            onDiscard={() => {}}
          />
        ))}
      </div>
    </div>
  );
}
