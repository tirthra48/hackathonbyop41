-- Wandrly v1: trips, members, votes and private budgets.
-- Trips, members and votes are only reached through the Node API (service role).
-- Budgets are reached only with the member's own JWT, so RLS decides who sees what.

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users (id) on delete cascade,
  mode text not null check (mode in ('solo', 'group')),
  name text not null default '' check (char_length(name) <= 60),
  invite_code text not null unique check (char_length(invite_code) between 8 and 32),
  step text not null default 'destination' check (step in ('invite', 'destination', 'hotel', 'budget', 'itinerary', 'share', 'recap')),
  answers jsonb,                       -- discovery answers (departure, scope, style, month, days, budget range)
  prefs text[] not null default '{}',  -- interests used by the itinerary
  dest text not null default '' check (char_length(dest) <= 40),
  hotel text not null default '' check (char_length(hotel) <= 8),
  days integer not null default 4 check (days between 2 and 14),
  start_date date,
  itinerary jsonb,                     -- saved plan; holds the group average only, never individual budgets
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.trip_members (
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  joined_at timestamptz not null default now(),
  primary key (trip_id, user_id) -- one membership per person per trip
);
create index trip_members_user_idx on public.trip_members (user_id);

create table public.votes (
  trip_id uuid not null,
  user_id uuid not null,
  kind text not null check (kind in ('destination', 'hotel')),
  option_id text not null check (char_length(option_id) between 1 and 40),
  liked boolean not null,
  created_at timestamptz not null default now(),
  primary key (trip_id, user_id, kind, option_id), -- one vote per member per option
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);

create table public.budgets (
  trip_id uuid not null,
  user_id uuid not null,
  amount integer not null check (amount between 1000 and 10000000), -- INR per person
  updated_at timestamptz not null default now(),
  primary key (trip_id, user_id),
  foreign key (trip_id, user_id) references public.trip_members (trip_id, user_id) on delete cascade
);

alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.votes enable row level security;
alter table public.budgets enable row level security;
-- No policies on trips / trip_members / votes: browsers cannot touch them directly.
revoke all on public.trips, public.trip_members, public.votes from anon, authenticated;

-- Budgets: a member reads and writes only their own row. Not even the service role can read amounts.
revoke all on public.budgets from anon, authenticated, service_role;
grant select, insert, update on public.budgets to authenticated;

create policy "members read own budget" on public.budgets
  for select to authenticated using (user_id = (select auth.uid()));
create policy "members add own budget" on public.budgets
  for insert to authenticated with check (user_id = (select auth.uid())); -- the foreign key already requires membership
create policy "members change own budget" on public.budgets
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Group average for members of a trip. Hidden until 3 members have submitted, so no one can
-- work out a single person's amount. A solo trip shows its one budget to its only member.
create function public.trip_budget_summary(p_trip uuid)
returns table (submitted integer, average integer)
language sql stable security definer set search_path = ''
as $$
  select count(b.amount)::integer,
         case when count(b.amount) >= 3 or (t.mode = 'solo' and count(b.amount) = 1)
              then round(avg(b.amount))::integer end
  from public.trips t
  left join public.budgets b on b.trip_id = t.id
  where t.id = p_trip
    and exists (select 1 from public.trip_members m where m.trip_id = p_trip and m.user_id = (select auth.uid()))
  group by t.mode;
$$;
revoke all on function public.trip_budget_summary(uuid) from public, anon;
grant execute on function public.trip_budget_summary(uuid) to authenticated;
