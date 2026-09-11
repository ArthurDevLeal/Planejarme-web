export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full overflow-hidden py-15 px-20">
      <div className="relative z-10 flex w-full flex-1">{children}</div>
    </div>
  );
}
