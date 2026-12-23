# WeCure storefront

The public shop for WeCure Pharmacy: catalogue, bag, delivery checkout, payment, orders, account,
prescriptions and medical card. It talks to the Go backend (`DrMusha/new-wecure-backend`) through
`/backend/*`. Read the backend's `docs/engineering-philosophy.md` for the principles behind both.

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 3. This Next.js version differs from older
ones: read `AGENTS.md` and `node_modules/next/dist/docs/` before changing framework code.

## Run it locally

```bash
npm ci
cp .env.example .env.local   # then set BACKEND_PROXY_TARGET=http://localhost:8080
npm run dev
```

Without `BACKEND_PROXY_TARGET`, the `/backend` rewrite points at the live server.

| Setting | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Keep it `/backend` so the browser calls the same origin |
| `BACKEND_PROXY_TARGET` | Where the `/backend` rewrite sends requests (build time) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL for links, sitemap and server-side calls |
| `NEXT_PUBLIC_CARD_PAYMENTS_ENABLED` | `true` shows card payment; leave `false` unless the backend has card on |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Map and place search in the bag. Restrict the key to WeCure domains |

Every `NEXT_PUBLIC_*` value is public and fixed at build time.

## Check before pushing

```bash
npm run verify   # type check, node --test tests/*.test.cjs, production build
```

## Where things are

| Path | What it does |
| --- | --- |
| `app/` | Routes. `bag/` holds the delivery step, `checkout/[orderId]` the payment step, `checkout/payment-return` the card return page |
| `components/bag-client.tsx`, `location-picker.tsx` | "Are you in Lusaka?", map pin and search, delivery quote |
| `components/payment-panel.tsx`, `card-payment-return.tsx` | Mobile money and card payment screens |
| `lib/backend.ts` | Typed API client; normalises PascalCase and camelCase responses |
| `lib/site.ts` | Contact details, branches, delivery prices shown in copy, feature flags |
| `lib/payment-ui.ts`, `lib/auth-errors.ts` | Plain-language error messages, phone network detection |
| `lib/session.ts`, `lib/cart.ts` | Tokens and bag in localStorage |
| `.agents/SKILL.md` | Mobile layout rules |

The server decides prices, delivery fees and payment results. The bag and payment screens only
show what the backend returns. Money is in kwacha and can include ngwee (`35.5`); never multiply or divide by 100, except to add amounts up (`lib/money.ts`).

## Deploy

See [DEPLOYMENT.md](DEPLOYMENT.md). The new storefront runs on `staging.wecurepharmacy.com`;
`www.wecurepharmacy.com` still serves the old site until the switch.
