begin;
create table public.store_admins (
 user_id uuid primary key references auth.users on delete cascade
);
alter table public.store_admins enable row level security;
revoke all on public.store_admins from anon,authenticated;
grant select on public.store_admins to authenticated;
create policy self on public.store_admins for select to authenticated using (user_id=(select auth.uid()));

create table public.categories (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 80 and lower(trim(name)) <> 'todos'),
 created_at timestamptz not null default now()
);
create unique index category_name on public.categories(lower(trim(name)));
create table public.products (
 id uuid primary key default gen_random_uuid(),
 category_id uuid not null references public.categories on delete restrict,
 name text not null check(length(trim(name)) between 1 and 120),
 description text not null check(length(trim(description)) between 1 and 1200),
 price integer not null check(price>0),
 image_path text not null check(image_path ~ '^(/fotos/[a-z0-9-]+|[a-f0-9-]{36})\.webp$'),
 is_published boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index products_category on public.products(category_id);
alter table public.products enable row level security;
alter table public.categories enable row level security;
revoke all on public.products,public.categories from anon,authenticated;
grant select on public.products,public.categories to anon,authenticated;
grant insert,update,delete on public.products,public.categories to authenticated;
create policy published on public.products for select to anon,authenticated using(is_published);
create policy visible on public.categories for select to anon,authenticated using(exists(select 1 from public.products p where p.category_id=categories.id and p.is_published));
create policy manage on public.products for all to authenticated using(exists(select 1 from public.store_admins)) with check(exists(select 1 from public.store_admins));
create policy manage on public.categories for all to authenticated using(exists(select 1 from public.store_admins)) with check(exists(select 1 from public.store_admins));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('catalog','catalog',false,5242880,array['image/webp']);
create policy catalog_view on storage.objects for select to anon,authenticated using(bucket_id='catalog' and exists(select 1 from public.products p where p.image_path=objects.name and p.is_published));
create policy catalog_manage on storage.objects for all to authenticated using(bucket_id='catalog' and exists(select 1 from public.store_admins)) with check(bucket_id='catalog' and exists(select 1 from public.store_admins));
commit;
