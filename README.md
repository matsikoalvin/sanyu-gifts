# Sanyu — Ugandan gift baskets, delivered by SafeBoda

A working full-stack demo of a Kampala gift-basket storefront:

- Browse curated baskets or build your own from a shelf of Uganda-made treats.
- Photo-rich catalog and curated baskets, with locally hosted Pexels imagery.
- Basket capacity meter, handwritten gift note, gift wrap.
- A seasonal Christmas hamper and a light festive theme across the storefront.
- Live delivery quote from the SafeBoda API at checkout.
- Orders dispatched to SafeBoda with optional delivery-code confirmation.
- Tracking page with status timeline, rider details and live updates.
- SafeBoda event + tracking webhook handlers with deduplication.
- SQLite persistence, demo payment, and a fully simulated delivery mode so the
  whole flow works before you have API credentials.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, better-sqlite3,
Zod and the SafeBoda business delivery API.

---

## Quick start

```bash
npm install
cp .env.example .env.local      # PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000.

No SafeBoda credentials are needed for the default demo. `SAFEBODA_MODE=mock`
simulates quote pricing, rider assignment and delivery over about 2.5 minutes so
you can watch the tracking page update end-to-end.

To see a complete order quickly:

1. Open **Build a basket** and choose a kiondo.
2. Add a few treats and a note, then continue.
3. Fill in the checkout form with any valid Ugandan mobile number
   (e.g. `0772 123 456`) and a Kampala area + landmark.
4. Click **Get delivery quote**, then **Place order**.
5. Stay on the confirmation page — the status advances automatically
   (request → rider → pickup → delivered).

Orders are stored in `data/sanyu-gifts.db`. To reset, stop the server, delete
that file, and start it again.

---

## Imagery & seasonal content

Product, basket and curated-basket photos live in `public/images/` and are served
through `next/image`. The photography is sourced from
[Pexels](https://www.pexels.com/license/) and is free to use under the Pexels
license. Replace any file with your own product photography using the same path
to keep the catalog intact.

The Christmas hamper and its order-by date are defined in `CURATED_BASKETS` in
[`src/lib/catalog.ts`](src/lib/catalog.ts). The `seasonal: true` flag drives the
festive homepage feature and the Christmas quick-start chip in the builder;
remove or update that entry when the season changes.

---

## SafeBoda integration

The app follows the official SafeBoda business API flow:

```
POST /v1/auth/token        → cache JWT until expiresAt
POST /v1/estimates         → trackingId + price/distance/duration
POST /v1/trips             → book using that trackingId
GET  /v1/trips/{trackingId}→ reconcile / poll
webhooks                   → event status + rider positions
```

Implemented in [`src/lib/safeboda.ts`](src/lib/safeboda.ts). Highlights:

- JWT is cached in memory and refreshed 60 seconds before expiry.
- `EXPIRED_TOKEN` triggers one token refresh + retry.
- `Idempotency-Key` is sent on estimates and trips; duplicate trips are reconciled.
- SafeBoda error codes are mapped to friendly checkout messages.
- Live tracking links are read from responses, never hard-coded.
- Delivery codes are **not stored**: the webhook payload never includes them,
  and the app refuses to persist them. In mock mode a fake code is shown for the
  demo only.

### Going from mock → staging

1. Ask the SafeBoda integration team for staging `key` + `secret`, and make sure
   the staging business wallet is funded.
2. Set the values in `.env.local`:

   ```env
   SAFEBODA_MODE=staging
   SAFEBODA_KEY=...
   SAFEBODA_SECRET=...
   ```

3. For webhooks, expose your app over HTTPS (ngrok or Cloudflare Tunnel) and set:

   ```env
   APP_URL=https://your-tunnel.example.com
   SAFEBODA_WEBHOOK_SECRET=<long random string>
   ```

   Webhook URLs are only registered when `APP_URL` is HTTPS and the secret is
   set. The URLs are:
   `/api/webhooks/safeboda/<secret>/event` and `/tracking`.

4. Restart the app. Quotes and trips now use the SafeBoda sandbox
   (trips are simulated by SafeBoda, no real rider).

Production access is issued separately by SafeBoda. Set `SAFEBODA_MODE=live`,
use production credentials, and point `APP_URL` at your deployed HTTPS domain.

> **Business details to change before launch:** the pickup address and
> coordinates live in `OFFICE` in [`src/lib/catalog.ts`](src/lib/catalog.ts).
> Replace the placeholder studio address, phone and coordinates with yours.
> The delivery-area centroids live in `KAMPALA_AREAS` in the same file; a
> production build should replace area centroids with a map pin or geocoder.

---

## Project map

```
src/app/
  page.tsx                     Marketing home + curated baskets
  build/                       Basket builder
  checkout/                    Details, live delivery quote, payment
  orders/[reference]/          Confirmation + live tracking page
  api/delivery/quote/          SafeBoda estimate + persisted quote
  api/orders/                  Server-priced order creation + dispatch
  api/orders/[reference]/      Order state (used for polling)
  api/webhooks/safeboda/...    Event + tracking webhooks

