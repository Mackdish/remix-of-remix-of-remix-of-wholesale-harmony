/**
 * Builds and reads the link behind the QR code on a sales receipt.
 *
 * The summary travels in the URL fragment, so customers can open it without
 * signing in and it is never sent to the server. The link is not signed: the
 * page must present it as a copy of the receipt, not as proof of authenticity.
 * Keep customer details out of it.
 */
export type ReceiptSummary = {
  receiptNo: string;
  date: string;
  business: string;
  taxPin: string;
  currency: string;
  itemCount: number;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
};

export function encodeReceipt(r: ReceiptSummary): string {
  const fields = [
    r.receiptNo, r.date, r.business, r.taxPin, r.currency,
    r.itemCount, r.subtotal, r.tax, r.discount, r.total,
  ];
  const bytes = new TextEncoder().encode(JSON.stringify(fields));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeReceipt(encoded: string): ReceiptSummary | null {
  try {
    const binary = atob(encoded.replace(/^#/, "").replace(/-/g, "+").replace(/_/g, "/"));
    const f: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
    if (!Array.isArray(f) || f.length !== 10) return null;
    if (!f.slice(0, 5).every((v) => typeof v === "string")) return null;
    if (!f.slice(5).every((v) => typeof v === "number" && Number.isFinite(v))) return null;
    if (Number.isNaN(Date.parse(f[1])) || !/^[A-Z]{3}$/.test(f[4])) return null;
    const [receiptNo, date, business, taxPin, currency, itemCount, subtotal, tax, discount, total] = f;
    return { receiptNo, date, business, taxPin, currency, itemCount, subtotal, tax, discount, total };
  } catch {
    return null;
  }
}

export function receiptUrl(origin: string, r: ReceiptSummary): string {
  return `${origin}/receipt-check#${encodeReceipt(r)}`;
}
