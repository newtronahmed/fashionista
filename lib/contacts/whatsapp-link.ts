/** Builds an optional WhatsApp deep link for a stored E.164 phone. */
export function buildWhatsAppLink(phoneE164: string, text?: string): string {
  const digits = phoneE164.replace(/\D/g, "");
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}
