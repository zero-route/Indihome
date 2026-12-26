-- Dims Internet public registration schema
create extension if not exists pgcrypto;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone_primary text not null,
  phone_secondary text,
  created_at timestamptz not null default now()
);

create table if not exists public.packages (
  id text primary key,
  speed_mbps integer not null,
  monthly_price integer not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid not null references public.customers(id) on delete cascade,
  package_id text not null,
  package_name text not null,
  package_speed integer not null,
  package_price integer not null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  location_source text not null check (location_source in ('gps','ip','manual')),
  photo_path text not null,
  status text not null default 'submitted' check (status in ('submitted','reviewing','approved','rejected','installation_scheduled','completed')),
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;
alter table public.packages enable row level security;
alter table public.registrations enable row level security;

-- Public clients must not be able to read customer/registration records.
-- Public inserts are performed through the Next.js server action using the anon session.
-- For production, replace these broad insert policies with a hardened database function
-- or server-only trusted write path after adding abuse protection/rate limiting.
create policy "public can submit customer data"
on public.customers for insert to anon with check (true);

create policy "public can submit registration data"
on public.registrations for insert to anon with check (true);

create policy "public can read active packages"
on public.packages for select to anon using (is_active = true);

insert into public.packages (id, speed_mbps, monthly_price) values
  ('20-mbps', 20, 216000),
  ('50-mbps', 50, 271000),
  ('75-mbps', 75, 305000),
  ('150-mbps', 150, 422000),
  ('200-mbps', 200, 577000)
on conflict (id) do update set
  speed_mbps = excluded.speed_mbps,
  monthly_price = excluded.monthly_price;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('registration-photos', 'registration-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Upload policy for public registration submissions. The bucket is private.
create policy "anon can upload registration photos"
on storage.objects for insert to anon
with check (bucket_id = 'registration-photos');
