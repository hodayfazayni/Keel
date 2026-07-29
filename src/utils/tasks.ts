"use server";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/permissions";
import { auth } from "@/auth";
import { getOrganizationContext } from "./organization";
import { TaskStatus, Priority } from "@prisma/client";
import { createActivityLog } from "./activityLog";


async function verifyProjectInOrganization(projectId: string, organizationId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, organizationId },
  });
  return project;
}


type CreateTaskData = {
  projectId: string;
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: Date;
  assigneeMembershipId?: string;
  position: number;
};

type UpdateTaskData = Partial<{
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: Date;
  assigneeMembershipId: string | null;
  position: number;
}>;

export async function getAllTasks(projectId: string, slug: string) {
  const session = await auth();
  if (!session) {
    return { success: false as const, message: "you must log in first" };
  }

  const { organization, membership } = await getOrganizationContext(slug);

  const permission = hasPermission(membership.role, "readAll");
  if (!permission) {
    return { success: false as const, message: "you can't access all tasks" };
  }

  const project = await verifyProjectInOrganization(projectId, organization.id);
  if (!project) {
    return { success: false as const, message: "project not found" };
  }

  try {
    const tasks = await prisma.task.findMany({ where: { projectId } });
    return { success: true as const, tasks };
  } catch (error) {
    console.error(error);
    return { success: false as const, message: "failed to get all tasks" };
  }
}

export async function getAssignedTasks(projectId: string, slug: string) {
  const session = await auth();
  if (!session) {
    return { success: false as const, message: "you must log in first" };
  }

  const { organization, membership } = await getOrganizationContext(slug);

  const project = await verifyProjectInOrganization(projectId, organization.id);
  if (!project) {
    return { success: false as const, message: "project not found" };
  }

  try {
    const assignedTasks = await prisma.task.findMany({
      where: { projectId, assigneeMembershipId: membership.id },
    });
    return { success: true as const, assignedTasks };
  } catch (error) {
    console.error(error);
    return { success: false as const, message: "failed to get your tasks" };
  }
}

export async function createTask(slug: string, data: CreateTaskData) {
  const session = await auth();
  if (!session) {
    return { success: false as const, message: "you must log in first" };
  }

  const { organization, membership } = await getOrganizationContext(slug);

  const permission = hasPermission(membership.role, "create");
  if (!permission) {
    return { success: false as const, message: "only admins and owners can create tasks" };
  }

  const project = await verifyProjectInOrganization(data.projectId, organization.id);
  if (!project) {
    return { success: false as const, message: "project not found" };
  }

  try {
    
    const newTask = await prisma.task.create({ data });

    const newActivity = await createActivityLog({
      organizationId: organization.id,
      userId: membership.userId,
      taskId: newTask.id,
      action: "created task"
    })

    return { success: true as const, newTask, newActivity };
  } catch (error) {
    console.error(error);
    return { success: false as const, message: "failed to create task" };
  }
}

export async function deleteTask(projectId: string, taskId: string, slug: string) {
  const session = await auth();
  if (!session) {
    return { success: false as const, message: "you must log in first" };
  }

  const { organization, membership } = await getOrganizationContext(slug);

  const permission = hasPermission(membership.role, "delete");
  if (!permission) {
    return { success: false as const, message: "only admins and owners can delete tasks" };
  }

  const project = await verifyProjectInOrganization(projectId, organization.id);
  if (!project) {
    return { success: false as const, message: "project not found" };
  }

  try {
    const deletedTask = await prisma.task.delete({
      where: { id: taskId, projectId },
    });

    const newActivity = await createActivityLog({
      organizationId: organization.id,
      userId: membership.userId,
      taskId: taskId,
      action: "deleted task"
    })

    return { success: true as const, deletedTask };
  } catch (error) {
    console.error(error);
    return { success: false as const, message: "failed to delete task" };
  }
}

export async function updateTask(
  projectId: string,
  taskId: string,
  slug: string,
  data: UpdateTaskData
) {
  const session = await auth();
  if (!session) {
    return { success: false as const, message: "you must log in first" };
  }

  const { organization, membership } = await getOrganizationContext(slug);

  const permission = hasPermission(membership.role, "update");
  if (!permission) {
    return { success: false as const, message: "only admins and owners can update tasks" };
  }

  const project = await verifyProjectInOrganization(projectId, organization.id);
  if (!project) {
    return { success: false as const, message: "project not found" };
  }

  try {
    const updatedTask = await prisma.task.update({
      where: { id: taskId, projectId },
      data,
    });

    const newActivity = await createActivityLog({
      organizationId: organization.id,
      userId: membership.userId,
      taskId: taskId,
      action: "updated task"
    })

    return { success: true as const, updatedTask };
  } catch (error) {
    console.error(error);
    return { success: false as const, message: "failed to update task" };
  }
}