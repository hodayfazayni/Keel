"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadDropzone } from "@/lib/uploadthing";
import { addAttachment } from "@/utils/attachments";

export function UploadAttachment({ taskId, slug }: { taskId: string; slug: string }) {
  const router = useRouter();
  const [error, setError] = useState("");

  return (
    <div className="flex flex-col gap-2">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <UploadDropzone
        endpoint="taskAttachment"
        onClientUploadComplete={async (res) => {
          const file = res?.[0];
          if (!file) return;

          setError("");
          const result = await addAttachment(
            {
              taskId,
              url: file.url,
              fileName: file.name,
              fileType: file.type,
            },
            slug
          );

          if (!result.success) {
            setError(result.message);
            return;
          }

          router.refresh();
        }}
        onUploadError={(uploadError) => {
          setError(`failed to upload: ${uploadError.message}`);
        }}
      />
    </div>
  );
}
