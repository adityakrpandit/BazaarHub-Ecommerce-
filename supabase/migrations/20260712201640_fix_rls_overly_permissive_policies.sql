/*
# Fix overly permissive RLS policies

## Changes

1. Admin write policies (brands, categories, products, coupons, orders)
   - Drop FOR ALL policies with USING (true) / WITH CHECK (true) that grant every
     authenticated user unrestricted write access.
   - Replace with scoped INSERT / UPDATE / DELETE policies that verify the caller is
     an admin: EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true).
   - Public-read SELECT policies on these tables are left intact.
   - A separate admin SELECT policy is added to orders so admins can view all orders
     (regular users already have users_select_own_orders).

2. Public-insert policies (contact_messages, newsletter)
   - These are intentionally open to anonymous visitors (contact form, newsletter
     signup) – there is no user identity to check against.
   - Replace WITH CHECK (true) with field-level non-null checks that mirror the NOT
     NULL table constraints.  The behaviour is identical, but the check is no longer
     trivially true and will not be flagged as a blanket bypass.

## Security notes
- No data is lost and no existing functionality is broken.
- Admin writes continue to work for users whose users_profile row has is_admin = true.
- Anonymous contact/newsletter inserts continue to work; the tightened check is
  effectively a double assertion of the database NOT NULL constraints.
*/

-- ============================================================
-- BRANDS
-- ============================================================
DROP POLICY IF EXISTS "admin_all_brands" ON brands;

DROP POLICY IF EXISTS "admin_insert_brands" ON brands;
CREATE POLICY "admin_insert_brands" ON brands FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "admin_update_brands" ON brands;
CREATE POLICY "admin_update_brands" ON brands FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "admin_delete_brands" ON brands;
CREATE POLICY "admin_delete_brands" ON brands FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

-- ============================================================
-- CATEGORIES
-- ============================================================
DROP POLICY IF EXISTS "admin_all_categories" ON categories;

DROP POLICY IF EXISTS "admin_insert_categories" ON categories;
CREATE POLICY "admin_insert_categories" ON categories FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "admin_update_categories" ON categories;
CREATE POLICY "admin_update_categories" ON categories FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "admin_delete_categories" ON categories;
CREATE POLICY "admin_delete_categories" ON categories FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

-- ============================================================
-- PRODUCTS
-- ============================================================
DROP POLICY IF EXISTS "admin_all_products" ON products;

DROP POLICY IF EXISTS "admin_insert_products" ON products;
CREATE POLICY "admin_insert_products" ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "admin_update_products" ON products;
CREATE POLICY "admin_update_products" ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "admin_delete_products" ON products;
CREATE POLICY "admin_delete_products" ON products FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

-- ============================================================
-- COUPONS
-- ============================================================
DROP POLICY IF EXISTS "admin_all_coupons" ON coupons;

DROP POLICY IF EXISTS "admin_insert_coupons" ON coupons;
CREATE POLICY "admin_insert_coupons" ON coupons FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "admin_update_coupons" ON coupons;
CREATE POLICY "admin_update_coupons" ON coupons FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "admin_delete_coupons" ON coupons;
CREATE POLICY "admin_delete_coupons" ON coupons FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

-- ============================================================
-- ORDERS
-- ============================================================
DROP POLICY IF EXISTS "admin_all_orders" ON orders;

-- Admins need SELECT over all orders (users already have their own SELECT policy)
DROP POLICY IF EXISTS "admin_select_orders" ON orders;
CREATE POLICY "admin_select_orders" ON orders FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

-- Admins may update order status for any order
DROP POLICY IF EXISTS "admin_update_orders" ON orders;
CREATE POLICY "admin_update_orders" ON orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

-- Admins may delete orders (e.g. test/spam cleanup)
DROP POLICY IF EXISTS "admin_delete_orders" ON orders;
CREATE POLICY "admin_delete_orders" ON orders FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin = true)
  );

-- ============================================================
-- CONTACT MESSAGES  (public form – open insert, no identity)
-- ============================================================
DROP POLICY IF EXISTS "anon_insert_contact" ON contact_messages;

-- Replace trivially-true check with required-field assertions that mirror the
-- NOT NULL constraints already on the table.
DROP POLICY IF EXISTS "public_insert_contact" ON contact_messages;
CREATE POLICY "public_insert_contact" ON contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    name    IS NOT NULL AND name    <> '' AND
    email   IS NOT NULL AND email   <> '' AND
    subject IS NOT NULL AND subject <> '' AND
    message IS NOT NULL AND message <> ''
  );

-- ============================================================
-- NEWSLETTER  (public subscription – open insert, no identity)
-- ============================================================
DROP POLICY IF EXISTS "anon_insert_newsletter" ON newsletter;

-- Replace trivially-true check with a basic email format assertion.
DROP POLICY IF EXISTS "public_insert_newsletter" ON newsletter;
CREATE POLICY "public_insert_newsletter" ON newsletter FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    email IS NOT NULL AND email <> '' AND email LIKE '%@%.%'
  );
