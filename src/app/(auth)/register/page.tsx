"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

import {
  Card,
  CardTitle,
  CardHeader,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { registerUser } from "@/utils/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    try {
      const result = await registerUser(formData);

      if (!result.success) {
        setError(result.message);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError("something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  const handleSocialSignIn = (provider: "github" | "google") => {
    signIn(provider, { callbackUrl: "/dashboard" });
  };

  return (
    <div className="flex h-screen justify-center items-center">
      <Card className="w-full max-w-md p-6 bg-card border-border">
        <CardContent>
          <CardHeader className="flex flex-col items-center text-center">
            <CardTitle className="text-2xl font-bold text-foreground">
              Welcome to Keel!
            </CardTitle>
          </CardHeader>
          <CardDescription className="text-sm text-muted-foreground flex items-center mb-6 gap-2 text-center justify-center">
            Create your account
          </CardDescription>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Input
                name="name"
                type="text"
                placeholder="Your name"
                required
              />
            </div>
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
                minLength={8} 
                required
              />
            </div>

            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading ? "Registering..." : "Register"}
            </Button>

            {error && (
              <p className="text-sm text-red-600 text-center">{error}</p>
            )}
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
              <img src="/github.svg" alt="GitHub" className="w-4 h-4" /> Github
            </Button>

            <Button
              variant="outline"
              type="button"
              className="w-full gap-2"
              onClick={() => handleSocialSignIn("google")}
            >
              <img src="/google.svg" alt="Google" className="w-4 h-4" /> Google
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}