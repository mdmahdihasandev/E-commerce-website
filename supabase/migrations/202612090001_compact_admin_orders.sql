-- Return every order newest-first without sending duplicated base64 product
-- images from old checkout snapshots to the dashboard. Stored orders are not
-- modified; image URLs remain available in the returned line items.
create or replace function public.get_admin_store_orders()
returns table (
  id text,
  user_id text,
  customer_name text,
  customer_email text,
  created_at timestamptz,
  status text,
  tracking_number text,
  items jsonb,
  subtotal numeric,
  discount numeric,
  coupon_code text,
  shipping_fee numeric,
  total numeric,
  payment text,
  payment_status text,
  transaction_id text,
  shipping jsonb,
  timeline jsonb
)
language sql stable security invoker set search_path = public as $$
  select
    o.id,
    o.user_id,
    o.customer_name,
    o.customer_email,
    o.created_at,
    o.status,
    o.tracking_number,
    coalesce((
      select jsonb_agg(
        (item - 'image' - 'images')
        || case
             when item ->> 'image' like 'data:%' then '{}'::jsonb
             when item ? 'image' then jsonb_build_object('image', item -> 'image')
             else '{}'::jsonb
           end
        || case
             when jsonb_typeof(item -> 'images') = 'array' then jsonb_build_object(
               'images', coalesce((
                 select jsonb_agg(image_url order by image_ordinal)
                 from jsonb_array_elements(item -> 'images') with ordinality as gallery(image_url, image_ordinal)
                 where image_url #>> '{}' not like 'data:%'
               ), '[]'::jsonb)
             )
             else '{}'::jsonb
           end
        order by ordinal
      )
      from jsonb_array_elements(o.items) with ordinality as line_items(item, ordinal)
    ), '[]'::jsonb) as items,
    o.subtotal,
    o.discount,
    o.coupon_code,
    o.shipping_fee,
    o.total,
    o.payment,
    o.payment_status,
    o.transaction_id,
    o.shipping,
    o.timeline
  from public.store_orders o
  order by o.created_at desc, o.id desc;
$$;

revoke all on function public.get_admin_store_orders() from public, anon;
grant execute on function public.get_admin_store_orders() to authenticated;
