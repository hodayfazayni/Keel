"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { hasPermission } from "@/lib/permissions";
import type { Role } from "@prisma/client";
import Link from "next/link";

type OrgTabsProps = {
  role: Role;
  projectsContent: React.ReactNode;
  membersContent: React.ReactNode;
  settingsContent?: React.ReactNode;
  slug: string;
};

export default function OrgTabs({
  role,
  projectsContent,
  membersContent,
  settingsContent,
  slug,
}: OrgTabsProps) {
  const permission = hasPermission(role, "modifyOrg");

  return (
    <Tabs defaultValue="projects" className="w-full ">
      <TabsList variant="line" className="text-center">
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="members">Members</TabsTrigger>
        {permission && (
          <TabsTrigger value="settings">Settings</TabsTrigger>
        )}
        {permission && (
          <TabsTrigger value="billing">
            <Link href={`/dashboard/${slug}/billing`} />
          </TabsTrigger>
        )}
      </TabsList>

      <TabsContent value="projects">{projectsContent}</TabsContent>
      <TabsContent value="members">{membersContent}</TabsContent>

      {permission && (
        <TabsContent value="settings">{settingsContent}</TabsContent>
      )}
    </Tabs>
  );
}