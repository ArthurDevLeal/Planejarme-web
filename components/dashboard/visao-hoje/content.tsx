"use client";
import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";
import type { RecordType } from "@/components/dashboard/new-record/config";
import { RecordIntegrationContext } from "@/components/dashboard/new-record/integration";
import { useTodayDashboard } from "@/hooks/use-today-dashboard";
import { AttendanceCheckbox, TaskCheckbox } from "./checkboxes";
import { WrappedOffer } from "./wrapped-card";

export function TodayContent() {
  const screen = useTodayDashboard();
  const openRecord = (record: RecordType) => {
    screen.onNewRecordOpenChange(true);
    screen.onSelectRecord(record);
  };
  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header userName={screen.userName} message={screen.message} Actions={
        <RecordIntegrationContext.Provider value={screen.recordIntegration}>
          <NewRecord.Root open={screen.newRecordOpen} onOpenChange={screen.onNewRecordOpenChange}>
            <NewRecord.Trigger />
            <NewRecord.Content selected={screen.selectedRecord} onSelect={screen.onSelectRecord}
              onBack={screen.onBack} onClose={screen.onClose} disciplines={screen.subjects} />
          </NewRecord.Root>
        </RecordIntegrationContext.Provider>
      } />
      <div className="grid min-w-0 grid-cols-1 gap-5 @5xl/dashboard:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5">
          <Dashboard.VisaoHoje.Schedule classes={screen.classes} week={screen.week} verdict={screen.scheduleVerdict} onRecord={openRecord} {...screen.todayState}
            renderAttendance={(item) => <AttendanceCheckbox id={item.id} subject={item.subject} checked={Boolean(item.attended)} disabled={item.isPending} onSave={screen.toggleAttendance} />} />
          <Dashboard.VisaoHoje.Tasks overdue={screen.overdue} groups={screen.groups} verdict={screen.taskVerdict} onRecord={openRecord} {...screen.todayState}
            renderTask={(item) => <TaskCheckbox id={item.id} title={item.title} checked={Boolean(item.done)} disabled={item.isPending} onSave={screen.toggleTask} />} />
          <Dashboard.VisaoHoje.Reviews />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Dashboard.VisaoHoje.Subjects subjects={screen.subjects} verdict={screen.subjectVerdict} onRecord={openRecord} {...screen.subjectState} />
          <Dashboard.VisaoHoje.Inbox files={screen.inboxFiles} {...screen.inboxState} />
          <WrappedOffer />
        </div>
      </div>
    </div>
  );
}
