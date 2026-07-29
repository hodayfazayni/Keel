"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Pencil } from "lucide-react";
import { TaskStatus, Priority } from "@prisma/client";
import { updateTask } from "@/utils/tasks";

type EditTaskDialogProps = {
  slug: string;
  projectId: string;
  task: {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: Priority;
    dueDate: Date | null;
    assigneeMembershipId: string | null;
  };
  members: { membershipId: string; userName: string | null }[];
};

export function EditTaskDialog({ slug, projectId, task, members }: EditTaskDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    setIsSubmitting(true);
    setError("");

    const assigneeValue = formData.get("assignee") as string;

    const result = await updateTask(projectId, task.id, slug, {
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || undefined,
      status: formData.get("status") as TaskStatus,
      priority: formData.get("priority") as Priority,
      dueDate: formData.get("dueDate")
        ? new Date(formData.get("dueDate") as string)
        : undefined,
      assigneeMembershipId: assigneeValue || null,
    });

    setIsSubmitting(false);

    if (!result.success) {
      return;
    }

    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon" title="edit task">
            <Pencil className="h-4 w-4" />
          </Button>
        }
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>edit task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input name="title" defaultValue={task.title} required />
          <Input name="description" defaultValue={task.description ?? ""} />

          <NativeSelect name="status" defaultValue={task.status} required>
            <NativeSelectOption value={TaskStatus.TO_DO}>to-do</NativeSelectOption>
            <NativeSelectOption value={TaskStatus.IN_PROGRESS}>in progress</NativeSelectOption>
            <NativeSelectOption value={TaskStatus.DONE}>done</NativeSelectOption>
          </NativeSelect>

          <NativeSelect name="priority" defaultValue={task.priority} required>
            <NativeSelectOption value={Priority.LOW}>low</NativeSelectOption>
            <NativeSelectOption value={Priority.MEDIUM}>medium</NativeSelectOption>
            <NativeSelectOption value={Priority.HIGH}>high</NativeSelectOption>
            <NativeSelectOption value={Priority.URGENT}>urgent</NativeSelectOption>
          </NativeSelect>

          <NativeSelect name="assignee" defaultValue={task.assigneeMembershipId ?? ""}>
            <NativeSelectOption value="">without assigning</NativeSelectOption>
            {members.map((m) => (
              <NativeSelectOption key={m.membershipId} value={m.membershipId}>
                {m.userName ?? "without name"}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          <Input
            name="dueDate"
            type="date"
            defaultValue={task.dueDate ? task.dueDate.toISOString().split("T")[0] : ""}
          />

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "saving..." : "save"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
