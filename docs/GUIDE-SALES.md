# Preview-only guides and manual payments

Use **Guides** in the admin portal to edit the Handshake and Outlier Project A–G drafts or Prolific's Waitlist Help draft. Titles, categories, ordering, preview text, and publication status use the existing CMS. The setup script creates missing drafts without overwriting edits.

## Upload and publish

1. Open a guide and write its **public preview** in the content editor.
2. Under **Paid PDF download**, select the complete PDF from your device (unencrypted, maximum 4 MB).
3. Set the price in minor units (for example, `50000` means `500.00`) and the three-letter currency.
4. Enable purchases, save the download, and publish the guide when ready.

Full files stay in private storage. Multi-page PDFs get a separate first-page PDF preview; one-page PDFs use only the written preview. Never paste the complete paid content into the public content editor or upload it through the public image uploader. Upload only material you have rights to distribute, using original assessment preparation rather than leaked answers.

## Receiving details

A super administrator can open **Guide sales & payments** (`/admin/guide-sales`) to add, edit, reorder, disable, or delete payment methods:

- Paybill and account number
- Till number
- Send Money phone number
- PayPal receiving address
- Bank name and account number
- Crypto receiving address, coin, and network

Enter receiving instructions only. No API credentials, wallet seed phrases, or private keys belong in these fields. Methods are manual instructions, not payment-provider integrations. No receiving details are populated automatically.

## Customer and review flow

Customers enter a name and email, choose a payment method, and receive a private order page. No account is required. They must bookmark that page: automatic email delivery is not implemented. The order page displays the price and instructions captured at checkout, so subsequent edits do not change an existing order.

After paying, the customer submits a transaction reference. This does **not** unlock the file. In Guide sales & payments, independently check the receiving account for the correct amount and currency, enter the verified reference, tick the verification checkbox, and confirm the order. The customer can then refresh their private page and download the full PDF.

Reject unmatched payments or revoke an approved order's future download access. A previously downloaded file cannot be recalled. Verified references cannot be reused for the same payment-method record. Pending payment requests expire after seven days; submitted requests remain available for review.

Order links contain random access tokens. The database stores token hashes. Treat the customer's link as private: anyone holding it can view that order and use its approved download access. Payment review actions are permission checked and audited. Orders retain the purchased file and price when a guide's current offer changes. Guides with order history cannot be deleted; unpublish them instead.

## Deployment

Apply `prisma migrate deploy`, then run `node --import tsx scripts/seed-assessment-projects.ts` with the intended database environment. The migration enables row-level security on the three new tables. On Supabase, restrict their Data API access with:

```sql
REVOKE ALL ON TABLE public.guide_downloads, public.manual_payment_methods, public.guide_orders FROM anon, authenticated;
```

Existing table permissions and class bookings are unchanged.
