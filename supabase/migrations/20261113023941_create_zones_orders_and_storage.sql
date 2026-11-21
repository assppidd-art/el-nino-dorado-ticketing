/*
# Create zones, orders tables and receipts storage bucket

## Overview
This migration creates the database schema for the "El Niño Dorado" theater ticket
sales application. It sets up two tables (zones and orders) with Row Level Security,
a storage bucket for payment receipt uploads, and an admin-only function to update
order status and decrement zone availability atomically.

## 1. New Tables

### zones
- `id` (uuid, primary key) — unique identifier for each zone
- `name` (text, unique, not null) — zone name: 'Platea' or 'Balcón'
- `total_seats` (integer, not null) — total number of seats in the zone
- `available_seats` (integer, not null) — currently available (unsold) seats
- `created_at` (timestamptz, default now())

### orders
- `id` (uuid, primary key) — unique identifier for each reservation
- `name` (text, not null) — customer full name
- `cedula` (text, not null) — Venezuelan national ID
- `phone` (text, not null) — contact phone number
- `email` (text, not null) — contact email
- `zone_id` (uuid, foreign key → zones.id) — which zone the customer booked
- `zone_name` (text, not null) — denormalized zone name for easy display
- `quantity` (integer, not null, check > 0) — number of tickets
- `payment_method` (text, not null) — 'Transferencia', 'Pago Móvil', or 'Efectivo'
- `total_amount` (integer, not null) — total price in Bs.
- `status` (text, not null, default 'Pendiente') — 'Pendiente', 'Aprobado', or 'Rechazado'
- `receipt_url` (text) — public URL of the uploaded payment receipt image
- `created_at` (timestamptz, default now())

## 2. Security — RLS

### zones table
- Anyone (anon + authenticated) can SELECT zones — this is public info shown on the
  landing page (available seats per zone).
- Only authenticated admins can UPDATE zones (to decrement available seats on approval).
- No INSERT or DELETE via the Data API (zones are managed by migrations only).

### orders table
- Anyone (anon + authenticated) can INSERT orders — customers submit reservations
  without logging in. This is the ticket purchase flow.
- Only authenticated admins can SELECT orders — customer data is private and only
  visible in the admin panel.
- Only authenticated admins can UPDATE orders (approve/reject).
- No DELETE via the Data API (orders are never deleted).

## 3. Storage
- Creates a public bucket `receipts` for payment receipt image uploads.
- Allows anon + authenticated to upload (INSERT) objects — customers upload receipts.
- Allows anon + authenticated to read (SELECT) objects — admin views receipts.
- Only authenticated can update/delete objects.

## 4. SECURITY DEFINER Function: approve_order
- Called by authenticated admins to approve an order.
- Atomically: sets order status to 'Aprobado' and decrements the zone's available_seats.
- Validates that the zone has enough available seats; raises an error if not.
- REVOKE EXECUTE from PUBLIC/anon; GRANT to authenticated only.
- This function ensures the seat decrement happens server-side, not client-side,
  so a malicious client cannot manipulate seat counts directly.
*/

-- ============================================================
-- zones table
-- ============================================================
CREATE TABLE IF NOT EXISTS zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  total_seats integer NOT NULL,
  available_seats integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE zones ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON zones TO anon, authenticated;
GRANT UPDATE ON zones TO authenticated;

DROP POLICY IF EXISTS "anyone_can_read_zones" ON zones;
CREATE POLICY "anyone_can_read_zones"
ON zones FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_can_update_zones" ON zones;
CREATE POLICY "admin_can_update_zones"
ON zones FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- orders table
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  cedula text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  zone_id uuid NOT NULL REFERENCES zones(id) ON DELETE RESTRICT,
  zone_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  payment_method text NOT NULL,
  total_amount integer NOT NULL,
  status text NOT NULL DEFAULT 'Pendiente' CHECK (status IN ('Pendiente', 'Aprobado', 'Rechazado')),
  receipt_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON orders TO anon, authenticated;
GRANT SELECT, UPDATE ON orders TO authenticated;

DROP POLICY IF EXISTS "anyone_can_insert_orders" ON orders;
CREATE POLICY "anyone_can_insert_orders"
ON orders FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_can_read_orders" ON orders;
CREATE POLICY "admin_can_read_orders"
ON orders FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "admin_can_update_orders" ON orders;
CREATE POLICY "admin_can_update_orders"
ON orders FOR UPDATE
TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- Seed zones data
-- ============================================================
INSERT INTO zones (name, total_seats, available_seats)
VALUES ('Platea', 350, 274), ('Balcón', 100, 76)
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- Storage bucket: receipts
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('receipts', 'receipts', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "anyone_can_upload_receipts" ON storage.objects;
CREATE POLICY "anyone_can_upload_receipts"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'receipts');

DROP POLICY IF EXISTS "anyone_can_read_receipts" ON storage.objects;
CREATE POLICY "anyone_can_read_receipts"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'receipts');

DROP POLICY IF EXISTS "authenticated_can_delete_receipts" ON storage.objects;
CREATE POLICY "authenticated_can_delete_receipts"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'receipts');

-- ============================================================
-- SECURITY DEFINER Function: approve_order
-- Atomically approves an order and decrements zone available_seats
-- ============================================================
CREATE OR REPLACE FUNCTION approve_order(order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_zone_id uuid;
  v_quantity integer;
  v_available integer;
  v_status text;
BEGIN
  -- Lock the order row and get its current state
  SELECT zone_id, quantity, status
    INTO v_zone_id, v_quantity, v_status
  FROM orders
  WHERE id = order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_status = 'Aprobado' THEN
    RAISE EXCEPTION 'Order already approved';
  END IF;

  -- Lock the zone row and check availability
  SELECT available_seats
    INTO v_available
  FROM zones
  WHERE id = v_zone_id
  FOR UPDATE;

  IF v_available < v_quantity THEN
    RAISE EXCEPTION 'Not enough available seats in zone';
  END IF;

  -- Decrement available seats
  UPDATE zones
  SET available_seats = available_seats - v_quantity
  WHERE id = v_zone_id;

  -- Set order status to approved
  UPDATE orders
  SET status = 'Aprobado'
  WHERE id = order_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION approve_order(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION approve_order(uuid) TO authenticated;
