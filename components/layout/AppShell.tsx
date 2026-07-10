import type { ReactNode } from "react";
import { DesktopSidebar } from "@/components/layout/DesktopSidebar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TopBar } from "@/components/layout/TopBar";

type AppShellProps = {
  title: string;
  children: ReactNode;
};

export function AppShell({ title, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <DesktopSidebar />
      <div className="flex min-h-screen flex-col lg:pl-72">
        <TopBar title={title} />
        <main className="flex-1 px-4 pb-28 pt-5 sm:px-8 sm:pt-6 lg:px-10 lg:pb-10">
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
