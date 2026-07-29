"use server";

import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/permissions";
import { auth } from "@/auth";
import { checkResourceLimit } from "@/lib/guards";
import { revalidatePath } from "next/cache";
import { getOrganizationContext } from "./organization";

export async function getProjects(orgId: string){
    const projects = await prisma.project.findMany({
        where:{
            organizationId: orgId
        }
    });

    if(!projects){
        return { success: false as const, message: "there are no projects in this organization"};
    };
    
    return { success: true as const, projects};
}

interface Data{
    name: string,
    slug: string,
    description: string | null,
}


export async function createProject(props: Data){
    const session = await auth();

    if(!session){
        return { success: false as const, error: "you must log in first"};
    }

    const { membership, organization } = await getOrganizationContext(props.slug);
    const permission = hasPermission(membership.role, "create");

    if(!permission){
        return { success: false as const, error: "you don't have permission to create a project"};
    }

    const canCreateProject = await checkResourceLimit(organization.id, "projects");

    if(!canCreateProject.allowed){
        return { success: false as const, error: canCreateProject.message};
    }

    try {
        const newProject = await prisma.project.create({ 
            data: {
                name: props.name,
                description: props.description,
                organizationId: organization.id,
                createdById: membership.userId
            }
        });

        if(!newProject){
            return {success: false as const, error: "failed to create project"};
        };

        revalidatePath(`/dashboard/${props.slug}`)
        return { success: true as const, project: newProject };
    }catch(error){
        console.error(error);

        return { success: false as const, error: "failed to create project" }
    }
}

export async function deleteProject(projectId: string, slug: string){
    const session = await auth();

    if(!session){
        return { success: false, message: "you must log in first"};
    }

    const { membership, organization } = await getOrganizationContext(slug);
    const permission = hasPermission(membership.role, "delete");

    if(!permission){
        return { success: false, message: "you don't have permission to create a project"};
    }

    try{
        const deletedProject = await prisma.project.delete({
            where: {
                id: projectId,
                organizationId: organization.id
            }
        })

        revalidatePath('/dashboard/[slug]');
        return { success: true, deletedProject };
    }catch(error){
        console.error(error);
        return { success: false, message: "failed to delete project" };
    }
}

interface updateData{
    name?: string,
    description?: string
}

export async function updateProject(projectId: string, slug: string, data: updateData){
    const session = await auth();

    if(!session){
        return { success: false, message: "you must log in first" };
    }

    const { organization, membership } = await getOrganizationContext(slug);

    const permission = hasPermission(membership.role, "update");

    if(!permission){
        return { success: false, message: "you don't have permission for this operation"};
    }

    if (data.name !== undefined && !data.name.trim()) {
        return { success: false, message: "project's name can't be empty" };
    }

    try{
        const updatedProject = await prisma.project.update({
            where: {
                id: projectId,
                organizationId: organization.id
            },
            data
        });

        revalidatePath('/dashboard/[slug]')
        return { success: true, updatedProject};
    }catch(error){
        console.error(error);
        return { success: false, message: "failed to update"}
    }
}