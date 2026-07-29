import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription } from "@/components/ui/item";
import { FileText } from "lucide-react";

interface attachmentItemProps {
  url: string;
  fileName: string;
  fileType: string;
  uploaderName: string | null;
}

export function AttachmentItem({ url, fileName, fileType, uploaderName }: attachmentItemProps) {
  const isImage = fileType.startsWith("image/");

  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      <Item className="hover:bg-muted/50">
        <ItemMedia>
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={fileName}
              className="h-10 w-10 rounded-md object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
              <FileText className="h-5 w-5 text-muted-foreground" />
            </div>
          )}
        </ItemMedia>

        <ItemContent>
          <ItemTitle className="truncate">{fileName}</ItemTitle>
          <ItemDescription className="text-xs text-muted-foreground">
            رفعه {uploaderName ?? "مستخدم"}
          </ItemDescription>
        </ItemContent>
      </Item>
    </a>
  );
}
