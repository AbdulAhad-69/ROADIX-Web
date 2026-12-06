# Payment Gateway Side Plan — SSLCommerz Sandbox, AamarPay Sandbox & COD

## Current v1 Scope

In **v1**, ROADIX Web records **Cash / Offline Settlement** (`settlements.method = 'cash'`) on completed service requests after the motorist approves an itemized quote. No external payment gateway credentials are required in v1.

## Future Swap Plan (Zero Schema Rewrite Required)

The `settlements` table already includes:
- `method`: PostgreSQL enum `('cash', 'sslcommerz', 'aamarpay')` (where `'cash'` maps directly to **COD / Cash on Delivery**).
- `status`: PostgreSQL enum `('pending', 'paid', 'failed', 'refunded')`.
- `provider_transaction_id`: stores the gateway `tran_id` / `pg_txnid`.
- `gateway_metadata`: stores verified IPN/validation payloads (`jsonb`).

When you decide to switch from manual v1 cash recording to **SSLCommerz Sandbox + AamarPay Sandbox + COD**:

1. **Environment Variables (`.env` — server only):**
   - `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWD`, `SSLCOMMERZ_SANDBOX=true`
   - `AAMARPAY_STORE_ID`, `AAMARPAY_SIGNATURE_KEY`, `AAMARPAY_SANDBOX=true`
2. **Server Payment Adapters (`src/server/payments/`):**
   - `sslcommerz.adapter.ts` — session init + server-to-server Order Validation API verification.
   - `aamarpay.adapter.ts` — sandbox payment init + server-to-server transaction status verification.
   - `cod.adapter.ts` — records COD confirmation by assigned mechanic / motorist.
3. **API Routes (`src/app/api/v1/payments/`):**
   - `POST /api/v1/payments/init` — selects `sslcommerz | aamarpay | cash` (COD) for an approved quote.
   - `POST /api/v1/payments/sslcommerz/ipn` & `POST /api/v1/payments/aamarpay/callback` — idempotent server-verified callbacks (never trust a browser redirect alone as proof of payment).
4. **UI Swap:**
   - Replace the v1 cash settlement panel on `/requests/[id]` and `/motorist` with a 3-option selector: **SSLCommerz (Sandbox)**, **AamarPay (Sandbox)**, and **COD (Cash)**.
