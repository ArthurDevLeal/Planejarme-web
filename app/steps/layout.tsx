export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh w-full px-4 py-6 sm:px-8 sm:py-10 xl:px-20 xl:py-15">
      <div className="relative z-10 flex w-full flex-1">{children}</div>
    </div>
  );
}
