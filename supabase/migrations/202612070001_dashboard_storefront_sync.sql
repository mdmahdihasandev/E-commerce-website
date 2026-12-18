-- Persist dashboard-managed content and customer information.
create table if not exists public.site_content (key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
create table if not exists public.store_coupons (
  id text primary key, code text not null unique, type text not null check (type in ('percent','fixed')),
  value numeric(12,2) not null default 0 check (value >= 0), min_order numeric(12,2) not null default 0,
  max_uses integer not null default 0, used_count integer not null default 0, expires_at date,
  active boolean not null default true, description text not null default '', updated_at timestamptz not null default now()
);
create table if not exists public.store_blogs (
  id bigint primary key, title text not null, category text not null default '', author text not null default '',
  read_time text not null default '', published_date text not null default '', comments integer not null default 0,
  image text not null default '', description text not null default '', content text not null default '',
  published boolean not null default false, updated_at timestamptz not null default now()
);
create table if not exists public.store_faqs (
  id text primary key, question text not null, answer text not null, question_bn text not null default '',
  answer_bn text not null default '', active boolean not null default true, sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.store_customers (
  id text primary key, name text not null default '', email text not null unique check (email = lower(email)),
  phone text not null default '', status text not null default 'active' check (status in ('active','blocked')),
  joined_at timestamptz not null default now(), addresses jsonb not null default '[]'::jsonb
);
create table if not exists public.store_admin_roles (
  email text primary key check (email = lower(email)), name text not null,
  status text not null default 'active' check (status in ('active','disabled')),
  permissions jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
insert into public.site_content(key, value)
values ('settings', jsonb_build_object('paymentMethods', jsonb_build_array(
  jsonb_build_object('id','cod','name','Cash on Delivery (COD)','note','Pay with cash when your parcel arrives.','enabled',true),
  jsonb_build_object('id','bkash','name','bKash','note','Send payment to this number and enter your transaction ID.','enabled',true,'accountHint','+880 1607-084793'),
  jsonb_build_object('id','nagad','name','Nagad','note','Send payment to this number and enter your transaction ID.','enabled',true,'accountHint','+880 1607-084793'),
  jsonb_build_object('id','bank','name','Bank Transfer','note','Transfer the order total and enter your reference.','enabled',true,'accountHint',concat_ws(chr(10),'Premier Bank PLC.','Account Name: MD AZHARUL ISLAM','Account Number: 01490212100006295','Branch: Khilkhet Bot Tala Sub-Branch','Routing Number: 235261777')),
  jsonb_build_object('id','rocket','name','Rocket','note','DBBL Rocket mobile banking.','enabled',false),
  jsonb_build_object('id','card','name','Visa / Mastercard','note','Card gateway is not configured.','enabled',false)
)))
on conflict (key) do update
set value = jsonb_set(public.site_content.value, '{paymentMethods}', excluded.value -> 'paymentMethods', true), updated_at = now();
create index if not exists store_blogs_published_date_idx on public.store_blogs (published, id desc);
create index if not exists store_faqs_active_sort_idx on public.store_faqs (sort_order) where active;
create index if not exists store_coupons_active_code_idx on public.store_coupons (code) where active;
create index if not exists store_customers_joined_idx on public.store_customers (joined_at desc);

alter table public.site_content enable row level security;
alter table public.store_coupons enable row level security;
alter table public.store_blogs enable row level security;
alter table public.store_faqs enable row level security;
alter table public.store_customers enable row level security;
alter table public.store_admin_roles enable row level security;
revoke all on public.site_content, public.store_coupons, public.store_blogs, public.store_faqs, public.store_customers, public.store_admin_roles from anon, authenticated;
grant select on public.site_content, public.store_coupons, public.store_blogs, public.store_faqs to anon, authenticated;
grant select, insert, update, delete on public.site_content, public.store_coupons, public.store_blogs, public.store_faqs, public.store_customers, public.store_admin_roles to authenticated;

create or replace function public.store_admin_can(section_key text, edit_required boolean default false)
returns boolean language sql stable security definer set search_path = public, auth as $$
  select coalesce(auth.jwt() ->> 'email' = 't.chiknisunny@gmail.com', false)
    or exists (select 1 from public.store_admin_roles a
      where a.email = lower(coalesce(auth.jwt() ->> 'email','')) and a.status = 'active'
        and (a.permissions ->> section_key = 'edit' or (not edit_required and a.permissions ->> section_key = 'view')));
$$;
revoke all on function public.store_admin_can(text, boolean) from public;
grant execute on function public.store_admin_can(text, boolean) to authenticated;
grant execute on function public.store_admin_can(text, boolean) to anon;

drop policy if exists "Public reads storefront configuration" on public.site_content;
create policy "Public reads storefront configuration" on public.site_content for select to anon, authenticated using (true);
drop policy if exists "Admins manage storefront configuration" on public.site_content;
create policy "Admins manage storefront configuration" on public.site_content for all to authenticated
  using (public.store_admin_can(case when key = 'page_content' then 'content' when key = 'settings' then 'settings' else 'storefront' end, true))
  with check (public.store_admin_can(case when key = 'page_content' then 'content' when key = 'settings' then 'settings' else 'storefront' end, true));

drop policy if exists "Active coupons are public" on public.store_coupons;
create policy "Active coupons are public" on public.store_coupons for select to anon, authenticated using (active or public.store_admin_can('coupons'));
drop policy if exists "Admins manage coupons" on public.store_coupons;
create policy "Admins manage coupons" on public.store_coupons for all to authenticated using (public.store_admin_can('coupons', true)) with check (public.store_admin_can('coupons', true));
drop policy if exists "Published blogs are public" on public.store_blogs;
create policy "Published blogs are public" on public.store_blogs for select to anon, authenticated using (published or public.store_admin_can('content'));
drop policy if exists "Admins manage blogs" on public.store_blogs;
create policy "Admins manage blogs" on public.store_blogs for all to authenticated using (public.store_admin_can('content', true)) with check (public.store_admin_can('content', true));
drop policy if exists "Active FAQs are public" on public.store_faqs;
create policy "Active FAQs are public" on public.store_faqs for select to anon, authenticated using (active or public.store_admin_can('content'));
drop policy if exists "Admins manage FAQs" on public.store_faqs;
create policy "Admins manage FAQs" on public.store_faqs for all to authenticated using (public.store_admin_can('content', true)) with check (public.store_admin_can('content', true));
drop policy if exists "Admins read customers" on public.store_customers;
create policy "Admins read customers" on public.store_customers for select to authenticated using (public.store_admin_can('customers'));
drop policy if exists "Admins update customers" on public.store_customers;
create policy "Admins update customers" on public.store_customers for update to authenticated using (public.store_admin_can('customers', true)) with check (public.store_admin_can('customers', true));
drop policy if exists "Admins read roles" on public.store_admin_roles;
create policy "Admins read roles" on public.store_admin_roles for select to authenticated using (public.store_admin_can('admins') or email = lower(coalesce(auth.jwt() ->> 'email','')));
drop policy if exists "Owner manages roles" on public.store_admin_roles;
create policy "Owner manages roles" on public.store_admin_roles for all to authenticated using ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com') with check ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');

drop policy if exists "Store owner can insert products" on public.products;
create policy "Store owner can insert products" on public.products for insert to authenticated with check (public.store_admin_can('products', true));
drop policy if exists "Store owner can update products" on public.products;
create policy "Store owner can update products" on public.products for update to authenticated using (public.store_admin_can('products', true)) with check (public.store_admin_can('products', true));
drop policy if exists "Store owner can delete products" on public.products;
create policy "Store owner can delete products" on public.products for delete to authenticated using (public.store_admin_can('products', true));
drop policy if exists "Published products are readable by everyone" on public.products;
create policy "Published products are readable by everyone" on public.products for select to anon, authenticated using (published or public.store_admin_can('products'));
drop policy if exists "Store owner manages categories" on public.categories;
create policy "Store owner manages categories" on public.categories for all to authenticated using (public.store_admin_can('categories', true)) with check (public.store_admin_can('categories', true));
drop policy if exists "Active categories are readable by everyone" on public.categories;
create policy "Active categories are readable by everyone" on public.categories for select to anon, authenticated using (active or public.store_admin_can('categories'));
drop policy if exists "Store owner manages featured collections" on public.featured_collections;
create policy "Store owner manages featured collections" on public.featured_collections for all to authenticated using (public.store_admin_can('categories', true)) with check (public.store_admin_can('categories', true));
drop policy if exists "Active collections are readable by everyone" on public.featured_collections;
create policy "Active collections are readable by everyone" on public.featured_collections for select to anon, authenticated using (active or public.store_admin_can('categories'));
drop policy if exists "Store owner manages store orders" on public.store_orders;
create policy "Store owner manages store orders" on public.store_orders for all to authenticated using (public.store_admin_can('orders', true)) with check (public.store_admin_can('orders', true));
drop policy if exists "Store owner manages hero banners" on public.hero_banners;
create policy "Store owner manages hero banners" on public.hero_banners for all to authenticated using (public.store_admin_can('storefront', true)) with check (public.store_admin_can('storefront', true));
drop policy if exists "Active hero banners are public" on public.hero_banners;
create policy "Active hero banners are public" on public.hero_banners for select to anon, authenticated using (active or public.store_admin_can('storefront'));
drop policy if exists "Store owner manages reviews" on public.product_reviews;
create policy "Store owner manages reviews" on public.product_reviews for all to authenticated using (public.store_admin_can('reviews', true)) with check (public.store_admin_can('reviews', true));
drop policy if exists "Approved reviews are public" on public.product_reviews;
create policy "Approved reviews are public" on public.product_reviews for select to anon, authenticated using (status='approved' or public.store_admin_can('reviews'));
drop policy if exists "Store owner manages product questions" on public.product_questions;
create policy "Store owner manages product questions" on public.product_questions for all to authenticated using (public.store_admin_can('reviews', true)) with check (public.store_admin_can('reviews', true));
drop policy if exists "Answered product questions are public" on public.product_questions;
create policy "Answered product questions are public" on public.product_questions for select to anon, authenticated using (answer <> '' or public.store_admin_can('reviews'));

do $$
begin
  if not exists (select 1 from storage.buckets where id = 'storefront-media') then
    insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
    values ('storefront-media','storefront-media',true,5242880,array['image/jpeg','image/png','image/webp']);
  end if;
end $$;
drop policy if exists "Public reads storefront media" on storage.objects;
create policy "Public reads storefront media" on storage.objects for select to anon, authenticated using (bucket_id = 'storefront-media');
drop policy if exists "Store admins upload storefront media" on storage.objects;
create policy "Store admins upload storefront media" on storage.objects for insert to authenticated with check (bucket_id = 'storefront-media' and public.store_admin_can('products', true));
drop policy if exists "Store admins update storefront media" on storage.objects;
create policy "Store admins update storefront media" on storage.objects for update to authenticated using (bucket_id = 'storefront-media' and public.store_admin_can('products', true)) with check (bucket_id = 'storefront-media' and public.store_admin_can('products', true));
drop policy if exists "Store admins delete storefront media" on storage.objects;
create policy "Store admins delete storefront media" on storage.objects for delete to authenticated using (bucket_id = 'storefront-media' and public.store_admin_can('products', true));

create or replace function public.upsert_store_customer_from_order()
returns trigger language plpgsql security definer set search_path = public as $$
declare customer_email text := lower(trim(coalesce(new.customer_email,'')));
        coupon_row public.store_coupons%rowtype;
        allowed_discount numeric(12,2);
begin
  if customer_email = '' then return new; end if;
  if nullif(trim(new.coupon_code),'') is not null then
    select * into coupon_row from public.store_coupons where upper(code)=upper(new.coupon_code) for update;
    if not found or not coupon_row.active then raise exception 'Coupon is not active'; end if;
    if coupon_row.expires_at is not null and coupon_row.expires_at < current_date then raise exception 'Coupon has expired'; end if;
    if coupon_row.max_uses > 0 and coupon_row.used_count >= coupon_row.max_uses then raise exception 'Coupon usage limit reached'; end if;
    if new.subtotal < coupon_row.min_order then raise exception 'Coupon minimum order not reached'; end if;
    allowed_discount := case when coupon_row.type='percent' then round(new.subtotal * coupon_row.value / 100, 2) else least(new.subtotal, coupon_row.value) end;
    if new.discount > allowed_discount then raise exception 'Coupon discount is invalid'; end if;
    update public.store_coupons set used_count=used_count+1, updated_at=now() where id=coupon_row.id;
  end if;
  insert into public.store_customers(id,name,email,phone,status,joined_at,addresses)
  values (coalesce(new.user_id, customer_email), new.customer_name, customer_email, coalesce(new.shipping ->> 'phone',''), 'active', coalesce(new.created_at,now()),
    jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('firstName',new.shipping->>'firstName','lastName',new.shipping->>'lastName','phone',new.shipping->>'phone','address',new.shipping->>'address','area',new.shipping->>'area','city',new.shipping->>'city'))))
  on conflict(email) do update set name = excluded.name,
    phone = case when excluded.phone = '' then public.store_customers.phone else excluded.phone end,
    addresses = case when public.store_customers.addresses @> excluded.addresses then public.store_customers.addresses else public.store_customers.addresses || excluded.addresses end;
  return new;
