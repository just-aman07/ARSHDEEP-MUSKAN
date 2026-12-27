create extension if not exists pgcrypto;

create table if not exists public.wedding_organizers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  phone text check (phone is null or char_length(phone) <= 40),
  attendance text not null check (attendance in ('yes', 'no', 'maybe')),
  attendee_count integer not null default 0,
  companions jsonb not null default '[]'::jsonb
    check (jsonb_typeof(companions) = 'array' and jsonb_array_length(companions) <= 11),
  dietary text check (dietary is null or char_length(dietary) <= 300),
  requests text check (requests is null or char_length(requests) <= 1000),
  message text check (message is null or char_length(message) <= 2000),
  audio_path text,
  created_at timestamptz not null default now(),
  constraint valid_attendee_count check (
    (attendance = 'yes' and attendee_count between 1 and 12 and jsonb_array_length(companions) = attendee_count - 1)
    or (attendance <> 'yes' and attendee_count = 0 and jsonb_array_length(companions) = 0)
  ),
  constraint valid_audio_path check (
    audio_path is null or audio_path ~ '^[0-9a-f-]+\.(webm|ogg|mp4|wav)$'
  )
);

create index if not exists rsvps_created_at_idx on public.rsvps (created_at desc);
create index if not exists rsvps_attendance_idx on public.rsvps (attendance);

alter table public.wedding_organizers enable row level security;
alter table public.rsvps enable row level security;

create or replace function public.is_wedding_organizer()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.wedding_organizers
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_wedding_organizer() from public;
grant execute on function public.is_wedding_organizer() to authenticated;

drop policy if exists "Organizers may view RSVPs" on public.rsvps;
create policy "Organizers may view RSVPs"
  on public.rsvps for select to authenticated
  using (public.is_wedding_organizer());

drop policy if exists "Organizers may update RSVPs" on public.rsvps;
create policy "Organizers may update RSVPs"
  on public.rsvps for update to authenticated
  using (public.is_wedding_organizer())
  with check (public.is_wedding_organizer());

drop policy if exists "Organizers may delete RSVPs" on public.rsvps;
create policy "Organizers may delete RSVPs"
  on public.rsvps for delete to authenticated
  using (public.is_wedding_organizer());

revoke all on public.rsvps from anon, authenticated;
grant select, update, delete on public.rsvps to authenticated;
grant all on public.rsvps to service_role;

revoke all on public.wedding_organizers from anon, authenticated;
grant all on public.wedding_organizers to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'voice-messages',
  'voice-messages',
  false,
  3145728,
  array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/wav', 'audio/x-wav']
)
on conflict (id) do update
set public = false,
    file_size_limit = 3145728,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Organizers may listen to voice messages" on storage.objects;
create policy "Organizers may listen to voice messages"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'voice-messages'
    and public.is_wedding_organizer()
  );

-- Create the organizer's Auth user in Supabase first, then run:
-- insert into public.wedding_organizers (user_id)
-- select id from auth.users where email = 'organizer@example.com';
