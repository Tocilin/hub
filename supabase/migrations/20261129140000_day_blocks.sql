-- Day: a typical day as a list of blocks, each starting at a time of day. A block lasts
-- until the next one starts; the last one runs past midnight to the first.

create table public.day_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  starts_at time not null,
  title text not null check (char_length(title) between 1 and 60),
  created_at timestamptz not null default now()
);

create index day_blocks_user_id_starts_at_idx on public.day_blocks (user_id, starts_at);

alter table public.day_blocks enable row level security;

create policy "Owner can read their day blocks"
  on public.day_blocks for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Owner can create their day blocks"
  on public.day_blocks for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Owner can update their day blocks"
  on public.day_blocks for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Owner can delete their day blocks"
  on public.day_blocks for delete
  to authenticated
  using ((select auth.uid()) = user_id);
