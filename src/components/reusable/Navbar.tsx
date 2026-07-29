import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import Link from "next/link";
import { CreateOrganization } from "@/components/reusable/organization/createOrg";
import { JoinOrganization } from "@/components/reusable/organization/joinOrg";
import { Button } from "../ui/button";
import { signOut } from "@/auth";
import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";


export function Navbar(){
    return(
        <NavigationMenu>
            <NavigationMenuList>
                <NavigationMenuItem>
                    <CreateOrganization>
                        
                            <img src="/add.svg" alt="add" />
                            New
                    </CreateOrganization>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <JoinOrganization>
                        
                            <img src="/join.svg" alt="add" />
                            Join
                    </JoinOrganization>
                </NavigationMenuItem>
                <NavigationMenuItem>
                    <NavigationMenuLink>
                        <form action={async () => {
                            "use server";
                            await signOut();
                            redirect('/');
                        }}>
                            <Button type="submit" variant="outline">
                                <LogOut />
                            </Button>
                            
                        </form>
                    </NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>  
        </NavigationMenu>
    )
}