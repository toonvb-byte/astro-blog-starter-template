-- Goal finder, Spain: HSN L-Teanina 250 mg (5048) replaces Solgar L-Theanine 150 mg (5014), discontinued at the shop we linked to (2026-12-24). Idempotent.
-- Retailer 1015 = hsnstore.com (finder_offers.sql). Price 0 = not tracked.
INSERT OR REPLACE INTO products (id, brand, name, ingredient_id, pack_label, vegan, verified, source_url, label_partial, excluded_reason) VALUES (5048, 'HSN (Essential Series)', 'L-Teanina 250 mg', (SELECT id FROM ingredients WHERE slug='l_theanine'), '120 caps', 1, 0, 'https://www.hsnstore.com/marcas/essential-series/l-teanina-250mg-120-veg-caps', 0, NULL);
INSERT OR REPLACE INTO product_i18n (product_id, locale, slug, display_name, dose_label) VALUES (5048, 'en', 'hsn-l-teanina', 'L-Teanina 250 mg', '1 capsule a day');
INSERT OR REPLACE INTO product_i18n (product_id, locale, slug, display_name, dose_label) VALUES (5048, 'es', 'hsn-l-teanina', 'L-Teanina 250 mg', '1 cápsula al día');
INSERT OR REPLACE INTO product_ingredients VALUES (5048, (SELECT id FROM ingredients WHERE slug='l_theanine'), 250, 'from green tea leaf extract');
INSERT OR REPLACE INTO product_markets VALUES (5048, 'ES', 'verified', '2026-12-24');
INSERT OR REPLACE INTO offers (id, product_id, retailer_id, country, price, in_stock, merchant_url, checked_at) VALUES (20129, 5048, 1015, 'ES', 0, 1, 'https://www.hsnstore.com/marcas/essential-series/l-teanina-250mg-120-veg-caps', '2026-12-24');
UPDATE products SET excluded_reason = 'Discontinued at the shop we linked to; not found in stock in Spain (24 Dec 2026).' WHERE id = 5014 AND brand = 'Solgar';
