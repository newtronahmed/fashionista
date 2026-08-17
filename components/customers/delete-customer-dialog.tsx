"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Confirms and performs a reversible customer soft-delete. */
export function DeleteCustomerDialog({ customerId }: { customerId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setError("");
    try {
      const response = await fetch(`/api/v1/customers/${customerId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: { message: string } };
        throw new Error(data.error?.message ?? "Could not remove customer.");
      }
      router.replace("/customers");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove customer.");
    }
  }

  if (!confirming) {
    return (
      <Button variant="danger" onClick={() => setConfirming(true)}>
        Remove customer
      </Button>
    );
  }
  return (
    <section className="card stack" role="alertdialog" aria-labelledby="delete-title">
      <strong id="delete-title">Remove this customer?</strong>
      <p>Historical orders will be kept. The customer will disappear from lists.</p>
      <div className="chip-rail">
        <Button variant="danger" onClick={remove}>
          Yes, remove
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)}>
          Cancel
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
