"use client";

import { useState } from "react";
import { createComment } from "@/utils/comments";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";

interface dialogProps{
    taskId: string,
    slug: string
}

export function CreateCommentDialog({ taskId, slug }: dialogProps){
    const router = useRouter();
    const [ error, setError ] = useState("");
    const [ isLoading, setIsLoading ] = useState(false);

    async function handlSubmit(event: React.FormEvent<HTMLFormElement>){
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const content = formData.get("content") as string;

        setIsLoading(true);
        setError("");

        const result = await createComment( {taskId, content}, slug);

        setIsLoading(false);

        if(!result.success){
            setError(result.message);
        }

        router.refresh();
    }

    return(
        <Dialog>
            <DialogTrigger render={
                    <Button className="bg-green-600"> new </Button>
                }/>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>create new comment</DialogTitle>
                </DialogHeader>
                    <form onSubmit={handlSubmit}>
                        <Textarea name="content" className="mb-4"/>
                        {
                            error && 
                            <p className="text-red-600">{error}</p>
                        }
                        <Button type="submit">
                            {isLoading ? "creating ..." : "create"}
                        </Button>
                    </form>
            </DialogContent>
        </Dialog>
    )
}