"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ContactImportButton } from "./contact-import-button";

type CustomerValues = {
  id?: string;
  fullName?: string;
  phoneE164?: string;
  email?: string | null;
  address?: string | null;
  gender?: string | null;
  notes?: string | null;
  tags?: string[];
};

/** Creates or edits a customer with safe API error feedback. */
export function CustomerForm({ initial = {} }: { initial?: CustomerValues }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initial.fullName ?? "");
  const [phone, setPhone] = useState(initial.phoneE164 ?? "+233");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(
        initial.id ? `/api/v1/customers/${initial.id}` : "/api/v1/customers",
        {
          method: initial.id ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            fullName,
            phoneE164: phone,
            email: form.get("email") || null,
            address: form.get("address") || null,
            gender: form.get("gender") || null,
            notes: form.get("notes") || null,
            tags: String(form.get("tags") ?? "")
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
          }),
        },
      );
      const data = (await response.json()) as {
        customer?: { id: string };
        error?: { message: string };
      };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not save customer.");
      router.push(`/customers/${data.customer?.id ?? initial.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save customer.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      {!initial.id && (
        <ContactImportButton
          onImport={(contact) => {
            setFullName(contact.fullName);
            setPhone(contact.phone);
          }}
        />
      )}
      <form className="card stack" onSubmit={submit}>
        <label className="field">
          Full name
          <input
            name="fullName"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
        </label>
        <label className="field">
          Phone
          <input
            name="phoneE164"
            type="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>
        <label className="field">
          Email
          <input name="email" type="email" defaultValue={initial.email ?? ""} />
        </label>
        <label className="field">
          Address
          <input name="address" defaultValue={initial.address ?? ""} />
        </label>
        <label className="field">
          Gender
          <input name="gender" defaultValue={initial.gender ?? ""} />
        </label>
        <label className="field">
          Tags (comma separated)
          <input name="tags" defaultValue={initial.tags?.join(", ") ?? ""} />
        </label>
        <label className="field">
          Notes
          <textarea name="notes" defaultValue={initial.notes ?? ""} />
        </label>
        {error && <p role="alert">{error}</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save customer"}
        </Button>
      </form>
    </div>
  );
}
