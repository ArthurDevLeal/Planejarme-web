"use client";

import { Dashboard } from "@/components/dashboard";
import type { RecordType } from "@/components/dashboard/new-record/config";
import { NewRecord } from "@/components/dashboard/new-record/index";
import { AssignmentGroup } from "@/components/dashboard/visao-hoje/assignments-card";
import { InboxFile } from "@/components/dashboard/visao-hoje/inbox-card";
import { ClassItem } from "@/components/dashboard/visao-hoje/schedule-card";
import { SubjectItem } from "@/components/dashboard/visao-hoje/subject-card";
import { useState } from "react";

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
  const [newRecordOpen, setNewRecordOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<RecordType | null>(null);

  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        userName="Arthur Leal"
        message="Você tem 2 entregas para esta semana e 1 aula hoje."
        Actions={
          <NewRecord.Root
            open={newRecordOpen}
            onOpenChange={(nextOpen) => {
              if (nextOpen) setSelectedRecord(null);
              setNewRecordOpen(nextOpen);
            }}
          >
            <NewRecord.Trigger />
            <NewRecord.Content
              selected={selectedRecord}
              onSelect={setSelectedRecord}
              onBack={() => setSelectedRecord(null)}
              onClose={() => setNewRecordOpen(false)}
              disciplines={subjects}
            />
          </NewRecord.Root>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-5 @5xl/dashboard:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5">
          <Dashboard.VisaoHoje.Schedule classes={classes} />
          <Dashboard.VisaoHoje.Subjects subjects={subjects} />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Dashboard.VisaoHoje.Assignment groups={assignmentGroups} />
          <Dashboard.VisaoHoje.Inbox files={inboxFiles} />
        </div>
      </div>
    </div>
  );
}
