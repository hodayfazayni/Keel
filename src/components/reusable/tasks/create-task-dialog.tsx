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
import { Priority } from "@prisma/client";
import { createTask } from "@/utils/tasks";

type CreateTaskDialogProps = {
  slug: string;
  projectId: string;
  members: { membershipId: string; userName: string | null }[];
};

export function CreateTaskDialog({ slug, projectId, members }: CreateTaskDialogProps) {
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

    const result = await createTask(slug, {
      projectId,
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || undefined,
      priority: formData.get("priority") as Priority,
      dueDate: formData.get("dueDate")
        ? new Date(formData.get("dueDate") as string)
        : undefined,
      assigneeMembershipId: assigneeValue || undefined,
      position: 0,
    });

    setIsSubmitting(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="bg-green-600">new task</Button>} />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>create new task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input name="title" placeholder="task title" required />
          <Input name="description" placeholder="description (optional)" />

          <NativeSelect name="priority" defaultValue={Priority.MEDIUM} required>
            <NativeSelectOption value={Priority.LOW}>low</NativeSelectOption>
            <NativeSelectOption value={Priority.MEDIUM}>medium</NativeSelectOption>
            <NativeSelectOption value={Priority.HIGH}>high</NativeSelectOption>
            <NativeSelectOption value={Priority.URGENT}>urgent</NativeSelectOption>
          </NativeSelect>

          <NativeSelect name="assignee">
            <NativeSelectOption value="">without assignee</NativeSelectOption>
            {members.map((m) => (
              <NativeSelectOption key={m.membershipId} value={m.membershipId}>
                {m.userName ?? "without name"}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          <Input name="dueDate" type="date" />

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "creating..." : "create"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
