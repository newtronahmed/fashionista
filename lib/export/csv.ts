/** Minimal RFC 4180-style CSV helpers shared by export routes. */

/** Escapes one cell: quotes doubled, line breaks neutralized to spaces. */
export function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replaceAll('"', '""').replace(/[\r\n]+/g, " ")}"`;
}

/** Serializes a header plus rows into a CSV document. */
export function toCsv(
  header: string[],
  rows: Array<Array<string | number | null | undefined>>,
): string {
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}
