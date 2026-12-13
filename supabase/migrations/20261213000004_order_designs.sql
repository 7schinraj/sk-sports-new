-- Optional T-shirt design photos (front and back), uploaded by the customer to Cloudinary.
-- We store only the Cloudinary public_id; the server checks the file exists before saving.

alter table public.orders
  add column design_front text,
  add column design_back  text;

alter table public.orders
  add constraint orders_design_front_format check (
    design_front is null or design_front ~ '^sk-sports/designs/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  add constraint orders_design_back_format check (
    design_back is null or design_back ~ '^sk-sports/designs/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');

comment on column public.orders.design_front is 'Cloudinary public_id of the front design photo (optional).';
comment on column public.orders.design_back  is 'Cloudinary public_id of the back design photo (optional).';

-- The owner may remove or replace a design later.
grant update (design_front, design_back) on public.orders to authenticated;

-- submit_order: same as before, plus the two design ids.
create or replace function public.submit_order(payload jsonb, ip_hash text default null)
returns table (order_id uuid, order_number text, created boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key       uuid;
  v_members   jsonb;
  v_count     integer;
  v_recent    integer;
  v_seq       bigint;
  v_number    text;
  v_order_id  uuid;
begin
  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'invalid_payload: body must be an object' using errcode = 'invalid_parameter_value';
  end if;

  begin
    v_key := (payload->>'idempotency_key')::uuid;
  exception when others then
    raise exception 'invalid_payload: idempotency_key must be a UUID' using errcode = 'invalid_parameter_value';
  end;
  if v_key is null then
    raise exception 'invalid_payload: idempotency_key is required' using errcode = 'invalid_parameter_value';
  end if;

  -- Replay: return the order already saved with this key.
  select o.id, o.order_number into v_order_id, v_number
  from public.orders o where o.idempotency_key = v_key;
  if found then
    return query select v_order_id, v_number, false;
    return;
  end if;

  v_members := payload->'members';
  if v_members is null or jsonb_typeof(v_members) <> 'array' then
    raise exception 'invalid_payload: members must be an array' using errcode = 'invalid_parameter_value';
  end if;
  v_count := jsonb_array_length(v_members);
  if v_count < 1 or v_count > 100 then
    raise exception 'invalid_payload: an order needs 1 to 100 members' using errcode = 'invalid_parameter_value';
  end if;

  if ip_hash is not null then
    select count(*) into v_recent
    from public.orders o
    where o.submitter_ip_hash = ip_hash
      and o.created_at > now() - interval '10 minutes';
    if v_recent >= 5 then
      raise exception 'rate_limited: too many orders, try again in a few minutes' using errcode = 'P0001';
    end if;
  end if;

  v_seq := nextval('public.order_number_seq');
  v_number := 'SK-' || to_char(now() at time zone 'Asia/Kolkata', 'YYMM') || '-'
              || lpad(v_seq::text, greatest(4, char_length(v_seq::text)), '0');

  -- Table CHECK constraints do the field validation; any failure aborts everything.
  insert into public.orders as o (order_number, team_name, contact_name, mobile, description, design_front, design_back, idempotency_key, submitter_ip_hash)
  values (
    v_number,
    btrim(payload->>'team_name'),
    btrim(payload->>'contact_name'),
    payload->>'mobile',
    nullif(btrim(coalesce(payload->>'description', '')), ''),
    nullif(payload->>'design_front', ''),
    nullif(payload->>'design_back', ''),
    v_key,
    ip_hash
  )
  on conflict (idempotency_key) do nothing
  returning o.id into v_order_id;

  -- Lost a race with an identical concurrent submission: return the winner.
  if v_order_id is null then
    select o.id, o.order_number into v_order_id, v_number
    from public.orders o where o.idempotency_key = v_key;
    return query select v_order_id, v_number, false;
    return;
  end if;

  insert into public.order_players (order_id, name, jersey_number, size, sleeve, description, position)
  select
    v_order_id,
    btrim(m.value->>'name'),
    btrim(m.value->>'jersey_number'),
    (m.value->>'size')::public.jersey_size,
    (m.value->>'sleeve')::public.sleeve_type,
    nullif(btrim(coalesce(m.value->>'description', '')), ''),
    (m.ordinality - 1)::smallint
  from jsonb_array_elements(v_members) with ordinality as m(value, ordinality);

  return query select v_order_id, v_number, true;
end;
$$;

revoke execute on function public.submit_order(jsonb, text) from public, anon, authenticated;
grant  execute on function public.submit_order(jsonb, text) to service_role;
