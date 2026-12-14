# Unique QR codes on receipts

Add a scan-ready QR code to every sale receipt and customer return receipt. Each QR code will open the matching receipt, using the current app address and that receipt's unique ID.

## Implementation
- Add a small shared receipt QR display and URL builder.
- Place it on both printable receipt pages so it appears in the printed copy.
- Test that different receipt IDs and receipt types produce distinct destinations.

## Technical details
- Use `qrcode.react` to render standard high-contrast QR codes in the browser.
- Build the destination from the current origin after hydration, avoiding server-rendering mismatches and fixed-domain assumptions.
