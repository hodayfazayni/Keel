import { 
    Item,
    ItemContent,
    ItemDescription,
    ItemHeader,
    ItemMedia,
    ItemTitle
 } from "@/components/ui/item";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface commentProps{
    content: string,
    imageUrl: string | null,
    userName: string | null
}

export async function CommentItem(props: commentProps){

    return(
        <Item>
            <ItemMedia variant="icon">
                <Avatar className="h-7 w-7">
                <AvatarImage src={props.imageUrl ?? undefined} />
                <AvatarFallback>
                  {props.userName?.charAt(0).toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
                <ItemHeader>
                    <ItemTitle>{props.userName}</ItemTitle>
                </ItemHeader>
                 <ItemDescription>
                    {props.content}
                 </ItemDescription>
            </ItemContent>
        </Item>
    )
}