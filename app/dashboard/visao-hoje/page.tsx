"use client";

import { Dashboard } from "@/components/dashboard";
import {
  AssignmentsCard,
  InboxCard,
  ScheduleCard,
  SubjectsCard,
  type AssignmentGroup,
  type ClassItem,
  type InboxFile,
  type SubjectItem,
} from "@/components/dashboard/visao-hoje";
import { Button } from "@/components/ui/button";
import { IconLibraryPlusFilled } from "@tabler/icons-react";

const classes: ClassItem[] = Array.from({ length: 4 }, (_, i) => ({
  id: `class-${i}`,
  time: "08:00",
  subject: "Algoritmos",
  detail: "Funções • Sala 204",
}));

const subjects: SubjectItem[] = Array.from({ length: 4 }, (_, i) => ({
  id: `subject-${i}`,
  name: "Algoritmos",
  averages: [10, 10],
}));

const assignmentGroups: AssignmentGroup[] = Array.from({ length: 3 }, (_, i) => ({
  id: `group-${i}`,
  dueDate: "31/08/2026",
  items: Array.from({ length: 3 }, (_, j) => ({
    id: `assignment-${i}-${j}`,
    title: "Trabalho de Algoritmos",
    detail: "Entrega via PDF • Algoritmos",
  })),
}));

const inboxFiles: InboxFile[] = Array.from({ length: 4 }, (_, i) => ({
  id: `file-${i}`,
  name: "PDF_Resumo_Aula.pdf",
}));

export default function DashboardPage() {
  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        userName="Arthur Leal"
        message="Você tem 2 entregas para esta semana e 1 aula hoje."
        Actions={
          <>
            <Button size="lg" className="h-12">
              <IconLibraryPlusFilled /> Novo registro
            </Button>
          </>
        }
      />

      <div className="flex gap-5 ">
        <div className="flex flex-col gap-5">
          <ScheduleCard classes={classes} />
          <SubjectsCard subjects={subjects} />
        </div>
        <div className="flex flex-col gap-5">
          <AssignmentsCard groups={assignmentGroups} />
          <InboxCard files={inboxFiles} />
        </div>
      </div>
    </div>
  );
}