src/components/
  basket/                      Basket state (localStorage) + provider
  builder/                     Builder UI + sticky summary
  catalog/                     Item visuals + curated basket cards
  checkout/                    Checkout form
  orders/                      Tracking UI with polling
  layout/                      Header + footer

src/lib/
  catalog.ts                   Items, baskets, presets, areas, office
  db.ts                        SQLite schema + catalog seeding
  orders.ts                    Order creation, dispatch, sync, webhooks
  quotes.ts                    Delivery quote persistence
  safeboda.ts                  SafeBoda client + mock provider
  status.ts                    Shared status labels/mapping (client-safe)
  validation.ts                Zod schemas
```

### Order lifecycle

```
pending → dispatching → in_transit → delivered
                    ↘ dispatch_failed
                    ↘ cancelled / failed (SafeBoda status)
```

`orders.status` is the customer-facing state; `orders.provider_status` stores the
raw SafeBoda status (`TRIP_REQUESTED`, `DRIVER_ACCEPTED`, `TRIP_STARTED`, …).
Webhook events are deduplicated in `provider_events` on
`(tracking_id, status, timestamp)`.

### API routes

| Route | Purpose |
| --- | --- |
| `POST /api/delivery/quote` | Validate area/landmark, call SafeBoda estimate, store quote |
| `POST /api/orders` | Re-price basket from DB, verify quote, create order, dispatch trip |
| `GET /api/orders/[reference]` | Poll order; syncs mock/live SafeBoda status (30s throttle live) |
| `POST /api/webhooks/safeboda/[secret]/event` | Trip status webhook |
| `POST /api/webhooks/safeboda/[secret]/tracking` | Rider position webhook |

All money is stored as integer UGX. The client never controls prices: the order
API reloads basket, items, wrap fee and quote from SQLite.

---

## Payments

This demo implements two mock payment methods:

- **Demo Mobile Money** — instantly marked paid. No money moves.
- **Pay on delivery** — marked unpaid.

Both dispatch to SafeBoda immediately. For production, add a real provider
(Flutterwave, MTN MoMo, Airtel Money) and only call `bookDelivery` after payment
confirmation. The dispatch call is isolated in `dispatchOrder()` so it can be
moved behind a payment webhook.

## Production checklist

- [ ] Replace `OFFICE` and delivery area data with real locations.
- [ ] Add authentication for any admin/ops views (none included).
- [ ] Add real payments and dispatch only after successful payment.
- [ ] Add rate limiting / abuse protection to quote and order endpoints.
- [ ] Move SQLite to a managed database if deploying serverless.
- [ ] Verify webhook secret handling and rotate it regularly.
- [ ] Add stock counts, cut-off times and scheduled delivery slots.
- [ ] Add monitoring/alerting for `dispatch_failed` orders.
- [ ] Confirm SafeBoda production credentials, wallet funding and service areas.
- [ ] Consider a map pin (Leaflet/Mapbox) instead of area centroids.
- [ ] Review privacy policy and data retention for recipient phone/address.

## Scripts

```bash
npm run dev        # start dev server
npm run build      # production build
npm start          # production server
npm run lint       # ESLint
npm run typecheck  # TypeScript
```
