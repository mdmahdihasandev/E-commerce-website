-- Store operations shared by the admin dashboard and public storefront.
create table if not exists public.store_orders (
  id text primary key,
  user_id text,
  customer_name text not null,
  customer_email text not null,
  created_at timestamptz not null default now(),
  status text not null default 'Pending',
  tracking_number text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  coupon_code text not null default '',
  shipping_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  payment text not null default 'cod',
  payment_status text not null default 'Pending',
  transaction_id text,
  shipping jsonb not null default '{}'::jsonb,
  timeline jsonb not null default '[]'::jsonb
);

create table if not exists public.hero_banners (
  id text primary key,
  placement text not null default 'hero',
  eyebrow text not null default '', eyebrow_bn text not null default '',
  title text not null default '', title_bn text not null default '',
  highlight text not null default '', highlight_bn text not null default '',
  subtitle text not null default '', subtitle_bn text not null default '',
  cta_label text not null default '', cta_label_bn text not null default '',
  cta_to text not null default '/', secondary_label text not null default '',
  secondary_label_bn text not null default '', secondary_to text not null default '/',
  image text not null default '', active boolean not null default true,
  sort_order integer not null default 0, updated_at timestamptz not null default now()
);

create table if not exists public.product_reviews (
  id text primary key,
  product_id bigint not null,
  product_name text not null default '', customer_name text not null,
  customer_email text not null default '', rating integer not null check (rating between 1 and 5),
  title text not null default '', body text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.product_questions (
  id text primary key,
  product_id bigint not null,
  product_name text not null default '', customer_name text not null,
  customer_email text not null default '', question text not null,
  answer text not null default '', created_at timestamptz not null default now(),
  answered_at timestamptz
);

create index if not exists store_orders_created_at_idx on public.store_orders (created_at desc);
create index if not exists hero_banners_active_sort_order_idx on public.hero_banners (sort_order) where active;
create index if not exists product_reviews_product_status_created_idx on public.product_reviews (product_id, status, created_at desc);
create index if not exists product_questions_product_answered_created_idx on public.product_questions (product_id, answered_at desc, created_at desc);

alter table public.store_orders enable row level security;
alter table public.hero_banners enable row level security;
alter table public.product_reviews enable row level security;
alter table public.product_questions enable row level security;

revoke all on public.store_orders, public.hero_banners, public.product_reviews, public.product_questions from anon, authenticated;
grant insert on public.store_orders to anon, authenticated;
grant select, insert, update, delete on public.store_orders, public.hero_banners, public.product_reviews, public.product_questions to authenticated;
grant select on public.hero_banners, public.product_reviews, public.product_questions to anon;
grant insert on public.product_reviews, public.product_questions to anon;

drop policy if exists "Store owner manages store orders" on public.store_orders;
create policy "Store owner manages store orders" on public.store_orders for all to authenticated
  using ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com')
  with check ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');
drop policy if exists "Customers can place pending orders" on public.store_orders;
create policy "Customers can place pending orders" on public.store_orders for insert to anon, authenticated
  with check (status = 'Pending' and payment_status = 'Pending' and total >= 0 and subtotal >= 0);

drop policy if exists "Active hero banners are public" on public.hero_banners;
create policy "Active hero banners are public" on public.hero_banners for select to anon, authenticated
  using (active or (auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');
drop policy if exists "Store owner manages hero banners" on public.hero_banners;
create policy "Store owner manages hero banners" on public.hero_banners for all to authenticated
  using ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com')
  with check ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');

drop policy if exists "Approved reviews are public" on public.product_reviews;
create policy "Approved reviews are public" on public.product_reviews for select to anon, authenticated
  using (status = 'approved' or (auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');
drop policy if exists "Customers can submit pending reviews" on public.product_reviews;
create policy "Customers can submit pending reviews" on public.product_reviews for insert to anon, authenticated
  with check (status = 'pending');
drop policy if exists "Store owner manages reviews" on public.product_reviews;
create policy "Store owner manages reviews" on public.product_reviews for all to authenticated
  using ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com')
  with check ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');

drop policy if exists "Answered product questions are public" on public.product_questions;
create policy "Answered product questions are public" on public.product_questions for select to anon, authenticated
  using ((answer <> '') or (auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');
drop policy if exists "Customers can submit questions" on public.product_questions;
create policy "Customers can submit questions" on public.product_questions for insert to anon, authenticated
  with check (answer = '');
drop policy if exists "Store owner manages product questions" on public.product_questions;
create policy "Store owner manages product questions" on public.product_questions for all to authenticated
  using ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com')
  with check ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');
