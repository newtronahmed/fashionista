"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { toMinorUnits } from "@/lib/domain/money";
import { enqueueMutation } from "@/lib/sync/queue";

/** Records a replay-safe payment and refreshes inline financials. */
export function RecordPaymentForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const idempotencyKey = crypto.randomUUID();
    const payload = {
      orderId,
      amountMinor: toMinorUnits(Number(form.get("amount"))),
      method: String(form.get("method")),
      paidAt: new Date(String(form.get("paidAt"))).toISOString(),
      notes: (form.get("notes") as string) || null,
    };
    try {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        await enqueueMutation({
          type: "payment_create",
          idempotencyKey,
          payload,
        });
        event.currentTarget.reset();
        router.refresh();
        return;
      }
      const response = await fetch(`/api/v1/orders/${orderId}/payments`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "idempotency-key": idempotencyKey,
        },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not record payment.");
      event.currentTarget.reset();
      router.refresh();
    } catch (caught) {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        await enqueueMutation({
          type: "payment_create",
          idempotencyKey,
          payload,
        });
        event.currentTarget.reset();
        router.refresh();
      } else {
        setError(caught instanceof Error ? caught.message : "Could not record payment.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h2 className="subtitle">Record payment</h2>
      <label className="field">
        Amount (GH₵)
        <input name="amount" type="number" min="0.01" step="0.01" required />
      </label>
      <label className="field">
        Method
        <select name="method" defaultValue="mobile_money">
          <option value="mobile_money">Mobile money</option>
          <option value="cash">Cash</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label className="field">
        Date
        <input
          name="paidAt"
          type="datetime-local"
          required
          defaultValue={new Date().toISOString().slice(0, 16)}
        />
      </label>
      <label className="field">
        Notes
        <textarea name="notes" maxLength={1000} />
      </label>
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Recording…" : "Record payment"}
      </Button>
    </form>
  );
}
