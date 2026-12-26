drop policy if exists "public can submit customer data" on public.customers;
drop policy if exists "public can submit registration data" on public.registrations;
drop policy if exists "anon can upload registration photos" on storage.objects;

alter table public.registrations add column if not exists consent_at timestamptz;

create index if not exists customers_email_created_at_idx on public.customers (email, created_at desc);

update storage.buckets
set file_size_limit = 3670016,
    allowed_mime_types = array['image/jpeg','image/png','image/webp']
where id = 'registration-photos';
