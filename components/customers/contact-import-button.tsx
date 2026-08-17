"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CONTACT_IMPORT_PRIVACY,
  importOneContact,
} from "@/lib/contacts/import-one";

type ContactImportButtonProps = {
  onImport(contact: { fullName: string; phone: string }): void;
};

/** Requests exactly one device contact and prefills the customer form. */
export function ContactImportButton({ onImport }: ContactImportButtonProps) {
  const [message, setMessage] = useState("");

  async function pick() {
    try {
      const contact = await importOneContact();
      if (contact) onImport(contact);
      else setMessage("Contact picker is unavailable. You can still enter details manually.");
    } catch {
      setMessage("No contact was selected. You can continue manually.");
    }
  }

  return (
    <section className="card stack">
      <p>{CONTACT_IMPORT_PRIVACY}</p>
      <Button type="button" variant="secondary" onClick={pick}>
        Import one contact
      </Button>
      {message && <small className="muted">{message}</small>}
    </section>
  );
}
