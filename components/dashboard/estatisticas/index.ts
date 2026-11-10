import { StatisticsRoot } from "./root";
import { StatisticsActions } from "./actions";
import { StatisticsContent } from "./content";
import {
  IndicatorCards,
  PerformanceCard,
  AbsencesCard,
  InsightsCard,
} from "./cards";
import { AveragesCard, DeliveriesCard, EvolutionCard } from "./charts";

export const Estatisticas = {
  Root: StatisticsRoot,
  Actions: StatisticsActions,
  Content: StatisticsContent,
  Indicators: IndicatorCards,
  Performance: PerformanceCard,
  Absences: AbsencesCard,
  Evolution: EvolutionCard,
  Averages: AveragesCard,
  Deliveries: DeliveriesCard,
  Insights: InsightsCard,
};
