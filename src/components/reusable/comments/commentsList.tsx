import { CreateCommentDialog } from "./createComment";
import { getComments } from "@/utils/comments";
import { CommentItem } from "./commentItem";

interface commentsListProps {
  taskId: string;
  slug: string;
  canComment: boolean;
}

export async function CommentsList(props: commentsListProps) {
  const result = await getComments(props.taskId, props.slug);

  if (!result.success) {
    return <p>{result.message}</p>;
  }

  if (result.comments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-150">
        <p className="text-muted-foreground">no comments yet</p>
        {props.canComment && (
          <CreateCommentDialog slug={props.slug} taskId={props.taskId} />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-center text-3xl m-8">Comments</h1>
      {result.comments.map((comment) => (
        <CommentItem
          key={comment.id}
          content={comment.content}
          userName={comment.user.name}
          imageUrl={comment.user.image}
        />
      ))}

      {props.canComment && (
        <CreateCommentDialog taskId={props.taskId} slug={props.slug} />
      )}
    </div>
  );
}