"use server";

import { Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrganizationContext } from "./organization";
import { checkResourceLimit } from "@/lib/guards";

export type MembershipWithOrganization = Prisma.MembershipGetPayload<{
  include: { organization: true };
}>;

export async function getMemberships(
  userId: string
): Promise<MembershipWithOrganization[]> {
  return prisma.membership.findMany({
    where: { userId },
    include: { organization: true },
    orderBy: { joinedAt: "desc" },
  });
}

export async function getOrganizationMembers(organizationId: string){
  const members = await prisma.membership.findMany({
      where: {
        organizationId,
      },
      include: {
        user: true,
      },
    });

  return members;
}

interface MemberData {
  userId: string;
  organizationId: string;
  role: Role;
}
 
export async function createMember(data: MemberData){
  const canAddMember = await checkResourceLimit(data.organizationId, "members")

  if(!canAddMember.allowed){
    return { success: false, message: canAddMember.message }
  }

  try {
    const newMember = await prisma.membership.create({ data });
    revalidatePath('/dashboard/[token]')
    return { success: true, message: "member added successfully", member: newMember };
  } catch (error) {
    const isDuplicate =
      error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
 
    if (isDuplicate) {
      return { success: false, message: "this user is already a member of this organization" };
    }
    throw error;
  }
}
 

export async function banMember(userId: string, slug: string){
  const { organization, membership } = await getOrganizationContext(slug);
  const member = await prisma.membership.findUnique({
    where: {
      userId_organizationId: {
        userId: userId,
        organizationId: organization.id
      }
    }
  });

  if(membership.role === Role.MEMBER || membership.role === Role.VIEWER){
    return { success:false, message: "you are not allowed to ban members"};
  };

  if(!member){
    return { success: false, message: "this user is not a member of your organization"};
  };

  if(membership.role === member.role){
    return { success: false, message: "you are not allowed to ban this member"};
  };

  if(member.role === Role.OWNER){
    return { success: false, message: "you are not allowed to ban the owner"};
  }

  await prisma.membership.delete({
    where: {
      userId_organizationId: {
        userId: userId,
        organizationId: organization.id
      }
    }
  });

  revalidatePath('/dashboard/[slug]')
  return { success: true, message: "member banned"};
}