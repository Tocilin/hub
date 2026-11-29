-- House: one savings goal per user. The amount saved is entered by hand from the
-- savings account; the monthly contribution drives the "goal reached by" projection.

create table public.house_savings (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  goal numeric(14, 2) not null default 200000 check (goal > 0),
  saved numeric(14, 2) not null default 0 check (saved >= 0),
  monthly numeric(14, 2) not null default 10000 check (monthly >= 0),
  updated_at timestamptz not null default now()
);

alter table public.house_savings enable row level security;

create policy "Owner can read their house savings"
  on public.house_savings for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Owner can create their house savings"
  on public.house_savings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Owner can update their house savings"
  on public.house_savings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
