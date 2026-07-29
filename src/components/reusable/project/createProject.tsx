"use client"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createProject } from "@/utils/projects";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface projectData{
    slug: string
}




export function CreateProjectDialog({ slug }: projectData){
    const router = useRouter();
    const [ error, setError ] = useState("");
    const [ isSubmitting, setIsSubmitting ] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>){
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        setIsSubmitting(true);
        setError("")

        const name = formData.get("name") as string;
        const description = formData.get("description") as string;

        const result = await createProject({name, description, slug});

        setIsSubmitting(false);

        if (!result.success) {
            setError(result.error);
            return;
        }

        router.refresh();
        return result;
    }
    return(
        <Dialog>
            <DialogTrigger render={
                <Button className="rounded-xl bg-green-600"> create project </Button>
            }/>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>create project</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <Input type="text" name="name" placeholder="project name" required className="mb-4"/>

                    <Input type="text" name="description" placeholder="project description" required className="mb-4"/>

                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <Button type="submit">
                        {isSubmitting ? "creating..." : "create"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}