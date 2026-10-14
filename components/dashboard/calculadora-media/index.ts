import { AvaliacoesTable } from "./avaliacoes-table";
import { CalculadoraMediaSearch } from "./discipline-search";
import { FinalGradeCard } from "./final-grade-card";
import { HistoryCard } from "./history-card";
import { SummaryCard } from "./summary-card";
import { CalculadoraMediaRoot } from "./context";

export const CalculadoraMedia = {
  Root: CalculadoraMediaRoot,
  Search: CalculadoraMediaSearch,
  Table: AvaliacoesTable,
  Summary: SummaryCard,
  History: HistoryCard,
  FinalGrade: FinalGradeCard,
};
