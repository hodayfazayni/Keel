"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "@/lib/uploadthing";
import { createOrg } from "@/utils/organization";

export function CreateOrganization({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session } = useSession();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function resetState() {
    setName("");
    setLogoUrl(undefined);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!session?.user?.id) {
      setError("you should log in first");
      return;
    }

    if (!name.trim()) {
      setError("organization's name is required");
      return;
    }

    setIsSubmitting(true);
    setError("");

    const result = await createOrg({
      name,
      logo: logoUrl,
      userId: session.user.id,
    });

    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error ?? "unspected error");
      return;
    }

    resetState();
    setOpen(false);
    router.push(`/dashboard/${result.slug}`);
    router.refresh();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) resetState();
      }}
    >
      <DialogTrigger
        render={
          <Button className="p-6 w-20">
            {children}
          </Button>
        }
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            create organization
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            type="text"
            placeholder="organization name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <UploadDropzone
            endpoint="organizationLogo"
            onClientUploadComplete={(res: any) => {
              setLogoUrl(res?.[0]?.url);
            }}
            onUploadError={(uploadError: any) => {
              setError(`failed to upload logo: ${uploadError.message}`);
            }}
          />

          {logoUrl && (
            <img
              src={logoUrl}
              alt="Logo Preview"
              className="h-16 w-16 rounded-md object-cover"
            />
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "creating..." : "create"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}