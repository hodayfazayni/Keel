import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export default async function LandingPage() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-background px-4">

      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-150 h-87.5 bg-primary/10 blur-[120px] rounded-full pointer-events-none" />

      <main className="relative z-10 max-w-3xl text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-medium rounded-full border border-border bg-muted/50 text-muted-foreground backdrop-blur-sm">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Welcome to Keel Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-foreground">
          Build and scale your project with <span className="text-primary">Keel</span>
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed">
          The all-in-one workspace for your team. Streamline your workflow, manage organizations, and boost productivity effortlessly.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button size="lg" className="w-full sm:w-auto text-base gap-2 px-8 h-12">
            <Link href="/register">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>

          <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8 h-12">
            <Link href="/login">Log in</Link>
          </Button>
        </div>
      </main>

      <footer className="absolute bottom-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()} Keel Inc. All rights reserved.
      </footer>
    </div>
  );
}