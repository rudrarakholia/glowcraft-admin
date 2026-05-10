-- GlowCraft Admin — Database Schema
-- Run in Supabase SQL Editor: schema.sql → functions.sql → storage.sql

create table soaps (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  recipe       text,
  ingredients  text[],
  price        numeric(10,2) not null check (price >= 0),
  stock        integer not null default 0 check (stock >= 0),
  low_stock_at integer not null default 5,
  category     text,
  notes        text,
  image_path   text,
  is_archived  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index soaps_archived_idx on soaps (is_archived, name);

create table customers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null,
  notes      text,
  created_at timestamptz not null default now()
);
create unique index customers_phone_unique on customers (phone);

create table sales (
  id             uuid primary key default gen_random_uuid(),
  customer_id    uuid not null references customers(id) on delete restrict,
  sale_date      date not null default current_date,
  channel        text not null default 'walk_in',
  payment_status text not null default 'paid',
  notes          text,
  total          numeric(12,2) not null default 0,
  created_at     timestamptz not null default now()
);
create index sales_customer_idx on sales (customer_id, sale_date desc);
create index sales_date_idx     on sales (sale_date desc);
create index sales_status_idx   on sales (payment_status);

create table sale_items (
  id         uuid primary key default gen_random_uuid(),
  sale_id    uuid not null references sales(id) on delete cascade,
  soap_id    uuid not null references soaps(id) on delete restrict,
  quantity   integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  line_total numeric(12,2) generated always as (quantity * unit_price) stored
);
create index sale_items_sale_idx on sale_items (sale_id);
create index sale_items_soap_idx on sale_items (soap_id);

create table stock_adjustments (
  id         uuid primary key default gen_random_uuid(),
  soap_id    uuid not null references soaps(id) on delete cascade,
  delta      integer not null,
  reason     text,
  created_at timestamptz not null default now()
);
create index stock_adj_soap_idx on stock_adjustments (soap_id, created_at desc);

-- RLS
alter table soaps              enable row level security;
alter table customers          enable row level security;
alter table sales              enable row level security;
alter table sale_items         enable row level security;
alter table stock_adjustments  enable row level security;

create policy "anon all" on soaps             for all to anon using (true) with check (true);
create policy "anon all" on customers         for all to anon using (true) with check (true);
create policy "anon all" on sales             for all to anon using (true) with check (true);
create policy "anon all" on sale_items        for all to anon using (true) with check (true);
create policy "anon all" on stock_adjustments for all to anon using (true) with check (true);
