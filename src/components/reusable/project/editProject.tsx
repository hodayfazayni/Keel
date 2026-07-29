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
import { Pencil } from "lucide-react";

import { updateProject } from "@/utils/projects";

type EditProjectDialogProps = {
  slug: string;
  project: {
    id: string;
    name: string;
    description: string | null;
  };
};

export function EditProjectDialog({ slug, project }: EditProjectDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function resetToOriginal() {
    setName(project.name);
    setDescription(project.description ?? "");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) {
      setError("project's name required");
      return;
    }

    setIsSubmitting(true);
    setError("");


    const result = await updateProject(
      project.id,
      slug,
      {name, description}
    );
    
    if (!result.success) {
      setIsSubmitting(false);
      setError(result.message ?? "unexpected error happend");
      return;
    }

    setIsSubmitting(false);
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) resetToOriginal();
      }}
    >
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon" title="edit project">
            <Pencil className="h-4 w-4" />
          </Button>
        }
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>edit project</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            type="text"
            placeholder="project's name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            type="text"
            placeholder="project's description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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