import { StatisticsRoot } from "./root";
import { StatisticsActions } from "./actions";
import { StatisticsContent } from "./content";
import {
  IndicatorCards,
  PerformanceCard,
  AbsencesCard,
  EvolutionCard,
  InsightsCard,
} from "./cards";

export const Estatisticas = {
  Root: StatisticsRoot,
  Actions: StatisticsActions,
  Content: StatisticsContent,
  Indicators: IndicatorCards,
  Performance: PerformanceCard,
  Absences: AbsencesCard,
  Evolution: EvolutionCard,
  Insights: InsightsCard,
};
