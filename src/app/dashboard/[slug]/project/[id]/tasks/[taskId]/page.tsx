import { CommentsList } from "@/components/reusable/comments/commentsList";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { hasPermission } from "@/lib/permissions";
import { getOrganizationContext } from "@/utils/organization";
import { Separator } from "@/components/ui/separator";
import { LatestActivitiesList } from "@/components/reusable/comments/activity-log";
import { AttachmentsList } from "@/components/reusable/attachments/attachmentsList";

export default async function TaskPage({
  params,
}: {
  params: Promise<{ slug: string; id: string, taskId: string }>;
}){
  const session = await auth();

  if(!session){
    redirect('/');
  }


  const { slug, taskId, id } = await params;
  const { membership } = await getOrganizationContext(slug);

  const canComment = hasPermission(membership.role, "execute");

  const canManageTasks = hasPermission(membership.role, "execute");

    return(
        <div>
          <LatestActivitiesList slug={slug} taskId={taskId}/>
          <Separator />
          <CommentsList 
            slug={slug}
            taskId={taskId}
            canComment={canComment}
          />
          <Separator className="mt-4"/>
          <AttachmentsList taskId={taskId} slug={slug} canUpload={canManageTasks} />
        </div>
    )
}