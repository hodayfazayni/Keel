"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Link as LinkIcon } from "lucide-react";

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import type { MembershipWithOrganization } from "@/utils/membership";

const roleLabels: Record<string, string> = {
  OWNER: "owner",
  ADMIN: "admin",
  MEMBER: "member",
  VIEWER: "viewer",
};

export function AppSidebar({
  memberships,
}: {
  memberships: MembershipWithOrganization[];
}) {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="px-3 py-4">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
         your organizations
        </span>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarMenu>
          {memberships.map((membership) => {
            const org = membership.organization;
            const isActive = pathname.startsWith(`/${org.slug}`);

            return (
              <SidebarMenuItem key={membership.id}>
                <SidebarMenuButton isActive={isActive} className="p-6">
                  <Link href={`/dashboard/${org.slug}`} className="flex items-center gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-sm font-medium text-primary">
                      {org.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">
                        {org.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {roleLabels[membership.role] ?? membership.role}
                      </span>
                    </div>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}