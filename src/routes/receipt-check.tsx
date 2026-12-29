import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { formatDateTime, formatMoney } from "@/lib/format";
import { decodeReceipt, type ReceiptSummary } from "@/lib/receipt-link";

// Public: customers land here by scanning the QR code on a printed receipt.
export const Route = createFileRoute("/receipt-check")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Receipt Details — Wholesale ERP" },
    { name: "description", content: "Details of a scanned sales receipt." },
    { name: "robots", content: "noindex" },
  ] }),
  component: ReceiptCheckPage,
});

function ReceiptCheckPage() {
  const [receipt, setReceipt] = useState<ReceiptSummary | null>(() => decodeReceipt(window.location.hash));

  useEffect(() => {
    const read = () => setReceipt(decodeReceipt(window.location.hash));
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  if (!receipt) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-6 text-center space-y-2">
          <h1 className="text-xl font-bold">Receipt not readable</h1>
          <p className="text-sm text-muted-foreground">This link is incomplete. Please scan the QR code on the receipt again.</p>
        </Card>
      </main>
    );
  }

  const money = (v: number) => formatMoney(v, receipt.currency);
  const rows: Array<[string, string]> = [
    ["Receipt number", receipt.receiptNo],
    ["Date", formatDateTime(receipt.date)],
    ["Seller", receipt.business || "—"],
    ["Seller tax PIN", receipt.taxPin || "—"],
    ["Item lines", String(receipt.itemCount)],
    ["Subtotal", money(receipt.subtotal)],
    ["Tax", money(receipt.tax)],
    ...(receipt.discount > 0 ? [["Discount", `-${money(receipt.discount)}`] as [string, string]] : []),
  ];

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-6">
        <h1 className="text-xl font-bold mb-4">Receipt details</h1>
        <dl className="text-sm divide-y">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right font-medium break-words min-w-0">{value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 py-3 text-base font-bold">
            <dt>Total</dt>
            <dd>{money(receipt.total)}</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-md bg-muted p-3 text-xs text-muted-foreground">
          This is the seller's own copy of the receipt. It is not a KRA tax invoice and has not been checked by KRA.
        </p>
      </Card>
    </main>
  );
}
