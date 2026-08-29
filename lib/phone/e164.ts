import { parsePhoneNumberFromString } from "libphonenumber-js";
import { ApiError } from "@/lib/api/errors";

/** Normalizes a Ghana or international phone number to E.164. */
export function normalizePhone(value: string, defaultCountry: "GH" = "GH"): string {
  const phone = parsePhoneNumberFromString(value.trim(), defaultCountry);
  if (!phone?.isValid()) {
    throw new ApiError(400, "INVALID_PHONE", "Enter a valid phone number.");
  }
  return phone.number;
}

/** Formats a stored E.164 number for people to read. */
export function formatPhone(value: string): string {
  return parsePhoneNumberFromString(value)?.formatInternational() ?? value;
}
