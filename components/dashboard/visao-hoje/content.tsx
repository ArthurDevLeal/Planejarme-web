"use client";
import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";
import { RecordIntegrationContext } from "@/components/dashboard/new-record/integration";
import { useTodayDashboard, type TodayDashboardInitialData } from "@/hooks/use-today-dashboard";
import { AttendanceCheckbox, TaskCheckbox } from "./checkboxes";

export function TodayContent(props: TodayDashboardInitialData) {
  const screen = useTodayDashboard(props);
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
          <Dashboard.VisaoHoje.Schedule classes={screen.classes} nextClass={screen.nextClass} {...screen.todayState}
            renderAttendance={(item) => <AttendanceCheckbox id={item.id} subject={item.subject} checked={Boolean(item.attended)} disabled={item.isPending} onSave={screen.toggleAttendance} />} />
          <Dashboard.VisaoHoje.Tasks overdue={screen.overdue} groups={screen.groups} {...screen.todayState}
            renderTask={(item) => <TaskCheckbox id={item.id} title={item.title} checked={Boolean(item.done)} disabled={item.isPending} onSave={screen.toggleTask} />} />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Dashboard.VisaoHoje.Subjects subjects={screen.subjects} {...screen.subjectState} />
          <Dashboard.VisaoHoje.Inbox files={screen.inboxFiles} {...screen.inboxState} />
        </div>
      </div>
    </div>
  );
}
