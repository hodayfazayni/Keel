import { getAttachment } from "@/utils/attachments";
import { AttachmentItem } from "./attachmentItem";
import { UploadAttachment } from "./uploadAttachment";

interface attachmentsListProps {
  taskId: string;
  slug: string;
  canUpload: boolean;
}

export async function AttachmentsList({ taskId, slug, canUpload }: attachmentsListProps) {
  const result = await getAttachment(taskId, slug);

  if (!result.success) {
    return <p className="text-sm text-destructive">{result.message}</p>;
  }

  return (
    <div className="flex flex-col gap-4 mb-8">
      <h2 className="text-lg font-semibold">Attachment</h2>

      {result.attachment.length === 0 ? (
        <p className="text-sm text-muted-foreground">there are no attachments yet</p>
      ) : (
        <div className="flex flex-col gap-1">
          {result.attachment.map((file) => (
            <AttachmentItem
              key={file.id}
              url={file.url}
              fileName={file.fileName}
              fileType={file.fileType}
              uploaderName={file.uploadedBy.name}
            />
          ))}
        </div>
      )}

      {canUpload && <UploadAttachment taskId={taskId} slug={slug} />}
    </div>
  );
}
