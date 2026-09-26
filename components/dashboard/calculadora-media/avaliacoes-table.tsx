"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { IconPlusFilled, IconTrashFilled } from "@tabler/icons-react";

type StatusAvaliacao = "confirmada" | "pendente" | "simulada";

interface Avaliacao {
  id: string;
  nome: string;
  peso: number; // em pontos, ex: 4.0
  pesoPercent: number; // em %, ex: 40
  nota: number;
  status: StatusAvaliacao;
}

const statusMap: Record<
  StatusAvaliacao,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  confirmada: { label: "Confirmada", variant: "default" },
  pendente: { label: "Pendente", variant: "secondary" },
  simulada: { label: "Simulada", variant: "outline" },
};

const dadosIniciais: Avaliacao[] = [
  {
    id: "1",
    nome: "Prova 1 (P1)",
    peso: 4.0,
    pesoPercent: 40,
    nota: 8.0,
    status: "confirmada",
  },
  {
    id: "2",
    nome: "Prova 2 (P2)",
    peso: 3.0,
    pesoPercent: 30,
    nota: 7.5,
    status: "pendente",
  },
  {
    id: "3",
    nome: "Trabalho Final",
    peso: 3.0,
    pesoPercent: 30,
    nota: 0,
    status: "simulada",
  },
];

export function AvaliacoesTable() {
  const [avaliacoes, setAvaliacoes] = React.useState<Avaliacao[]>(dadosIniciais);

  function handleAdicionarProva() {
    const novaProva: Avaliacao = {
      id: crypto.randomUUID(),
      nome: `Prova ${avaliacoes.length + 1}`,
      peso: 0,
      pesoPercent: 0,
      nota: 0,
      status: "simulada",
    };
    setAvaliacoes((prev) => [...prev, novaProva]);
  }

  function handleRemover(id: string) {
    setAvaliacoes((prev) => prev.filter((a) => a.id !== id));
  }

  function handleEditarNota(id: string, nota: number) {
    setAvaliacoes((prev) => prev.map((a) => (a.id === id ? { ...a, nota } : a)));
  }

  function handleEditarPeso(id: string, pesoPercent: number) {
    setAvaliacoes((prev) =>
      prev.map((a) => (a.id === id ? { ...a, pesoPercent, peso: (pesoPercent / 100) * 10 } : a)),
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Avaliação</TableHead>
              <TableHead>Peso</TableHead>
              <TableHead>Nota</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[60px] text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {avaliacoes.length ? (
              avaliacoes.map((avaliacao) => (
                <TableRow key={avaliacao.id}>
                  <TableCell className="font-medium">{avaliacao.nome}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Input
                        type="number"
                        step="0.1"
                        value={avaliacao.pesoPercent}
                        onChange={(e) => handleEditarPeso(avaliacao.id, Number(e.target.value))}
                        className="h-8 w-16"
                      />
                      <span className="text-xs text-muted-foreground">% ({avaliacao.peso.toFixed(1)})</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      step="0.1"
                      min={0}
                      max={10}
                      value={avaliacao.nota}
                      onChange={(e) => handleEditarNota(avaliacao.id, Number(e.target.value))}
                      className="h-8 w-16"
                    />
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusMap[avaliacao.status].variant}>
                      {statusMap[avaliacao.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="icon"
                      className="h-8 w-8 bg-destructive/30 text-destructive"
                      onClick={() => handleRemover(avaliacao.id)}
                    >
                      <IconTrashFilled className="h-4 w-4" />
                      <span className="sr-only">Remover</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  Nenhuma avaliação cadastrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Button  className="w-fit" onClick={handleAdicionarProva}>
        <IconPlusFilled className="h-4 w-4" />
        Adicionar prova na simulação
      </Button>
    </div>
  );
}
