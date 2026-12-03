/*
# Fix infinite RLS recursion on admin policies

## Root cause
The `admin_select_all_profiles` and `admin_update_all_profiles` policies on
`users_profile` query `users_profile` itself to check `is_admin`.  This causes
infinite recursion because evaluating the SELECT policy requires evaluating the
SELECT policy.

Every other admin policy (orders, products, brands, categories, coupons)
also subqueries `users_profile`, so they all recurse through the same broken
policy.

## Fix
1. Create a `SECURITY DEFINER` function `is_admin()` that reads the caller's
   `is_admin` flag directly, bypassing RLS.  This function is `EXECUTE` only
   (not callable via PostgREST by anon/authenticated — it's only used
   internally by RLS policies).
2. Replace every `EXISTS (SELECT 1 FROM users_profile WHERE id = auth.uid() AND is_admin)` 
   subquery in RLS policies with `public.is_admin()`.
3. The function is owned by postgres and marked SECURITY DEFINER so it runs
   with the owner's privileges, bypassing RLS on users_profile.
*/

-- Drop the function first if it exists
DROP FUNCTION IF EXISTS public.is_admin();

CREATE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM users_profile WHERE id = auth.uid()),
    false
  );
$$;

-- Revoke all access from anon and authenticated — this function is only for
-- internal RLS policy use, not for client-side calls.
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;

-- =============================================================
-- users_profile: fix recursive policies
-- =============================================================

DROP POLICY IF EXISTS "admin_select_all_profiles" ON users_profile;
CREATE POLICY "admin_select_all_profiles" ON users_profile FOR SELECT
  TO authenticated
  USING (public.is_admin() OR auth.uid() = id);

-- The old users_read_own_profile is now redundant with the OR above, but keep
-- it for clarity — it's harmless.
DROP POLICY IF EXISTS "users_read_own_profile" ON users_profile;

DROP POLICY IF EXISTS "admin_update_all_profiles" ON users_profile;
CREATE POLICY "admin_update_all_profiles" ON users_profile FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================
-- orders: replace users_profile subqueries with is_admin()
-- =============================================================

DROP POLICY IF EXISTS "admin_select_orders" ON orders;
CREATE POLICY "admin_select_orders" ON orders FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "admin_update_orders" ON orders;
CREATE POLICY "admin_update_orders" ON orders FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_orders" ON orders;
CREATE POLICY "admin_delete_orders" ON orders FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- =============================================================
-- products: replace users_profile subqueries with is_admin()
-- =============================================================

DROP POLICY IF EXISTS "admin_insert_products" ON products;
CREATE POLICY "admin_insert_products" ON products FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_products" ON products;
CREATE POLICY "admin_update_products" ON products FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_products" ON products;
CREATE POLICY "admin_delete_products" ON products FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- =============================================================
-- brands: replace users_profile subqueries with is_admin()
-- =============================================================

DROP POLICY IF EXISTS "admin_insert_brands" ON brands;
CREATE POLICY "admin_insert_brands" ON brands FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_brands" ON brands;
CREATE POLICY "admin_update_brands" ON brands FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_brands" ON brands;
CREATE POLICY "admin_delete_brands" ON brands FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- =============================================================
-- categories: replace users_profile subqueries with is_admin()
-- =============================================================

DROP POLICY IF EXISTS "admin_insert_categories" ON categories;
CREATE POLICY "admin_insert_categories" ON categories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_categories" ON categories;
CREATE POLICY "admin_update_categories" ON categories FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_categories" ON categories;
CREATE POLICY "admin_delete_categories" ON categories FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- =============================================================
-- coupons: replace users_profile subqueries with is_admin()
-- =============================================================

DROP POLICY IF EXISTS "admin_insert_coupons" ON coupons;
CREATE POLICY "admin_insert_coupons" ON coupons FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_coupons" ON coupons;
CREATE POLICY "admin_update_coupons" ON coupons FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_coupons" ON coupons;
CREATE POLICY "admin_delete_coupons" ON coupons FOR DELETE
  TO authenticated
  USING (public.is_admin());
