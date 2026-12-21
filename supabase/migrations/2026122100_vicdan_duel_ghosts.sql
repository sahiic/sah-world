-- Optional Phase 4 table for storing anonymized completed 1v1 duel runs
-- so Quick Match fallback opponents can draw from real community runs.
create table if not exists public.vicdan_duel_ghosts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null check (char_length(display_name) between 1 and 40),
  rank_label text not null default 'Tohum',
  accuracy numeric(3,2) not null check (accuracy >= 0 and accuracy <= 1),
  avg_response_ms integer not null check (avg_response_ms between 1000 and 12000),
  total_score integer not null check (total_score >= 0 and total_score <= 1200),
  created_at timestamptz not null default now()
);

create index if not exists idx_vicdan_duel_ghosts_recent
  on public.vicdan_duel_ghosts (created_at desc);

alter table public.vicdan_duel_ghosts enable row level security;

drop policy if exists "Anyone can read recent duel ghosts" on public.vicdan_duel_ghosts;
create policy "Anyone can read recent duel ghosts"
  on public.vicdan_duel_ghosts
  for select
  using (true);

drop policy if exists "Authenticated users can record own duel ghost" on public.vicdan_duel_ghosts;
create policy "Authenticated users can record own duel ghost"
  on public.vicdan_duel_ghosts
  for insert
  to authenticated
  with check (auth.uid() = user_id);
