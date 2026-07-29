"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Role } from "@prisma/client";
import { inviteFlow } from "@/utils/invitation";

type InvitationDialogProps = {
  slug: string;
};

export function InvitationDialog({ slug }: InvitationDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setError("");
    setSuccess(false);

    const result = await inviteFlow({
      orgSlug: slug,
      email: formData.get("email") as string,
      role: formData.get("role") as Role,
    });

    setIsSubmitting(false);


    if (!result.success) {
      setError(result.error ?? "unexpected error");
      return;
    }

    setSuccess(true);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setError("");
          setSuccess(false);
        }
      }}
    >
      <DialogTrigger
        render={<Button className="bg-green-600 w-full">Invite member</Button>}
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create an invitation</DialogTitle>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          <Input name="email" type="email" placeholder="Email..." required />

          <NativeSelect name="role" required>
            <NativeSelectOption value="">Select a role</NativeSelectOption>
            <NativeSelectOption value={Role.MEMBER}>Member</NativeSelectOption>
            <NativeSelectOption value={Role.ADMIN}>Admin</NativeSelectOption>
          </NativeSelect>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {success && (
            <p className="text-sm text-green-600">invitation sented</p>
          )}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "جاري الإرسال..." : "Send invitation"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}