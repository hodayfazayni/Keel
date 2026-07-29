"use server";
import { sendInvitationEmail } from "@/lib/email";
import { hasPermission } from "@/lib/permissions";
import { getOrganizationContext } from "@/utils/organization";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { Role, InvitationStatus } from "@prisma/client";
import { auth } from "@/auth";
import { createMember } from "./membership";
import { checkResourceLimit } from "@/lib/guards";


interface InvitationFlowProps {
  orgSlug: string;
  role: Role;
  email: string;
}

export async function inviteFlow(props: InvitationFlowProps) {

  const session = await auth();
 
  const { organization, membership } = await getOrganizationContext(props.orgSlug);

  const permission = hasPermission(membership.role, "invite");

  if (!permission) {
    return { success: false, error: "you can't send invitations" };
  }

  const canAddMember = await checkResourceLimit(organization.id, "members");

  if(!canAddMember.allowed){
    return { success: false, error: canAddMember.message }
  }

  const existingMember = await prisma.membership.findFirst({
    where: {
      organizationId: organization.id,
      user: { email: props.email },
    },
  });


  if (existingMember) {
    return { success: false, error: "this person is already in the organization" };
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); 
  const invitation = await prisma.invitation.create({
    data: {
      token,
      email: props.email,
      role: props.role,
      organizationId: organization.id,
      invitedById: membership.userId,
      status: InvitationStatus.PENDING,
      expiresAt,
    },
  });

  try {
    await sendInvitationEmail({
      to: props.email,
      organizationName: organization.name,
      invitationToken: invitation.token,
      inviterName: session?.user?.name ?? "member",
    });
  } catch (error) {

    return {
      success: false,
      error: "invitation created but failed to send it",
    };
  }

  return { success: true, invitationId: invitation.id };
}

export async function invitationCheck(token: string) {
  const session = await auth();
 
  if (!session?.user?.id || !session.user.email) {
    return { success: false, message: "you must log in first" };
  }
 
  const invitation = await prisma.invitation.findUnique({
    where: { token },
  });
 
  if (!invitation) {
    return { success: false, message: "there is not invitation with this token" };
  }
 
  if (invitation.status !== InvitationStatus.PENDING) {
    return { success: false, message: "this invitation is not valide" };
  }
 
  if (invitation.expiresAt < new Date()) {
    await prisma.invitation.update({
      where: { token },
      data: { status: InvitationStatus.EXPIRED },
    });
 
    return { success: false, message: "invitation expired" };
  }
 
  if (invitation.email !== session.user.email) {
    return { success: false, message: "this invitation is not yours" };
  }
 
  const memberResult = await createMember({
    userId: session.user.id,
    organizationId: invitation.organizationId,
    role: invitation.role,
  });
 
  if (!memberResult.success) {
    return memberResult;
  }
 

  await prisma.invitation.update({
    where: { token },
    data: { status: InvitationStatus.ACCEPTED },
  });
 
  return { success: true, message: "joinned successfully" };
}


export async function getInvitationPreview(token: string) {
  const session = await auth();
 
  if (!session?.user?.id || !session.user.email) {
    return { success: false, message: "you should log in first" };
  }


  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: { organization: { select: { name: true, logo: true } } },
  });
 
  if (!invitation) {
    return { success: false, message: "there is not invitation with this token" };
  }
 
  if (invitation.status !== InvitationStatus.PENDING) {
    return { success: false, message: "this invitation is not valide" };
  }
 
  if (invitation.expiresAt < new Date()) {
    await prisma.invitation.update({
      where: { token },
      data: { status: InvitationStatus.EXPIRED },
    });
 
    return { success: false, message: "invitation expired" };
  }
 
  return {
    success: true as const,
    organizationName: invitation.organization.name,
    role: invitation.role,
    invitationEmail: invitation.email,
  };
}

