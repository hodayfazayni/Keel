import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/reusable/app-sidebar";
import { Navbar } from "@/components/reusable/Navbar";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getMemberships } from "@/utils/membership";
import { SessionProvider } from "next-auth/react";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const memberships = await getMemberships(session.user.id);

  return (
    <SessionProvider>
      <SidebarProvider>
        <AppSidebar memberships={memberships} />

        <SidebarInset>
          <header className="flex h-20 shrink-0 items-center justify-between border-b px-4">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <img src="/saas.svg" width={24} height={24} alt="" />
              <span className="text-sm font-medium">Keel</span>
            </div>

            <Navbar />
          </header>

          <main className="flex-1">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </SessionProvider>
    
  );
}