import assert from "node:assert/strict";
import { test } from "node:test";
import { statisticsPeriods, type StatisticsPeriod } from "./data";
import {
  absenceStatus,
  absenceUse,
  buildStatisticsCsv,
  evolution,
  insights,
  summarize,
} from "./calculations";

const current = statisticsPeriods[0];
test("indicadores utilizam as mesmas disciplinas e entregas", () => {
  const s = summarize(current);
  assert.equal(s.cr, 1930 / 260);
  assert.equal(s.frequency, (1 - 29.6 / 260) * 100);
  assert.equal(s.punctuality, (12 / 14) * 100);
  assert.equal(s.safePercent, 50);
  assert.deepEqual([s.safe, s.attention, s.critical, s.limit], [2, 1, 1, 65]);
});
test("ausência de dados não é convertida em zero", () => {
  const empty: StatisticsPeriod = {
    ...current,
    subjects: [],
    deliveries: {
      onTime: 0,
      late: 0,
      previousWeek: { onTime: 0, late: 0 },
      currentWeek: { onTime: 0, late: 0 },
    },
  };
  const summary = summarize(empty);
  for (const field of [
    summary.cr,
    summary.frequency,
    summary.punctuality,
    summary.safePercent,
  ])
    assert.equal(field, null);
  assert.deepEqual(insights(empty), []);
  const absentGrade = {
    ...current,
    subjects: [{ ...current.subjects[0], average: null }],
  };
  assert.equal(summarize(absentGrade).cr, null);
  assert.equal(evolution(current)[1].grades[1], null);
});
test("limiares de faltas e bases indisponíveis", () => {
  const subject = current.subjects[0];
  for (const [hours, expected] of [
    [5.99, "Seguro"],
    [6, "Atenção"],
    [8.99, "Atenção"],
    [9, "Crítico"],
  ] as const)
    assert.equal(
      absenceStatus({ ...subject, absenceHours: hours, absenceLimit: 10 }),
      expected,
    );
  assert.equal(absenceUse({ ...subject, absenceLimit: 0 }), null);
  assert.equal(absenceStatus({ ...subject, absenceLimit: 0 }), "Sem dados");
});
test("períodos, pesos e médias demonstrativos são consistentes", () => {
  for (const period of statisticsPeriods)
    for (const subject of period.subjects) {
      assert.equal(
        subject.assessments.reduce((sum, a) => sum + a.weight, 0),
        1,
      );
      const evaluated = subject.assessments.filter((a) => a.grade !== null);
      const weight = evaluated.reduce((sum, a) => sum + a.weight, 0);
      assert.ok(
        Math.abs(
          evaluated.reduce((sum, a) => sum + a.grade! * a.weight, 0) / weight -
            subject.average!,
        ) < 1e-10,
      );
      if (subject.approval === "Matematicamente reprovado") {
        assert.ok(
          subject.assessments.reduce(
            (sum, a) => sum + (a.grade ?? 10) * a.weight,
            0,
          ) < 7,
        );
      }
    }
  assert.equal(summarize(statisticsPeriods[2]).hours, 520);
});
test("insights distinguem faltas, aprovação por nota e atraso semanal", () => {
  assert.equal(insights(current).length, 3);
  assert.ok(insights(current)[0].text.includes("93,0%"));
  const noAlerts = {
    ...current,
    subjects: current.subjects.map((s) => ({
      ...s,
      absenceHours: 0,
      approval: "Nota necessária" as const,
    })),
    deliveries: { ...current.deliveries, currentWeek: { onTime: 4, late: 0 } },
  };
  assert.deepEqual(insights(noAlerts), []);
});
test("CSV identifica demonstração, inclui lacunas e protege texto", () => {
  const csv = buildStatisticsCsv(current);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes("RELATÓRIO DEMONSTRATIVO"));
  assert.ok(csv.includes('"CR";"7,4"'));
  assert.ok(csv.includes('"Não realizada"'));
  assert.ok(csv.includes('"Uso do limite"'));
  const quoted = buildStatisticsCsv({ ...current, label: '=SUM("A1")' });
  assert.ok(quoted.includes('"\'=SUM(""A1"")"'));
});
