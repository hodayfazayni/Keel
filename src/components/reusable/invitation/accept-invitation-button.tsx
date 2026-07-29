"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { invitationCheck } from "@/utils/invitation";

export function AcceptInvitationButton({ token }: { token: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAccept() {
    setIsLoading(true);
    setError("");

    const result = await invitationCheck(token);

    setIsLoading(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mt-4 flex flex-col gap-2">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button onClick={handleAccept} disabled={isLoading} className="w-full">
        {isLoading ? " joining..." : "accept and join"}
      </Button>
    </div>
  );
}