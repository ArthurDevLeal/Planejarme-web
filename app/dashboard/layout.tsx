import { IdentifyUser } from "@/components/analytics/identify-user";
import { Dashboard } from "@/components/dashboard";
import { CardPreviewProvider } from "@/components/dashboard/card-state";
import { UpgradeDialogHost } from "@/components/dashboard/upgrade/upgrade-dialog";
import { DashboardSessionGuard } from "@/components/dashboard/session-guard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CardPreviewProvider>
      <DashboardSessionGuard />
      <IdentifyUser />
      <UpgradeDialogHost />
      <div className="relative flex h-dvh w-full flex-col gap-4 overflow-hidden md:flex-row md:gap-4 xl:gap-6">
        <div className="hidden h-full w-60 shrink-0 py-5 pl-3 md:block xl:py-6 xl:pl-4">
          <Dashboard.Sidebar />
        </div>

        <div data-dashboard-scroll className="relative z-10 h-full min-h-0 min-w-0 flex-1 overflow-y-auto scrollbar-none scrollbar">
          <div className="@container/dashboard min-w-0 px-4 py-4 md:pl-0 xl:py-6 xl:pr-6">
            {children}
          </div>
        </div>
      </div>
    </CardPreviewProvider>
  );
}
