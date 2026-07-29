import { auth } from "@/auth";
import { getMemberships } from "@/utils/membership";
import { Membership } from "@prisma/client";
import { redirect } from "next/navigation";


export default async function DashboardPage(){
    const session = await auth();

    if(!session){
        redirect("/login");
        return;
    }

    const memberships: Membership[] = await getMemberships(session.user.id);

    return(
        <div className="flex justify-center items-center h-full">
            <p className="text-muted-foreground">open an organization from the side bar</p>
        </div>
    )
}