"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { OrderPhotos } from "@/components/orders/order-photos";
import { toMinorUnits } from "@/lib/domain/money";

type CustomerOption = { id: string; fullName: string };

/** Creates a customer-linked order with integer financial values and photos. */
export function OrderForm({
  customers,
  initialCustomerId,
}: {
  customers: CustomerOption[];
  initialCustomerId?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [photoAssetIds, setPhotoAssetIds] = useState<string[]>([]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customerId: form.get("customerId"),
          description: form.get("description"),
          dueDate: form.get("dueDate"),
          totalPriceMinor: toMinorUnits(Number(form.get("totalPrice"))),
          estimatedCostsMinor: toMinorUnits(Number(form.get("estimatedCosts") || 0)),
          notes: form.get("notes") || null,
          photoAssetIds,
        }),
      });
      const data = (await response.json()) as {
        order?: { id: string };
        error?: { message: string };
      };
      if (!response.ok || !data.order) {
        throw new Error(data.error?.message ?? "Could not create order.");
      }
      router.push(`/orders/${data.order.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create order.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <label className="field">
        Customer
        <select name="customerId" defaultValue={initialCustomerId} required>
          <option value="">Choose a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.fullName}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Style or description
        <textarea name="description" minLength={2} required />
      </label>
      <label className="field">
        Due date
        <input name="dueDate" type="date" required />
      </label>
      <label className="field">
        Total price (GH₵)
        <input name="totalPrice" type="number" min="0" step="0.01" required />
      </label>
      <label className="field">
        Estimated costs (GH₵)
        <input name="estimatedCosts" type="number" min="0" step="0.01" />
      </label>
      <label className="field">
        Notes
        <textarea name="notes" maxLength={2000} />
      </label>
      <OrderPhotos onAssetsChange={setPhotoAssetIds} />
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create order"}
      </Button>
    </form>
  );
}
