"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

const STANDARD_KEYS = ["bust", "waist", "hip", "shoulder", "sleeve", "length"] as const;

/** Captures standard and custom body measurements for a CRM-local set. */
export function MeasurementForm({
  customerId,
  defaultUnit = "cm",
}: {
  customerId: string;
  defaultUnit?: "cm" | "in";
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const standardFields: Record<string, number> = {};
      for (const key of STANDARD_KEYS) {
        const value = Number(form.get(key) || 0);
        if (value > 0) standardFields[key] = value;
      }
      const customName = String(form.get("customName") || "").trim();
      const customValue = Number(form.get("customValue") || 0);
      const response = await fetch(`/api/v1/customers/${customerId}/measurements`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          label: form.get("label"),
          unit: form.get("unit"),
          standardFields,
          customFields:
            customName && customValue
              ? [{ name: customName, value: customValue }]
              : [],
          notes: form.get("notes") || null,
        }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not save measurements.");
      router.refresh();
      event.currentTarget.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save measurements.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <label className="field">
        Label
        <input name="label" required maxLength={120} placeholder="Bridal fitting" />
      </label>
      <label className="field">
        Unit
        <select name="unit" defaultValue={defaultUnit}>
          <option value="cm">Centimetres</option>
          <option value="in">Inches</option>
        </select>
      </label>
      <div className="grid">
        {STANDARD_KEYS.map((key) => (
          <label key={key} className="field">
            {key}
            <input name={key} type="number" min="0" step="0.1" />
          </label>
        ))}
      </div>
      <div className="grid">
        <label className="field">
          Custom field
          <input name="customName" placeholder="Neck" />
        </label>
        <label className="field">
          Value
          <input name="customValue" type="number" min="0" step="0.1" />
        </label>
      </div>
      <label className="field">
        Notes
        <textarea name="notes" maxLength={2000} />
      </label>
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save measurements"}
      </Button>
    </form>
  );
}
