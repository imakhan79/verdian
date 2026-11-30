-- One-click demo login: a confirmed, shared demo user whose credentials can't be changed.
-- Replace :DEMO_PASSWORD with the value of DEMO_PASSWORD from your environment before running.
-- Never commit the real password.

with new_user as (
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
    'demo@veridian.example', extensions.crypt(':DEMO_PASSWORD', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"],"demo":true}', '{"full_name":"Demo User"}', now(), now(),
    '', '', '', ''
  )
  returning id, email
)
insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true), 'email', now(), now(), now()
from new_user;

-- Anyone signed in as the demo user could otherwise change its password or email
-- and lock every other visitor out.
create or replace function public.lock_demo_user_credentials()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((old.raw_app_meta_data ->> 'demo')::boolean, false) then
    new.encrypted_password := old.encrypted_password;
    new.email := old.email;
    new.email_change := '';
    new.email_change_token_new := '';
    new.email_change_token_current := '';
    new.raw_app_meta_data := new.raw_app_meta_data || jsonb_build_object('demo', true);
  end if;
  return new;
end;
$$;

revoke all on function public.lock_demo_user_credentials() from public, anon, authenticated;

drop trigger if exists lock_demo_user_credentials on auth.users;
create trigger lock_demo_user_credentials
  before update on auth.users
  for each row
  execute function public.lock_demo_user_credentials();
