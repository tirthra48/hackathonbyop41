-- Group hotel match: the first hotel liked by two different members becomes the group's hotel and is locked.
alter table public.trips add column hotel_matched_at timestamptz; -- set once; cleared only when the destination changes

-- Records one hotel vote and, in the same transaction, locks the first match.
-- `for update` on the trip row serialises concurrent votes for that trip, so two members liking
-- at the same moment still see each other's vote and exactly one match is stored. After a match,
-- further votes are ignored and the locked hotel is returned.
create function public.cast_hotel_vote(p_trip uuid, p_user uuid, p_option text, p_liked boolean)
returns text
language plpgsql security invoker set search_path = ''
as $$
declare t public.trips;
begin
  select * into t from public.trips where id = p_trip for update;
  if t.hotel_matched_at is not null then return t.hotel; end if;
  insert into public.votes (trip_id, user_id, kind, option_id, liked) values (p_trip, p_user, 'hotel', p_option, p_liked)
    on conflict (trip_id, user_id, kind, option_id) do update set liked = excluded.liked;
  if t.mode = 'group' and p_liked and (select count(*) from public.votes v
      where v.trip_id = p_trip and v.kind = 'hotel' and v.option_id = p_option and v.liked) >= 2 then
    update public.trips set hotel = p_option, hotel_matched_at = now(), updated_at = now() where id = p_trip;
    return p_option;
  end if;
  return null;
end;
$$;
revoke all on function public.cast_hotel_vote(uuid, uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.cast_hotel_vote(uuid, uuid, text, boolean) to service_role;
