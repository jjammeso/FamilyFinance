# Family Finance

Family Finance is a small web app for keeping track of family debts. It records balances, interest rates, payments, and additional borrowing, and can show historical total debt in a chart.

## Features

- View debts and the combined current balance.
- Hide paid-off debts by default, with an option to show completed records.
- Sort debts by balance, date borrowed, or interest rate.
- Add a debt with lender, debt type, annual interest rate, amount, and date borrowed.
- Record repayments and additional borrowing as distinct, labeled transaction types in each debt's history.
- Review payments across debts and view monthly total-debt snapshots.
- Protect debt management pages and actions with a shared-password login.
- Run as a progressive web app (PWA).

## Stack

- Next.js 15 App Router, React 19, and TypeScript
- MongoDB with Mongoose
- Tailwind CSS 4
- Lucide React icons
- Chart.js with `react-chartjs-2`
- Vercel Cron for scheduled debt updates and monthly snapshots

## Local development

### Requirements

- Node.js and npm
- A MongoDB database

### Configure environment

Create a `.env.local` file in the project root and set the following values. Keep secrets out of source control.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `PASSWORD` | Shared password used by the login action |
| `SESSION_SECRET` | Secret used to sign session cookies |
| `CRON_SECRET` | Bearer token expected by scheduled API routes |

Use a long, random value for `SESSION_SECRET`. The login form requires the password to contain at least eight characters, a letter, a number, and a special character.

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The PWA service worker is disabled in development.

## App routes

| Route | Purpose |
| --- | --- |
| `/` | Debt list and combined balance |
| `/login` | Shared-password login |
| `/add` | Add a debt (login required) |
| `/manage/[id]` | View a debt, record payments or borrowing, and delete it (login required) |
| `/payments` | Payment and borrowing history across debts |
| `/chart` | Chart of recorded monthly total-debt snapshots |
| `/api/debts` | JSON debt list used by the home page |
| `/api/update-debts` | Applies interest to debts whose next payment date is due; requires `Authorization: Bearer <CRON_SECRET>` |
| `/api/addmonthlyinterest` | Saves a snapshot of the current total debt; requires `Authorization: Bearer <CRON_SECRET>` |

The Vercel schedules are configured in `vercel.json`: `/api/update-debts` runs daily, and `/api/addmonthlyinterest` runs on the first day of each month. The latter route name is historical; its current behavior is to save a snapshot, not apply interest.

Debt interest is entered as an annual percentage rate. When a debt reaches its monthly interest date, the app applies one twelfth of that rate to the current balance (for example, 12% annually applies 1% for that month). Existing stored rates are not converted automatically; update each old monthly rate to its annual value from that debt's detail page.

## Project layout

```text
app/                 Pages, layouts, server actions, and API routes
components/          Interactive UI components
lib/                 MongoDB connection, session, and auth helpers
models/              Mongoose debt and monthly-total schemas
public/              Static assets, PWA manifest, and service worker
```

## Scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run start` — serve the production build
- `npm run lint` — run the configured lint script

