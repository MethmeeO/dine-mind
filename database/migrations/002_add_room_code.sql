-- Adds room_code so a group of customers scanning the same table's QR
-- all land in the same shared session. Run this after 001_initial_schema.sql.

ALTER TABLE tables ADD COLUMN room_code TEXT;