end;
$$;
drop trigger if exists store_order_customer_sync on public.store_orders;
create trigger store_order_customer_sync after insert on public.store_orders for each row execute function public.upsert_store_customer_from_order();

insert into public.store_customers(id,name,email,phone,status,joined_at,addresses)
select distinct on (lower(trim(customer_email))) coalesce(user_id, lower(trim(customer_email))), customer_name,
  lower(trim(customer_email)), coalesce(shipping ->> 'phone',''), 'active', created_at,
  jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('firstName',shipping->>'firstName','lastName',shipping->>'lastName','phone',shipping->>'phone','address',shipping->>'address','area',shipping->>'area','city',shipping->>'city')))
from public.store_orders where nullif(trim(customer_email),'') is not null
order by lower(trim(customer_email)), created_at asc
on conflict(email) do nothing;

create or replace function public.get_storefront_content()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'banners', coalesce((select jsonb_agg(to_jsonb(b) order by b.sort_order) from public.hero_banners b where b.active), '[]'::jsonb),
    'reviews', coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'product_id',r.product_id,'product_name',r.product_name,'customer_name',r.customer_name,'rating',r.rating,'title',r.title,'body',r.body,'status',r.status,'created_at',r.created_at) order by r.created_at desc) from public.product_reviews r where r.status='approved'), '[]'::jsonb),
    'questions', coalesce((select jsonb_agg(jsonb_build_object('id',q.id,'product_id',q.product_id,'product_name',q.product_name,'customer_name',q.customer_name,'question',q.question,'answer',q.answer,'created_at',q.created_at,'answered_at',q.answered_at) order by q.created_at desc) from public.product_questions q where q.answer <> ''), '[]'::jsonb),
    'coupons', coalesce((select jsonb_agg(to_jsonb(c) order by c.updated_at desc) from public.store_coupons c where c.active), '[]'::jsonb),
    'blogs', coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from public.store_blogs p where p.published), '[]'::jsonb),
    'faqs', coalesce((select jsonb_agg(to_jsonb(f) order by f.sort_order) from public.store_faqs f where f.active), '[]'::jsonb),
    'site_content', coalesce((select jsonb_object_agg(s.key,s.value) from public.site_content s where s.key in ('settings','promo_banner','trust_features','testimonials','page_content')), '{}'::jsonb)
  );
$$;
revoke all on function public.get_storefront_content() from public;
grant execute on function public.get_storefront_content() to anon, authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='products') then alter publication supabase_realtime add table public.products; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='categories') then alter publication supabase_realtime add table public.categories; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='featured_collections') then alter publication supabase_realtime add table public.featured_collections; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='hero_banners') then alter publication supabase_realtime add table public.hero_banners; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='product_reviews') then alter publication supabase_realtime add table public.product_reviews; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='product_questions') then alter publication supabase_realtime add table public.product_questions; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='store_coupons') then alter publication supabase_realtime add table public.store_coupons; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='store_blogs') then alter publication supabase_realtime add table public.store_blogs; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='store_faqs') then alter publication supabase_realtime add table public.store_faqs; end if;
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='site_content') then alter publication supabase_realtime add table public.site_content; end if;
  end if;
end $$;
