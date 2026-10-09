import { Dashboard } from "@/components/dashboard";
import { CardPreviewProvider } from "@/components/dashboard/card-state";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CardPreviewProvider>
      <div className="relative flex h-dvh w-full flex-col gap-4 overflow-hidden md:flex-row md:gap-8">
        <div className="hidden shrink-0 py-6 pl-4 md:block xl:py-15 xl:pl-8">
          <Dashboard.Sidebar />
        </div>

        <div className="relative z-10 h-full min-h-0 min-w-0 flex-1 overflow-y-auto scrollbar-none scrollbar">
          <div className="@container/dashboard min-w-0 px-4 py-6 md:pl-0 xl:py-15 xl:pr-8">
            {children}
          </div>
        </div>
      </div>
    </CardPreviewProvider>
  );
}
