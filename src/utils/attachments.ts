"use server";

import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/permissions";
import { getOrganizationContext } from "./organization";
import { auth } from "@/auth";
import { createActivityLog } from "./activityLog";

interface Attachment{
    taskId: string,
    url: string,
    fileType: string,
    fileName: string
}

async function verifyTaskInOrganization(taskId: string, organizationId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { organizationId } },
  });
  return task;
}

export async function getAttachment(taskId: string, slug: string){
    const session = await auth();

    if(!session){
        return { success: false as const, message: "you must log in first"}; 
    }

    const { organization, membership } = await getOrganizationContext(slug);

    const task = await verifyTaskInOrganization(taskId, organization.id);

    if (!task) {
        return { success: false as const, message: "task not found" };
    }

    try{
        const attachment = await prisma.attachment.findMany({
            where: { taskId }, 
            include: {
                uploadedBy: { select: { name: true }}
            }
        });

        return { success: true as const, attachment };
    }catch(error){
        console.error(error);

        return { success: false as const, message: "failed to get attachment" };
    }
}

export async function addAttachment(data: Attachment, slug: string){
    const session = await auth();

    if(!session){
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

      try{
        const newAttachment = await prisma.attachment.create({
            data: {
                uploadedById: session.user.id,
                ...data
            }
        });

        const newActivity = await createActivityLog({
            organizationId: organization.id,
            userId: session.user.id,
            taskId: data.taskId,
            action: "uploaded task"
        })

        return { success: true as const, newAttachment, newActivity };
      }catch(error){
        console.error(error);

        return { success: false as const, message: "failed to add an attachment" };
      }
}