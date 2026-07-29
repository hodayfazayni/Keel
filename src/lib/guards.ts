import { prisma } from "./prisma";
import { SubscriptionStatus, InvitationStatus } from "@prisma/client";

export const planLimit = {
  FREE: { members: 10, projects: 5 },
  PRO:  { members: null, projects: null }
}


export async function checkResourceLimit(organizationId: string, resource: "members" | "projects"){
    const subscritpion = await prisma.subscription.findUnique({
        where: {organizationId}
    });
    
    const planType = subscritpion?.status === SubscriptionStatus.ACTIVE ? "PRO" : "FREE";
    
    const limit = planLimit[planType][resource];

    if(limit === null){
        return { allowed: true as const};
    }

    switch(resource){
        case "members":

            const currentMembers = await prisma.membership.count({
                where: {organizationId}
            })

            const pendingInvitations = await prisma.invitation.count({
                where:{ 
                    organizationId,
                    status: InvitationStatus.PENDING
                }
            })

            const count = pendingInvitations + currentMembers;
            const allowedToAddMembers = count < limit ? true : false;

            if(allowedToAddMembers){
                return { allowed: true as const }
            }
            return { allowed: false as const, message: "you've hit your free plan limit, upgrade to add more members" }

        case "projects":
            const projectsCount = await prisma.project.count({
                where: {organizationId}
            });

            const allowedToAddProjects = projectsCount < limit ? true : false;

            if(allowedToAddProjects){
                return { allowed: true as const };
            }
            return { allowed: false as const, message: "you've hit your free plan limit, upgrade to create more projects"}
    }
}