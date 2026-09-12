import { Dashboard } from "@/components/dashboard";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-dvh w-full gap-8 overflow-hidden px-8 py-15">
      <Dashboard.Sidebar />

      <div className="relative z-10 flex min-h-0 min-w-0 flex-1">{children}</div>
    </div>
  );
}
