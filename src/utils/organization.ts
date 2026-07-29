"use server";

import { Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";

type CreateOrgProps = {
  name: string;
  logo?: string;
  userId: string;
};

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "");
}

export async function createOrg(props: CreateOrgProps) {
  const baseSlug = slugify(props.name);
  const maxAttempts = 5;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {

    const slug =
      attempt === 0 ? baseSlug : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    try {
      const newOrg = await prisma.organization.create({
        data: {
          name: props.name,
          logo: props.logo,
          slug,
          memberships: {
            create: {
              userId: props.userId,
              role: Role.OWNER,
            },
          },
        },
      });

      revalidatePath("/");
      return { success: true, slug: newOrg.slug };
    } catch (error) {

        const isSlugConflict =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";

      if (!isSlugConflict) {

        throw error;
      }

    }
  }

  return { success: false, error: "failed to create organization" };
}

export async function getOrgById(orgId: string){
  const organization = await prisma.organization.findUnique({
    where: {
      id: orgId
    }
  });

  return organization;
}


export async function getOrganizationContext(slug: string) {
  const session = await auth();

  if(!session){
    redirect("/");
  }

  const organization = await prisma.organization.findUnique({
    where: {
      slug
    },
    include: {
      memberships: {
        where: {
          userId: session.user.id
        }
      }
    }
  });

  if(!organization){
    notFound();
  };

  if(organization.memberships.length === 0){
    notFound();
  }

  return {
    organization,
    membership: organization.memberships[0]
  };
}