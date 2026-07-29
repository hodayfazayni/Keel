import { Button } from "@/components/ui/button";
import { auth } from "@/auth";
import Link from "next/link";
import { redirect } from "next/navigation";



export default async function Home() {
  const session = await auth();

  
  if(session){
    redirect("/dashboard");
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-4xl">Welcome to our SaaS app</h1>
      <main className="flex gap-4">
        <Button variant="secondary" className="p-8">
          <Link href="/register">register</Link>
        </Button>
        <Button className="p-8">
          <Link href="/login">login</Link>
        </Button>
      </main>
    </div>
  );
}

