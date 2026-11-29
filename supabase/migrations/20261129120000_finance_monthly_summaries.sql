-- Finance: one row per month with income and spending totals, synced daily from
-- Monarch Money by scripts/finance-sync.mjs (secret key, bypasses RLS).
-- The app only reads; signed-in users see their own rows and cannot write.

create table public.finance_monthly_summaries (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  -- First day of the month.
  month date not null check (month = date_trunc('month', month)::date),
  income numeric(14, 2) not null check (income >= 0),
  -- Spending as a positive amount.
  expenses numeric(14, 2) not null check (expenses >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  synced_at timestamptz not null default now(),
  primary key (user_id, month)
);

alter table public.finance_monthly_summaries enable row level security;

create policy "Owner can read their monthly summaries"
  on public.finance_monthly_summaries for select
  to authenticated
  using ((select auth.uid()) = user_id);
