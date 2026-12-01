-- Finance portfolio: what everything is worth, written down by hand once a month with
-- scripts/portfolio-set.mjs (secret key, bypasses RLS). One row per snapshot; the app
-- shows the newest. Signed-in users see their own rows and cannot write.

create table public.finance_portfolio (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  -- The day the amounts were written down.
  as_of date not null,
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  -- [{ "name": "Real estate", "amount": 300000, "color": "amber" }, ...], largest first.
  holdings jsonb not null check (jsonb_typeof(holdings) = 'array'),
  -- Change of the total since last month, as written down (negative = down). Optional.
  change_amount numeric(14, 2),
  change_percent numeric(6, 2),
  updated_at timestamptz not null default now(),
  primary key (user_id, as_of)
);

alter table public.finance_portfolio enable row level security;

create policy "Owner can read their portfolio"
  on public.finance_portfolio for select
  to authenticated
  using ((select auth.uid()) = user_id);
