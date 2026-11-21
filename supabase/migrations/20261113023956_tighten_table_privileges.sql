/*
# Tighten table privileges

The initial migration created zones and orders with specific RLS policies, but
Postgres default grants left broader privileges than intended. This migration
revokes unnecessary privileges so each role only has the minimum access needed:

## zones
- anon: SELECT only (public reads availability on landing page)
- authenticated: SELECT + UPDATE (admin decrements seats on approval)

## orders
- anon: INSERT only (customers submit reservations without login)
- authenticated: SELECT + UPDATE (admin views and approves/rejects orders)

DELETE is revoked from both roles on both tables — orders are never deleted,
and zones are managed by migrations only.
*/

REVOKE INSERT, UPDATE, DELETE ON zones FROM anon;
REVOKE INSERT, DELETE ON zones FROM authenticated;

REVOKE SELECT, UPDATE, DELETE ON orders FROM anon;
REVOKE INSERT, DELETE ON orders FROM authenticated;
