-- Keep current product image URLs separate from the legacy base64 image columns.
-- This lets the storefront load image URLs without downloading old, very large blobs.
alter table public.products
  add column if not exists image_url text not null default '',
  add column if not exists image_urls text[] not null default '{}';

-- Preserve any existing Storage or remote URLs already saved in legacy fields.
-- Base64 data is intentionally left in place and excluded from public catalog reads.
update public.products
set image_url = case
      when image_url = '' and image ~* '^https?://' then image
      else image_url
    end,
    image_urls = case
      when cardinality(image_urls) = 0 then coalesce(
        (select array_agg(url) from unnest(images) as img(url) where url ~* '^https?://'),
        '{}'::text[]
      )
      else image_urls
    end
where image_url = '' or cardinality(image_urls) = 0;
