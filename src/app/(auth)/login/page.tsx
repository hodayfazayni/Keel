"use client";

import Image from "next/image";
import { useState } from "react";
import { signIn } from "next-auth/react"; 
import { useRouter } from "next/navigation";

import {
  Card,
  CardTitle,
  CardHeader,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function LoginPage(){

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if(result?.error) {
        setError("password or email incorrect");
      } else {

        router.push("/dashboard"); 
        router.refresh();
      }
    } catch(err){
      setError("something went wrong, try again");
    } finally{
      setIsLoading(false);
    }
  }

  const handleSocialSignIn = (provider: "github" | "google") => {
    signIn(provider, { callbackUrl: "/dashboard" });
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <Card className="w-full max-w-md p-6 bg-card border-border">
        <CardContent>
          <CardHeader className="flex flex-col items-center text-center">
            <CardTitle className="text-2xl font-bold text-foreground">
              Welcome back
            </CardTitle>
          </CardHeader>

          <CardDescription className="text-sm text-muted-foreground flex items-center mb-6 gap-2 text-center justify-center">
            Log in to your account
          </CardDescription>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">

              <Input 
                name="email" 
                type="email" 
                placeholder="name@example.com" 
                required 
              />
            </div>
            <div className="space-y-2">

              <Input 
                name="password" 
                type="password" 
                placeholder="••••••••" 
                required 
              />
            </div>
            
            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Log in"}
            </Button>
            
            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
          </form>

          <div className="relative my-6">
            <Separator className="mb-2" />
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              type="button"
              className="w-full gap-2"
              onClick={() => handleSocialSignIn("github")}
            >
              <Image src="/github.svg" alt="GitHub" width={16} height={16} /> Github
            </Button>

            <Button
              variant="outline"
              type="button"
              className="w-full gap-2"
              onClick={() => handleSocialSignIn("google")}
            >
              <Image src="/google.svg" alt="Google" width={16} height={16} /> Google
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}