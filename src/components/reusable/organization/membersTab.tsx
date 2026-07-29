import {
    Item,
    ItemMedia,
    ItemActions,
    ItemContent,
    ItemTitle,
    ItemDescription
} from "@/components/ui/item";
import { Button } from "@/components/ui/button";
import { banMember } from "@/utils/membership";
import { Membership } from "@prisma/client";
import { canDeleteMember } from "@/lib/permissions";
import { InvitationDialog } from "@/components/reusable/invitation/invitationDialog";
import { getOrganizationMembers } from "@/utils/membership";


interface MembersTabProps{
    members: Membership[],
    slug: string,
    permission: boolean,
    membership: Membership,
    invitePermission: boolean,
    organizationId: string
}

export async function MembersTab(props: MembersTabProps){
    const members = await getOrganizationMembers(props.organizationId);

    return(
        <div className="py-4 text-sm text-muted-foreground">
            {members.map((member) => {
              return(
                <Item key={member.id}>
                  <ItemMedia>
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-sm font-medium text-primary">
                      {member?.user?.name?.charAt(0).toUpperCase()}
                    </div>
                  </ItemMedia>
                    <ItemContent>
                      <ItemTitle>
                        {member.user.name}
                      </ItemTitle>
                      <ItemDescription  className="text-xs text-muted-foreground">{member.role.toLowerCase()}</ItemDescription>
                       
                    </ItemContent>
                    <ItemActions>
                        {
                          props.permission &&
                          canDeleteMember(
                              props.membership.role,
                              member.role
                          )
                          &&
                          <form action={async () => {
                            "use server";
                            await banMember(member.user.id, props.slug);
                          }}>
                            <Button type="submit">ban</Button>
                          </form>
                        }
                    </ItemActions>
                  
                </Item>
              )
            })}
            <div className="flex justify-center items-center h-10 absolute bottom-10 w-100 left-20 md:left-60 ">
              {
                props.invitePermission ? 
                <InvitationDialog slug={props.slug}/> :
                null
              }
            </div>
            
          </div>
    )
}