# Project Guide

Keep this file current as the app changes. Update the relevant sections when routes, data behavior, configuration, or development practices change.

## Project purpose

Family Finance is a Next.js app for tracking family debts, interest, payments, and monthly total-debt snapshots. The user-facing overview is branded “Aum Dechen Family.” See `README.md` for setup and route documentation.

## Architecture map

- `app/` contains App Router pages, API handlers, and server actions.
- `components/` contains reusable and interactive UI components.
- `components/Navbar.tsx` contains the responsive primary navigation and uses Lucide React icons. The root layout passes it the server-verified authentication state for conditional logout display.
- `lib/db.ts` manages the cached Mongoose connection.
- `lib/session.ts` and `lib/dal.ts` implement signed-cookie sessions and session verification.
- `models/Debt.ts` defines debts and embedded payment entries.
- `models/Counter.ts` defines dated monthly total-debt snapshots (the model name is historical).
- `vercel.json` defines the scheduled API calls.

## Data and behavior notes

- Debt records use a numeric application-level `id`, separate from MongoDB's `_id`.
- Payment history has a binary `type`: `repayment` when paying down debt and `borrowing` when drawing more. Borrowing entries continue to use a negative amount; older entries infer their type from that sign when the field is absent.
- A payment decreases `amount` and increases `paid`; additional borrowing increases `amount` and creates a negative payment-history entry.
- `interest` is an annual percentage rate. The scheduled `/api/update-debts` handler applies `annual rate / 12` to the current balance when a debt's `nextPaymentDate` is due. Existing stored values are not converted automatically; update each legacy monthly value to its annual value in debt details.
- The scheduled `/api/addmonthlyinterest` handler records the current sum of debt balances. It does not apply interest despite its route name.
- `/api/debts` returns the debt list. Debt mutation server actions check the session; review access controls when adding or changing data endpoints.

## Change guidance

- Keep credentials and connection strings in environment variables; do not add their values to source files or documentation.
- When changing environment variables, update the setup table in `README.md`.
- When changing routes, scheduled behavior, or user-visible features, update `README.md` and this guide as needed.
- Preserve the existing Next.js App Router, TypeScript, Mongoose, and React patterns unless a task calls for a migration.
- Treat debt balances, interest timing, and payment-history entries as financial data: keep their meaning consistent across the home page, detail page, payment list, and chart.
- The home dashboard uses responsive Tailwind layouts, semantic headings/lists, visible keyboard focus, and explicit loading, empty, and error states. Keep these accessibility and state patterns when extending the dashboard.
- On narrow screens, each overview row keeps lender and balance visible and collapses interest and date borrowed behind an accessible chevron button. A compact edit icon links to debt management beside the chevron. At desktop widths, current balance, interest, and date borrowed appear in one row without requiring expansion.
- The payments screen passes plain, serializable payment rows from its server page to a client view. Filters for lender, inclusive date range, and amount range apply client-side; date and amount headers sort both desktop and mobile results. Pagination follows filtering and sorting, defaults to the latest 25 entries, and caps page size at 100. Keep the source action and its returned data contract unchanged.
- The trends screen derives summary metrics and chart labels from monthly snapshots returned by `getMonthlytotal`. Keep chart rendering responsive and retain a useful empty state when there are no snapshots.
- Debt detail presents the balance and loan terms first, then responsive repayment/borrowing forms and a newest-first transaction history. After a successful form action, refresh the detail route so its server-rendered balance and history update.
- Debt detail lets users edit a debt's annual interest rate. Existing monthly rate values are left unchanged and require manual annual-rate entry; do not add automatic conversion.
- The overview hides paid-off debts by default. Its “Show paid off debts” checkbox only changes which rows are displayed; the total balance still sums all debt records.
- Keep the primary navigation usable on narrow screens with its expandable menu, and preserve visible keyboard focus and current-page indication when changing it.

## Environment variables

- `MONGODB_URI` — MongoDB connection string
- `PASSWORD` — shared login password
- `SESSION_SECRET` — signing key for session cookies
- `CRON_SECRET` — authorization token for scheduled API handlers

