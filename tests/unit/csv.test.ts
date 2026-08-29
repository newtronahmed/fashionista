import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "@/lib/export/csv";

describe("csvCell", () => {
  it("quotes all cells and doubles embedded quotes", () => {
    expect(csvCell("Ama's Boutique")).toBe('"Ama\'s Boutique"');
    expect(csvCell('Say "hi"')).toBe('"Say ""hi"""');
  });

  it("neutralizes line breaks so rows cannot be injected", () => {
    expect(csvCell("line1\nline2\r\nline3")).toBe('"line1 line2 line3"');
  });

  it("renders null and undefined as empty quoted cells", () => {
    expect(csvCell(null)).toBe('""');
    expect(csvCell(undefined)).toBe('""');
  });

  it("stringifies numbers", () => {
    expect(csvCell(1200)).toBe('"1200"');
  });
});

describe("toCsv", () => {
  it("serializes a header and rows", () => {
    const doc = toCsv(["id", "name"], [
      ["1", "Ama"],
      ["2", "Kofi"],
    ]);
    expect(doc).toBe('"id","name"\n"1","Ama"\n"2","Kofi"');
  });
});
