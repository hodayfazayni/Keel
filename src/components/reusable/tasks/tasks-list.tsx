import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TaskStatusBadge, TaskPriorityBadge } from "../../../../task-badges";
import { EditTaskDialog } from "./edit-task-dialog";
import { DeleteTaskButton } from "./delete-task-button";
import { CreateTaskDialog } from "./create-task-dialog";
import type { Task } from "@prisma/client";
import Link from "next/link";

type TasksListProps = {
  tasks: Task[];
  slug: string;
  projectId: string;
  canManageTasks: boolean;
  members: { membershipId: string; userName: string | null }[];
};

export function TasksList({
  tasks,
  slug,
  projectId,
  canManageTasks,
  members,
}: TasksListProps) {
  const assigneeName = (membershipId: string | null) =>
    members.find((m) => m.membershipId === membershipId)?.userName ?? "—";

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16">
        <p className="text-sm text-muted-foreground">no tasks yet</p>
        {canManageTasks && (
          <CreateTaskDialog slug={slug} projectId={projectId} members={members} />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {canManageTasks && (
        <div className="flex justify-end">
          <CreateTaskDialog slug={slug} projectId={projectId} members={members} />
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>title</TableHead>
            <TableHead>status</TableHead>
            <TableHead>periority</TableHead>
            <TableHead>assigned to </TableHead>
            <TableHead>due date</TableHead>
            {canManageTasks && <TableHead className="w-24">procedures</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => (
            <TableRow key={task.id}>
              <TableCell className="font-medium">
                <Link href={`/dashboard/${slug}/project/${projectId}/tasks/${task.id}`}>
                  {task.title}
                </Link>
              </TableCell>
              <TableCell className="max-w-sm">
                {task.description}
              </TableCell>
              <TableCell>
                <TaskStatusBadge status={task.status} />
              </TableCell>
              <TableCell>
                <TaskPriorityBadge priority={task.priority} />
              </TableCell>
              <TableCell>{assigneeName(task.assigneeMembershipId)}</TableCell>
              <TableCell>
                {task.dueDate ? task.dueDate.toDateString() : "—"}
              </TableCell>
              {canManageTasks && (
                <TableCell className="flex gap-1">
                  <EditTaskDialog
                    slug={slug}
                    projectId={projectId}
                    task={task}
                    members={members}
                  />
                  <DeleteTaskButton
                    slug={slug}
                    projectId={projectId}
                    taskId={task.id}
                    taskTitle={task.title}
                  />
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
