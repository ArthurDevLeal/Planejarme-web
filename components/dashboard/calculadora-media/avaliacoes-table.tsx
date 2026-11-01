"use client";

import * as React from "react";
import {
  dadosIniciais,
  type Avaliacao,
  type StatusAvaliacao,
} from "./table-data";
import { useCalculadoraMedia } from "./context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IconAlertTriangle, IconPlusFilled, IconTrashFilled } from "@tabler/icons-react";

const statusMap: Record<
  StatusAvaliacao,
  {
    label: string;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  confirmada: { label: "Confirmada", variant: "default" },
  pendente: { label: "Pendente", variant: "secondary" },
  simulada: { label: "Simulada", variant: "outline" },
};

export function AvaliacoesTable() {
  const calc = useCalculadoraMedia();

  // Fallback local se usado fora do contexto
  const [localAvaliacoes, setLocalAvaliacoes] =
    React.useState<Avaliacao[]>(dadosIniciais);

  const isContextActive = Boolean(calc);
  const avaliacoes = calc ? calc.evaluations : localAvaliacoes;
  const isDisciplineSelected = Boolean(calc?.selectedDisciplineId);
  const showWeightWarning =
    calc?.tipo === "ponderado" && avaliacoes.length > 0 && calc.weightPlanStatus !== "complete";
  const totalPercent = calc ? Number(calc.totalWeightPercent.toFixed(1)).toLocaleString("pt-BR") : "";

  function handleAdicionar() {
    if (calc) {
      calc.handleAdicionarProva();
    } else {
      const novaProva: Avaliacao = {
        id: crypto.randomUUID(),
        nome: `Prova ${localAvaliacoes.length + 1}`,
        peso: 0,
        pesoPercent: 0,
        nota: 0,
        status: "simulada",
      };
      setLocalAvaliacoes((prev) => [...prev, novaProva]);
    }
  }

  function handleRemover(id: string) {
    if (calc) {
      calc.handleRemover(id);
    } else {
      setLocalAvaliacoes((prev) => prev.filter((a) => a.id !== id));
    }
  }

  function handleEditarNota(id: string, nota: number) {
    if (calc) {
      calc.handleEditarNota(id, nota);
    } else {
      setLocalAvaliacoes((prev) =>
        prev.map((a) => (a.id === id ? { ...a, nota } : a)),
      );
    }
  }

  function handleEditarPeso(id: string, pesoPercent: number) {
    if (calc) {
      calc.handleEditarPeso(id, pesoPercent);
    } else {
      setLocalAvaliacoes((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, pesoPercent, peso: (pesoPercent / 100) * 10 }
            : a,
        ),
      );
    }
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
              <TableHead className="w-15 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isContextActive && !isDisciplineSelected ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  Selecione uma matéria acima para visualizar as avaliações.
                </TableCell>
              </TableRow>
            ) : avaliacoes.length ? (
              avaliacoes.map((avaliacao) => (
                <TableRow key={avaliacao.id}>
                  <TableCell className="font-medium">
                    {avaliacao.nome}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Input
                        type="number"
                        step="0.1"
                        min={0}
                        max={100}
                        value={avaliacao.pesoPercent}
                        onChange={(e) =>
                          handleEditarPeso(
                            avaliacao.id,
                            parseFloat(e.target.value) || 0,
                          )
                        }
                        className="h-8 w-16"
                        aria-label={`Peso percentual de ${avaliacao.nome}`}
                      />
                      <span className="text-xs text-muted-foreground">
                        % ({avaliacao.peso.toFixed(1)})
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      step="0.1"
                      min={0}
                      max={10}
                      value={avaliacao.nota ?? ""}
                      placeholder="—"
                      onChange={(e) =>
                        handleEditarNota(
                          avaliacao.id,
                          e.target.value === ""
                            ? 0
                            : parseFloat(e.target.value) || 0,
                        )
                      }
                      className="h-8 w-16"
                      aria-label={`Nota de ${avaliacao.nome}`}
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
                      className="h-8 w-8 bg-destructive/30 text-destructive hover:bg-destructive/40"
                      onClick={() => handleRemover(avaliacao.id)}
                      aria-label={`Remover ${avaliacao.nome}`}
                    >
                      <IconTrashFilled className="h-4 w-4" />
                      <span className="sr-only">Remover</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  Nenhuma avaliação cadastrada para esta disciplina.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {showWeightWarning && (
        <p role="status" className="flex items-start gap-2 text-xs text-muted-foreground">
          <IconAlertTriangle className="mt-px h-4 w-4 shrink-0 text-orange-400" aria-hidden />
          {calc?.weightPlanStatus === "incomplete"
            ? `Os pesos somam ${totalPercent}%. Complete até 100% para a média ponderada ficar correta.`
            : `Os pesos somam ${totalPercent}%, acima de 100%. Diminua algum peso para a média ponderada ficar correta.`}
        </p>
      )}

      <Button
        className="w-fit"
        onClick={handleAdicionar}
        disabled={isContextActive && !isDisciplineSelected}
      >
        <IconPlusFilled className="h-4 w-4" />
        Adicionar prova na simulação
      </Button>
    </div>
  );
}
