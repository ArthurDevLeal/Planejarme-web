export type StatusAvaliacao = "confirmada" | "pendente" | "simulada";

export interface Avaliacao {
  id: string;
  nome: string;
  peso: number; // em pontos, ex: 4.0
  pesoPercent: number; // em %, ex: 40
  nota: number;
  status: StatusAvaliacao;
}

export const dadosIniciais: Avaliacao[] = [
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
