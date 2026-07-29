"use server";

import { prisma } from "@/lib/prisma";
import { getOrganizationContext } from "./organization";
import { auth } from "@/auth";
import { Prisma } from "@prisma/client";

export async function getActivityLog(slug: string, taskId?: string){
    const session = await auth();

    if(!session){
        return { success: false as const, message: "you must log in first" };
    }

    const { organization } = await getOrganizationContext(slug);


    try{
        const activities = await prisma.activityLog.findMany({
            where: {
               organizationId: organization.id, ...(taskId && { taskId })
            }, 
            orderBy: { createdAt: "desc" },
            include: { user: { select: { name: true, image: true }}}
        });

        return { success: true as const, activities };
    }catch(error){
        console.error(error);

        return { success: false as const, message: "failed to get latest activities" };
    }
}

interface activityLogData{
    organizationId: string,
    userId: string
    action: string,
    metadata?: Prisma.InputJsonValue,
    projectId?: string,
    taskId?: string
}

export async function createActivityLog(data: activityLogData){

    try{
        const newActivity = await prisma.activityLog.create({
            data
        });

        return { success: true as const, newActivity };

    }catch(error){
        console.error(error);

        return { success: false as const, message: "failed to create a new activity" };
    }
}
