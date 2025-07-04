import Navbar from "@/components/Navbar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen flex-col">
      <Navbar />
      <main className="relative z-10 flex-1 overflow-y-auto lg:overflow-hidden">{children}</main>
    </div>
  );
}
