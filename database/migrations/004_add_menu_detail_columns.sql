-- Adds what the new Menu page (with the exploded ingredient view + item
-- modal) actually needs, without touching anything the cart/checkout/game
-- pages already rely on (name, price, image_url, meal_period all stay).
--
-- slug: a stable text id ("itm-001") — the frontend's exploded showcase has
--       a hardcoded list of 3 featured dish ids it expects to match against,
--       so dishes need a predictable string id instead of just the numeric
--       auto-increment one.
-- category, short_desc, image, portion_weight, ingredients, tags: all used
--       directly by the new Menu/Eldercare pages' rendering code.
--       ingredients and tags are stored as JSON text (SQLite has no native
--       array/object column type) and parsed back out in the controller.

ALTER TABLE dishes ADD COLUMN slug TEXT;
ALTER TABLE dishes ADD COLUMN category TEXT;
ALTER TABLE dishes ADD COLUMN short_desc TEXT;
ALTER TABLE dishes ADD COLUMN image TEXT;
ALTER TABLE dishes ADD COLUMN portion_weight TEXT;
ALTER TABLE dishes ADD COLUMN ingredients TEXT; -- JSON array: [{name, amount}, ...]
ALTER TABLE dishes ADD COLUMN tags TEXT;         -- JSON array of strings