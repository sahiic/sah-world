-- ============================================================================
-- FAZ D: Vicdan Yolu — Polimorfik Soru Bankası v2, SRS Ustalık & Hafıza Atlası
-- ============================================================================

-- 1. Polimorfik Soru Bankası (Admin/CMS genişlemesi için)
create table if not exists public.awareness_questions_v2 (
  id text primary key,
  geography text not null check (geography in ('filistin', 'dogu_turkistan', 'bosna', 'arakan', 'sudan')),
  territory_id text not null,
  kind text not null check (kind in ('mcq', 'estimate', 'chronology', 'fact_check', 'source_quote')),
  difficulty smallint not null default 2 check (difficulty between 1 and 3),
  prompt text not null,
  payload jsonb not null,
  explanation text not null,
  source_name text not null,
  source_url text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_awareness_questions_v2_geo_territory
  on public.awareness_questions_v2 (geography, territory_id)
  where is_active = true;

alter table public.awareness_questions_v2 enable row level security;

drop policy if exists "awareness_questions_v2_public_read" on public.awareness_questions_v2;
create policy "awareness_questions_v2_public_read"
  on public.awareness_questions_v2
  for select
  using (is_active = true);

-- 2. Kullanıcı Soru Ustalığı (SM-2 / Leitner Kutusu & Tekrarsız Dağıtım)
create table if not exists public.user_question_mastery (
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id text not null,
  box smallint not null default 0 check (box between 0 and 3),
  seen_count integer not null default 0,
  correct_count integer not null default 0,
  last_seen_at timestamptz not null default now(),
  next_review_at timestamptz,
  primary key (user_id, question_id)
);

create index if not exists idx_user_question_mastery_review
  on public.user_question_mastery (user_id, next_review_at);

alter table public.user_question_mastery enable row level security;

drop policy if exists "user_question_mastery_own_all" on public.user_question_mastery;
create policy "user_question_mastery_own_all"
  on public.user_question_mastery
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Kullanıcı Şehir İhya İlerlemesi (25 Şehirlik Hafıza Atlası)
create table if not exists public.user_territory_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  territory_id text not null,
  stars smallint not null default 1 check (stars between 0 and 3),
  illuminated_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, territory_id)
);

create index if not exists idx_user_territory_progress_user
  on public.user_territory_progress (user_id);

alter table public.user_territory_progress enable row level security;

drop policy if exists "user_territory_progress_own_all" on public.user_territory_progress;
create policy "user_territory_progress_own_all"
  on public.user_territory_progress
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Çember Ortak Hafıza Atlası RPC (Yalnızca grup üyelerine açık özet)
create or replace function public.get_group_atlas_progress(target_group_id uuid)
returns table (
  illuminated_territories integer,
  total_stars integer,
  contributing_members integer
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return query select 0, 0, 0;
    return;
  end if;

  if not exists (
    select 1
    from public.group_members gm
    where gm.group_id = target_group_id
      and gm.user_id = auth.uid()
  ) then
    return query select 0, 0, 0;
    return;
  end if;

  return query
  select
    count(distinct utp.territory_id)::integer as illuminated_territories,
    coalesce(sum(utp.stars), 0)::integer as total_stars,
    count(distinct utp.user_id)::integer as contributing_members
  from public.group_members gm
  join public.user_territory_progress utp
    on utp.user_id = gm.user_id
   and utp.stars >= 1
  where gm.group_id = target_group_id;
end;
$$;

grant execute on function public.get_group_atlas_progress(uuid) to authenticated;
