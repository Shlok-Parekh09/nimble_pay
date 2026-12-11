# Nimble Wallet

Nimble Wallet is a responsive digital wallet prototype. The local demo opens directly into an INR wallet with sample funds, contacts, and transaction history. You can try the payment flows from a phone-sized screen or a laptop.

## Run locally

Use **Node.js 20.19+ in the 20.x line, or Node.js 22.12+**, along with npm. From this project directory, run:

```sh
npx --yes pnpm@10.34.10 install --frozen-lockfile
npm run dev -- --host 127.0.0.1 --port 3000 --strictPort
```

Open [Nimble Wallet on localhost](http://127.0.0.1:3000/). The default demo requires no environment variables or sign-in. Use **1234** when a demo payment asks for a wallet PIN.

## Explore the demo

| Workspace | Route | What you can do |
| --- | --- | --- |
| Home | `/user/overview` | Reveal your balance, see recent transactions, and open payment shortcuts. |
| Transfer | `/user/send-money` | Select a sample contact or enter a wallet ID, enter an amount, confirm with a PIN, and add an optional note on the receipt. |
| Request | `/user/request` | Select a contact and amount, send a payment request, and add an optional note after sending. |
| Scan & Pay | `/user/scan` | Use the camera, upload a Nimble QR image, or enter a wallet ID manually. Camera access depends on browser permission. |
| Top Up | `/user/cash-in` | Try a card-funded wallet top-up or a phone recharge. |
| All Services | `/user/services` | Try utility payments, merchant payments, travel, movie tickets, and FASTag recharge or purchase. |
| History & Plans | `/user/transaction-history` | View receipts, filter or download activity, and switch to Scheduled or Requested. |
| Analytics | `/user/insights` | Compare income and expenses by date range using bar and donut charts. |

For a quick test, open **Transfer**, choose a contact, send **₹100**, and open the receipt. Return to **History** to find that payment. To try manual Scan & Pay, use the sample recipient number `01700000004`. Scheduled transfers can be created from the **Scheduled** tab and paid manually once due.

## Project files

Open the folder containing this README as the project root. The application source is in [`src/`](src/).

| Path | Purpose |
| --- | --- |
| [`src/main.tsx`](src/main.tsx) and [`src/routes/index.tsx`](src/routes/index.tsx) | React entry point and route definitions. |
| [`src/pages/User/`](src/pages/User/) | Home, requests, Scan & Pay, analytics, and profile screens. |
| [`src/pages/Transactions/`](src/pages/Transactions/) | Transfer, top-up, service payments, and transaction history. |
| [`src/components/`](src/components/) | Shared layouts, payment controls, and receipts. |
| [`src/constants/demoContacts.ts`](src/constants/demoContacts.ts) and [`src/constants/paymentServices.ts`](src/constants/paymentServices.ts) | Sample contacts, service catalog, and payment examples. |
| [`src/redux/demoQuery.ts`](src/redux/demoQuery.ts) | Browser-local demo transactions, balances, authentication state, and sample data. |
| [`public/contact-portraits/`](public/contact-portraits/) and [`public/service-art/`](public/service-art/) | Contact portraits and service illustrations. |
| [`vite.config.ts`](vite.config.ts) | Development server and build configuration. |

The frontend uses React, TypeScript, Vite, Tailwind CSS, React Router, and Redux Toolkit Query. QR decoding runs in the browser with jsQR.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check the source and create a production bundle in `dist/`. |
| `npm run preview -- --host 127.0.0.1` | Preview that bundle locally after building. |
| `npm run lint` | Run ESLint across the project. |

## Demo data and backend mode

Sample balances, payments, requests, and preferences persist in browser storage. The demo session is scoped to the browser tab. Use the same localhost URL to revisit saved activity. A fresh browser profile starts with the seeded examples.

The default app uses sample money and simulates purchases and recharges. If you have a compatible backend, set `VITE_BASE_API_URL` using [`.env.example`](.env.example) as a reference. With that setting, the root route opens the sign-in page and the frontend uses the configured API. Some sample-only flows are available exclusively in browser demo mode.
