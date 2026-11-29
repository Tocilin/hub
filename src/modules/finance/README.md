# Finance

Monthly income and spending, synced from **Monarch Money**.

## How data gets here

HUB has no Monarch credentials. Claude reads totals through its Monarch connector (MCP) and writes them into the `finance_monthly_summaries` table with [`scripts/finance-sync.mjs`](../../../scripts/finance-sync.mjs). A **cloud routine** (Claude Code on the web, [claude.ai/code/routines](https://claude.ai/code/routines)) does this every night at 00:05 Chicago time, so no computer needs to be on. It can also be run on request ("sync Finance").

```bash
pnpm finance:sync --month 2026-11 --income 12829.03 --expenses 22095.70
```

- Amounts come from Monarch's cash flow for the month: `total_income`, and `total_expense` as a positive number. Transfers are already excluded by Monarch.
- Writing the same month again updates it.
- The app only reads; signed-in users can't write to the table (RLS select-only policy).

## Settings

The script reads `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `HUB_APPROVED_EMAIL` from environment variables first, then from `.env.sync.local`.

- **Cloud routine:** `SUPABASE_SECRET_KEY` is an environment variable of the routine's cloud environment (claude.ai/code → environment settings); the routine's prompt passes the other two on the command line. The environment's network access must allow `*.supabase.co`.
- **Local runs:** `.env.sync.local` in the repository root (gitignored, never deployed):

```bash
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...   # Supabase → Project Settings → API Keys → Secret keys
HUB_APPROVED_EMAIL=you@example.com
```

The secret key bypasses RLS: keep it only in these two places, never in git or Vercel. If it leaks, revoke it in the Supabase dashboard and create a new one.

## Structure

- `data/monthly-summary.ts`: reads the latest month (server only, behind `requireUser()`).
- `components/`: `SummaryCards` (Earned / Spent) and `LocalDateTime`.
- `lib/format.ts`: money and month formatting.
- Route: `src/app/(platform)/apps/finance/`.
