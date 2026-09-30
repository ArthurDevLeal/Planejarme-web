import { Dashboard } from "@/components/dashboard";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-dvh w-full gap-8 overflow-hidden">
      <div className="py-15 pl-8">
        <Dashboard.Sidebar />
      </div>

      <div className="relative z-10 h-full min-h-0 min-w-0 flex-1 overflow-y-auto scrollbar-none scrollbar">
        <div className="py-15 pr-8">
          {children}
        </div>
      </div>
    </div>
  );
}