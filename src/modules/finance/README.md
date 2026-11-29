# Finance

Monthly income and spending, synced from **Monarch Money**.

## How data gets here

HUB has no Monarch credentials. Claude reads totals through its Monarch connector (MCP) and writes them into the `finance_monthly_summaries` table with [`scripts/finance-sync.mjs`](../../../scripts/finance-sync.mjs). A scheduled Claude task does this daily at midnight; it can also be run on request ("sync Finance").

```bash
pnpm finance:sync --month 2026-11 --income 12829.03 --expenses 22095.70
```

- Amounts come from Monarch's cash flow for the month: `total_income`, and `total_expense` as a positive number. Transfers are already excluded by Monarch.
- Writing the same month again updates it.
- The app only reads; signed-in users can't write to the table (RLS select-only policy).

## One-time setup: `.env.sync.local`

In the repository root (gitignored, never deployed):

```bash
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...   # Supabase → Project Settings → API Keys → Secret keys
HUB_APPROVED_EMAIL=you@example.com
```

The secret key bypasses RLS: keep it only in this file. If it leaks, revoke it in the Supabase dashboard and create a new one.

## Structure

- `data/monthly-summary.ts`: reads the latest month (server only, behind `requireUser()`).
- `components/`: `SummaryCards` (Earned / Spent) and `LocalDateTime`.
- `lib/format.ts`: money and month formatting.
- Route: `src/app/(platform)/apps/finance/`.
