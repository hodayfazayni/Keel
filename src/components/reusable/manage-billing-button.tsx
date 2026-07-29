"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { createBillingPortalSession } from "@/utils/billing";

export function ManageBillingButton({ slug }: { slug: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleManage() {
    setIsLoading(true);
    setError("");

    const result = await createBillingPortalSession(slug);

    if (!result.success) {
      setIsLoading(false);
      setError(result.message);
      return;
    }

    window.location.href = result.url;
  }

  return (
    <div className="flex flex-col gap-2">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button variant="outline" onClick={handleManage} disabled={isLoading}>
        {isLoading ? "جاري التحويل..." : "إدارة الاشتراك والفواتير"}
      </Button>
    </div>
  );
}
