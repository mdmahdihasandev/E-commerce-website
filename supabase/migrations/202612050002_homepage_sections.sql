-- Dashboard-managed product sections, categories, and homepage collections.
alter table public.products
  add column if not exists show_in_new_arrivals boolean not null default false,
  add column if not exists show_in_trending boolean not null default false,
  add column if not exists show_in_best_selling boolean not null default false,
  add column if not exists show_in_featured_collections boolean not null default false;

create table if not exists public.categories (
  slug text primary key,
  name text not null,
  name_bn text not null default '',
  image text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.featured_collections (
  id text primary key,
  slug text not null,
  title text not null,
  title_bn text not null default '',
  subtitle text not null default '',
  subtitle_bn text not null default '',
  image text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.featured_collections enable row level security;

revoke all on public.categories, public.featured_collections from anon, authenticated;
grant select on public.categories, public.featured_collections to anon, authenticated;
grant insert, update, delete on public.categories, public.featured_collections to authenticated;

drop policy if exists "Active categories are readable by everyone" on public.categories;
create policy "Active categories are readable by everyone" on public.categories
  for select to anon, authenticated
  using (active or (auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');
drop policy if exists "Store owner manages categories" on public.categories;
create policy "Store owner manages categories" on public.categories
  for all to authenticated
  using ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com')
  with check ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');

drop policy if exists "Active collections are readable by everyone" on public.featured_collections;
create policy "Active collections are readable by everyone" on public.featured_collections
  for select to anon, authenticated
  using (active or (auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');
drop policy if exists "Store owner manages featured collections" on public.featured_collections;
create policy "Store owner manages featured collections" on public.featured_collections
  for all to authenticated
  using ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com')
  with check ((auth.jwt() ->> 'email') = 't.chiknisunny@gmail.com');

create or replace function public.set_categories_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists categories_updated_at on public.categories;
create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_categories_updated_at();

create or replace function public.set_featured_collections_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists featured_collections_updated_at on public.featured_collections;
create trigger featured_collections_updated_at before update on public.featured_collections
  for each row execute function public.set_featured_collections_updated_at();

insert into public.categories (slug, name, sort_order) values
  ('electronics-gadgets', 'Electronics & Gadgets', 1),
  ('baby-item', 'Baby Item', 2),
  ('toys', 'Toys', 3),
  ('watches', 'Watches', 4),
  ('kitchen-accessories', 'Kitchen Accessories', 5),
  ('beauty', 'Beauty', 6),
  ('bags', 'Bags', 7),
  ('jewellery', 'Jewellery', 8)
on conflict (slug) do nothing;
