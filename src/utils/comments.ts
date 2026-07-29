"use server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getOrganizationContext } from "./organization";
import { createActivityLog } from "./activityLog";
import { hasPermission } from "@/lib/permissions";


async function verifyTaskInOrganization(taskId: string, organizationId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { organizationId } },
  });
  return task;
}

export async function getComments(taskId: string, slug: string) {
  const session = await auth();
  if (!session) {
    return { success: false as const, message: "you must log in first" };
  }

  const { organization } = await getOrganizationContext(slug);

  const task = await verifyTaskInOrganization(taskId, organization.id);
  if (!task) {
    return { success: false as const, message: "task not found" };
  }

  try {
    const comments = await prisma.comment.findMany({
      where: { taskId },
      include: { user: { select: { name: true, image: true } } },
      orderBy: { createdAt: "asc" },
    });

    return { success: true as const, comments };
  } catch (error) {
    console.error(error);
    return { success: false as const, message: "failed to get comments" };
  }
}

interface CommentData {
  taskId: string;
  content: string;
}

export async function createComment(data: CommentData, slug: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false as const, message: "you must log in first" };
  }

  const { organization, membership } = await getOrganizationContext(slug);

  const permission = hasPermission(membership.role, "execute");
  if (!permission) {
    return { success: false as const, message: "you don't have permission to comment" };
  }

  const task = await verifyTaskInOrganization(data.taskId, organization.id);
  if (!task) {
    return { success: false as const, message: "task not found" };
  }

  try {
    const newComment = await prisma.comment.create({
      data: {
        userId: session.user.id,
        taskId: data.taskId,
        content: data.content,
      },
    });


    await createActivityLog({
      organizationId: organization.id,
      userId: session.user.id,
      action: "created comment",
      taskId: data.taskId,
    });

    return { success: true as const, newComment };
  } catch (error) {
    console.error(error);
    return { success: false as const, message: "failed to create new comment" };
  }
}