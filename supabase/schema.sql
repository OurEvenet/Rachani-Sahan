-- ============================================================================
--  Rachani & Sahan · online RSVP table
--  Run once in Supabase: SQL Editor > New query > paste all of this > Run.
--  Before running, change the admin passcode on the LAST line.
-- ============================================================================

create extension if not exists pgcrypto with schema extensions;

-- One row per reply. Guests never read this table directly.
create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 120),
  attending   boolean not null,
  guests      int not null default 1 check (guests between 0 and 20),
  side        text check (char_length(side) <= 60),
  phone       text check (char_length(phone) <= 30),
  note        text check (char_length(note) <= 1000),
  edit_token  uuid not null default gen_random_uuid()
);

-- The admin passcode, stored only as a bcrypt hash.
create table if not exists public.admin_secret (
  id   int primary key default 1 check (id = 1),
  hash text not null
);

-- Row level security on, with no policies: the public key cannot read or write
-- either table. Everything goes through the three functions below.
alter table public.rsvps        enable row level security;
alter table public.admin_secret enable row level security;
revoke all on public.rsvps, public.admin_secret from anon, authenticated;

-- Guests: send a reply, or change the one they sent earlier from the same phone.
create or replace function public.submit_rsvp(
  p_name text, p_attending boolean, p_guests int, p_side text,
  p_phone text default null, p_note text default null,
  p_id uuid default null, p_token uuid default null
) returns json
language plpgsql security definer set search_path = public as $$
declare r public.rsvps;
begin
  if coalesce(trim(p_name), '') = '' then raise exception 'name required'; end if;
  if p_id is not null then
    update public.rsvps set
      name = trim(p_name), attending = p_attending,
      guests = case when p_attending then greatest(1, least(p_guests, 20)) else 0 end,
      side = p_side, phone = nullif(trim(p_phone), ''), note = nullif(trim(p_note), ''),
      updated_at = now()
    where id = p_id and edit_token = p_token
    returning * into r;
  end if;
  if r.id is null then
    insert into public.rsvps (name, attending, guests, side, phone, note)
    values (trim(p_name), p_attending,
            case when p_attending then greatest(1, least(p_guests, 20)) else 0 end,
            p_side, nullif(trim(p_phone), ''), nullif(trim(p_note), ''))
    returning * into r;
  end if;
  return json_build_object('id', r.id, 'token', r.edit_token);
end $$;

-- Admin: check the passcode.
create or replace function public.admin_ok(p_pass text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if exists (select 1 from public.admin_secret where hash = crypt(coalesce(p_pass, ''), hash)) then
    return true;
  end if;
  perform pg_sleep(1);   -- slows down guessing
  return false;
end $$;

-- Admin: read every reply.
create or replace function public.admin_rsvps(p_pass text)
returns table (id uuid, created_at timestamptz, updated_at timestamptz, name text,
               attending boolean, guests int, side text, phone text, note text)
language plpgsql security definer set search_path = public as $$
begin
  if not public.admin_ok(p_pass) then raise exception 'unauthorized' using errcode = '28000'; end if;
  return query select r.id, r.created_at, r.updated_at, r.name, r.attending, r.guests, r.side, r.phone, r.note
               from public.rsvps r order by r.created_at desc;
end $$;

-- Admin: delete a reply (for duplicates or tests).
create or replace function public.admin_delete_rsvp(p_pass text, p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.admin_ok(p_pass) then raise exception 'unauthorized' using errcode = '28000'; end if;
  delete from public.rsvps where id = p_id;
end $$;

revoke all on function public.admin_ok(text) from public, anon, authenticated;
grant execute on function public.submit_rsvp(text, boolean, int, text, text, text, uuid, uuid) to anon, authenticated;
grant execute on function public.admin_rsvps(text)            to anon, authenticated;
grant execute on function public.admin_delete_rsvp(text, uuid) to anon, authenticated;

-- >>> Set (or later change) the admin passcode here. Use something long. <<<
insert into public.admin_secret (id, hash) values (1, extensions.crypt('CHANGE-THIS-PASSCODE', extensions.gen_salt('bf')))
on conflict (id) do update set hash = excluded.hash;
