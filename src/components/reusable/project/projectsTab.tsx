import { Project, Role } from "@prisma/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreateProjectDialog } from "./createProject";
import { EditProjectDialog } from "./editProject";
import { deleteProject } from "@/utils/projects";
import { DeleteProjectButton } from "./deleteProject";
import Link from "next/link";

interface projecstsTabProps{
    projects: Project[],
    permission: boolean,
    slug: string,
    deletPermission: boolean,
    updatePermission: boolean
}

async function handleDelete(projectId: string, slug: string){
    "use server";
    const deletedProject = await deleteProject(projectId, slug);

    return deletedProject;
}

export function ProjectsTab( props : projecstsTabProps){

    if(props.projects.length === 0){
        return (
            <div className="flex flex-col justify-center items-center gap-3 h-170">
                <p>no projects yet</p>
                <CreateProjectDialog slug={props.slug}/>
            </div>
        )
    }

    return(
        <div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Task name</TableHead>
                        <TableHead>description</TableHead>
                        <TableHead>created at</TableHead>
                        <TableHead>updated at</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {props.projects.map((project) => {
                        return(
                            <TableRow key={project.id}>
                                <TableCell className="flex items-center">
                                    <Link href={`/dashboard/${props.slug}/project/${project.id}`}>
                                        {project.name}
                                    </Link>
                                    
                                    {props.deletPermission && (
                                        <DeleteProjectButton
                                            projectId={project.id}
                                            slug={props.slug}
                                            projectName={project.name}
                                        />
                                    )}
                                    {props.updatePermission &&
                                        <EditProjectDialog
                                        slug={props.slug}
                                        project={{ id: project.id, name: project.name, description: project.description }}
                                        />
                                    }
                                </TableCell>
                                <TableCell>{project.description}</TableCell>
                                <TableCell>{project.createdAt.toDateString()}</TableCell>
                                <TableCell>{project.updatedAt.toDateString()}</TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
                    
            </Table>
                    {
                        props.permission && 
                        <CreateProjectDialog slug={props.slug}/>
                    }
        </div>
        
    )
}
