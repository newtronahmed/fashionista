export const CONTACT_IMPORT_PRIVACY =
  "We only read the single contact you select. Your contacts are never uploaded or shared.";

type ContactRecord = { name?: string[]; tel?: string[] };
type ContactNavigator = Navigator & {
  contacts?: {
    select(
      properties: readonly ("name" | "tel")[],
      options: { multiple: false },
    ): Promise<ContactRecord[]>;
  };
};

/** Opens the progressive single-contact picker and returns only the selected fields. */
export async function importOneContact(): Promise<{
  fullName: string;
  phone: string;
} | null> {
  const contacts = (navigator as ContactNavigator).contacts;
  if (!contacts) return null;
  const selected = await contacts.select(["name", "tel"], { multiple: false });
  const contact = selected[0];
  if (!contact) return null;
  return {
    fullName: contact.name?.[0] ?? "",
    phone: contact.tel?.[0] ?? "",
  };
}
