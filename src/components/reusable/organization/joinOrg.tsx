import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

async function handlSave(formData: FormData){
    "use server";
    const url = formData.get("url") as string;

    redirect(`${url}`)
}

export function JoinOrganization({ children }: { children: React.ReactNode}){
    return(
        <div>
            <Dialog>
                <DialogTrigger render={
                    <Button className="p-6 w-20" variant="secondary">
                        {children}
                    </Button>
                } />
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Join an organization</DialogTitle>
                    </DialogHeader>
                    <form action={async (formData) => {
                        "use server";
                        await handlSave(formData);
                    }}>
                        <Input type="url" name="url" className="mb-4" placeholder="past invitaiton link"/>
                        <Button type="submit" className="w-12 p-4"> save </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}