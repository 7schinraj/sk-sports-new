-- The server (secret key = service_role) needs to check whether the owner exists and create
-- the owner's profile during the one-time in-app setup. Grant only that; nothing else.
-- (This project does not give new tables to service_role automatically.)
grant select, insert on public.profiles to service_role;
