-- Newer Supabase projects don't auto-grant table access to API roles, so grant the Node API's
-- service role exactly what it uses. Budgets stay off-limits to it (see 20261129000000_init.sql).
grant select, insert, update, delete on public.trips, public.trip_members, public.votes to service_role;
