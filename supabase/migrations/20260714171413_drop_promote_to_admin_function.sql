/*
# Remove SECURITY DEFINER function promote_to_admin

The function was callable by anon + authenticated via the PostgREST RPC endpoint,
which the security scanner flagged.  Promotion logic is moved to an Edge Function
that uses the service role key server-side, so no SECURITY DEFINER function is
needed.
*/

REVOKE EXECUTE ON FUNCTION promote_to_admin(text) FROM authenticated;
REVOKE EXECUTE ON FUNCTION promote_to_admin(text) FROM anon;
DROP FUNCTION IF EXISTS promote_to_admin(text);
