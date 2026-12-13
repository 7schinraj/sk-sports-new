-- Only one owner account can ever exist. Also makes the in-app "Create owner account"
-- screen race-safe: two simultaneous setups cannot both succeed.
create unique index profiles_single_owner_idx on public.profiles ((role)) where role = 'owner';
