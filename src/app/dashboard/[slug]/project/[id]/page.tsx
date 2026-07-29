import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/permissions";
import { getOrganizationContext } from "@/utils/organization";
import { getAllTasks, getAssignedTasks } from "@/utils/tasks";
import { TasksList } from "@/components/reusable/tasks/tasks-list";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;

  const { organization, membership } = await getOrganizationContext(slug);


  const project = await prisma.project.findFirst({
    where: { id: id, organizationId: organization.id },
  });

  if (!project) {
    notFound();
  }

  const canReadAll = hasPermission(membership.role, "readAll");
  const canManageTasks = hasPermission(membership.role, "create");

  const tasksResult = canReadAll
    ? await getAllTasks(id, slug)
    : await getAssignedTasks(id, slug);

  const tasks = tasksResult.success
    ? "tasks" in tasksResult
      ? tasksResult.tasks
      : tasksResult.assignedTasks
    : [];

  const memberships = await prisma.membership.findMany({
    where: { organizationId: organization.id },
    include: { user: { select: { name: true } } },
  });

  const members = memberships.map((m) => ({
    membershipId: m.id,
    userName: m.user.name,
  }));

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold">{project.name}</h1>
        {project.description && (
          <p className="mt-1 text-sm text-muted-foreground">
            {project.description}
          </p>
        )}
      </div>

      {!tasksResult.success && (
        <p className="text-sm text-destructive">{tasksResult.message}</p>
      )}

      <TasksList
        tasks={tasks}
        slug={slug}
        projectId={id}
        canManageTasks={canManageTasks}
        members={members}
      />
    </div>
  );
}
