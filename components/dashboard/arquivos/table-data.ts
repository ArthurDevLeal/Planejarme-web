export interface Documento {
  id: string;
  nome: string;
  disciplina: string;
  tamanho: string;
  enviadoEm: string;
  url?: string;
}

export const dadosIniciais: Documento[] = [
  {
    id: "1",
    nome: "Ebook_Capitulo_1_Grafos.pdf",
    disciplina: "Algoritmos",
    tamanho: "2.4 MB",
    enviadoEm: "10 set 2026",
  },
  {
    id: "2",
    nome: "Roteiro_Laboratorio.docx",
    disciplina: "Física Aplicada",
    tamanho: "850 KB",
    enviadoEm: "8 set 2026",
  },
  {
    id: "3",
    nome: "Lista_Exercicios_Resolvidos.pdf",
    disciplina: "Cálculo I",
    tamanho: "5.1 MB",
    enviadoEm: "1 set 2026",
  },
];
