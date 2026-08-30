"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Checks for a customer account without exposing bulk directory search. */
export function AccountCheckButton({ customerId }: { customerId: string }) {
  const [result, setResult] = useState("");

  async function check() {
    try {
      const response = await fetch(
        `/api/v1/customers/${customerId}/account-link/check`,
        { method: "POST" },
      );
      const data = (await response.json()) as {
        found?: boolean;
        displayName?: string | null;
        error?: { message: string };
      };
      if (!response.ok) throw new Error(data.error?.message ?? "Check failed.");
      setResult(
        data.found
          ? `${data.displayName ?? "A customer"} has a Fashionista account.`
          : "No matching customer account yet.",
      );
    } catch (caught) {
      setResult(caught instanceof Error ? caught.message : "Check failed.");
    }
  }

  return (
    <div className="stack">
      <Button variant="secondary" onClick={check}>
        Check for Fashionista account
      </Button>
      {result && <p className="muted">{result}</p>}
    </div>
  );
}
