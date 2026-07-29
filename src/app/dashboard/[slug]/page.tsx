import OrgTabs from "@/hooks/useTabs";
import { hasPermission } from "@/lib/permissions";
import { getOrganizationMembers } from "@/utils/membership";
import { getOrganizationContext } from "@/utils/organization";
import { MembersTab } from "@/components/reusable/organization/membersTab";
import { ProjectsTab } from "@/components/reusable/project/projectsTab";
import { getProjects } from "@/utils/projects";
import { SettingsTab } from "@/components/reusable/settingsTab";

export default async function OrgDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params;

  const { organization, membership } = await getOrganizationContext(slug);

  const members = await getOrganizationMembers(organization.id);

  const permission =
  hasPermission(
      membership.role,
      "deleteMember"
  );

  const invitePermission = hasPermission(membership.role, "invite");

  const projects = await getProjects(organization.id);

  const createPermission = hasPermission(membership.role, "create");

  const deletePermission = hasPermission(membership.role, "delete");

  const updatePermission = hasPermission(membership.role, "update")

  return (
    <div className="p-6">
      <OrgTabs
        slug={slug}
        role={membership.role}
        projectsContent={
          <div className="py-4 text-sm text-muted-foreground">
            {
              projects.success ? 
              <ProjectsTab projects={projects.projects} permission={createPermission} slug={slug} deletPermission={deletePermission} updatePermission={updatePermission} /> : 
              <p>{projects.message}</p>
            }
          </div>
        }
        membersContent={
          <MembersTab slug={slug} permission={permission} invitePermission={invitePermission} members={members} membership={membership} organizationId={organization.id}/>
        }
        settingsContent={
          <div className="py-4 text-sm text-muted-foreground">
           {
            <SettingsTab slug={slug}/>
          }
          </div>
        }

      />
    </div>
  );
}