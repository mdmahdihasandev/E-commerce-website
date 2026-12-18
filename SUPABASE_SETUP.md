# FunGearBD Supabase catalog setup

The dashboard and storefront use Supabase for products, categories, featured collections, orders, hero banners, reviews, and product questions when the two `VITE_SUPABASE_*` variables are set. Public product/category/collection/banner reads show published or active rows; reviews appear publicly after approval, and questions after an admin answer. Orders and moderation controls are private to the signed-in store owner.

## 1. Configure the project

In Supabase, open **Project Settings → API Keys** (or **Connect → API Keys**) and copy the **Project URL** and **publishable** key. Do not use a `service_role` or secret key in either frontend.

Create `frontend/.env.local` and `dashboard/.env.local`, each with:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
```

Use the project's actual URL and publishable key. Restart both Vite servers after changing these files. Add the same two variables to the Frontend and Dashboard Vercel projects for deployment.

## 2. Create the catalog and homepage tables

Run [`supabase/migrations/202612050001_products.sql`](supabase/migrations/202612050001_products.sql), [`supabase/migrations/202612050002_homepage_sections.sql`](supabase/migrations/202612050002_homepage_sections.sql), [`supabase/migrations/202612060001_storefront_operations.sql`](supabase/migrations/202612060001_storefront_operations.sql), [`supabase/migrations/202612070001_dashboard_storefront_sync.sql`](supabase/migrations/202612070001_dashboard_storefront_sync.sql), [`supabase/migrations/202612080001_product_storage_urls.sql`](supabase/migrations/202612080001_product_storage_urls.sql), [`supabase/migrations/202612090001_compact_admin_orders.sql`](supabase/migrations/202612090001_compact_admin_orders.sql), and [`supabase/migrations/202612090002_order_payment_sender.sql`](supabase/migrations/202612090002_order_payment_sender.sql) in the Supabase **SQL Editor**, in that order. The sync migration connects dashboard-managed content, customers, and order permissions with the storefront. Only authenticated store admins can manage dashboard data; anonymous visitors can submit orders, reviews, and questions but cannot read private orders or unapproved submissions.

## 3. Enable dashboard sign-in

Keep the store owner's Supabase Auth user in **Authentication → Users**; deleting and recreating it replaces its password and invalidates old sessions. The dashboard login now has **Forgot password?** to send a recovery link to the owner email. The previous local demo password is not used when Supabase is configured. Add sub-admins from **Admins & Roles**; their Auth account is created with the initial password entered there, and they can sign in once any required email confirmation is complete.

After these steps, sign in to the dashboard. Use **Products & Stock** to add products and select every homepage section where each product should appear. Product images are optimized and uploaded to the `storefront-media` Supabase Storage bucket so large image data does not slow catalog queries. Use **Categories & Collections** to set category names/images and featured collection content. Published changes appear in the storefront automatically; demo product and category images are no longer used as fallbacks. Existing products whose images were stored as large database blobs should have their images re-uploaded from the dashboard after the sync migration creates the storage bucket.
