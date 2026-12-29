import { describe, expect, it } from "vitest";
import { decodeReceipt, encodeReceipt, receiptUrl } from "../receipt-link";

const sample = {
  receiptNo: "RCP-000123", date: "2026-12-26T10:42:00.000Z", business: "Café Wholesale — Wote",
  taxPin: "P000000000X", currency: "KES", itemCount: 4, subtotal: 458.62, tax: 1.38, discount: 0, total: 460,
};

describe("receipt link", () => {
  it("round-trips a receipt through the QR link", () => {
    const url = new URL(receiptUrl("https://shop.example", sample));
    expect(url.pathname).toBe("/receipt-check");
    expect(decodeReceipt(url.hash)).toEqual(sample);
  });

  it("rejects missing, damaged or malformed links", () => {
    expect(decodeReceipt("")).toBeNull();
    expect(decodeReceipt("#not-a-receipt")).toBeNull();
    expect(decodeReceipt(encodeReceipt(sample).slice(0, -8))).toBeNull();
    expect(decodeReceipt(encodeReceipt({ ...sample, currency: "bad" }))).toBeNull();
    expect(decodeReceipt(encodeReceipt({ ...sample, date: "nope" }))).toBeNull();
  });
});
