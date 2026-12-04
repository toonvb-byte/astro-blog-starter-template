-- Amazon offers for /es/mejores/magnesio-complex/ (label check 4 Dec 2026).
-- Generated from src/content/rankings/es/magnesio-complex.md. NOT applied yet: apply by hand to nutrimetrics-db (idempotent). Retailer 2 = Amazon.es (ranking_offers.sql).
-- Products 9241-9248, offers 244-251. price = 0 means 'not tracked'. VitalNatura is pending its labels and not included.
PRAGMA foreign_keys = ON;

INSERT INTO products (id, brand, name, pack_label, verified, source_url, label_partial) VALUES
  (9241, 'NUTRALIE', 'Magnesio Bisglicinato + Citrato (120 cápsulas)', '120 cápsulas = 40 días con 3 al día', 1, 'https://www.amazon.es/dp/B07M7L3J7Y', 0),
  (9242, 'Zenement', 'Magnesio Complex 5 en 1 (180 cápsulas)', '180 cápsulas = 60 días', 1, 'https://www.amazon.es/dp/B0DZHVZ51L', 0),
  (9243, 'natural elements', 'Magnesio Complex Premium Total 5 (180 cápsulas)', '180 cápsulas = 90 días', 1, 'https://www.amazon.es/dp/B07NS4RX11', 0),
  (9244, 'WeightWorld', 'Magnesio Complex 400 mg (180 cápsulas)', '180 cápsulas = 90 días', 1, 'https://www.amazon.es/dp/B0DZY117M6', 0),
  (9245, 'SEVENS NUTRITION', 'Magnesio Complex 4 en 1 (180 comprimidos)', '180 comprimidos = 90 días', 1, 'https://www.amazon.es/dp/B0D2Y15NJ5', 0),
  (9246, 'Aldous Bio', 'Triple Magnesio Complex 3000 mg (200 cápsulas)', '200 cápsulas = 50 días', 1, 'https://www.amazon.es/dp/B0G4V6191Q', 0),
  (9247, 'Alquendra', 'Triple Magnesio Complex + B5 B6 D3 (180 cápsulas)', '180 cápsulas = 60 días', 1, 'https://www.amazon.es/dp/B0G88KB8DC', 0),
  (9248, 'N2 Natural Nutrition', 'Triple Magnesio Complex 2640 mg (180 comprimidos)', '180 comprimidos', 1, 'https://www.amazon.es/dp/B0DKTW7SW1', 0)
ON CONFLICT(id) DO UPDATE SET brand = excluded.brand, name = excluded.name, pack_label = excluded.pack_label, verified = excluded.verified, source_url = excluded.source_url, updated_at = datetime('now');

INSERT INTO offers (id, product_id, retailer_id, country, price, in_stock, stock_note, merchant_url, checked_at) VALUES
  (244, 9241, 2, 'ES', 0, 1, 'price not tracked (Amazon)', 'https://www.amazon.es/dp/B07M7L3J7Y', '2026-12-04'),
  (245, 9242, 2, 'ES', 0, 1, 'price not tracked (Amazon)', 'https://www.amazon.es/dp/B0DZHVZ51L', '2026-12-04'),
  (246, 9243, 2, 'ES', 0, 1, 'price not tracked (Amazon)', 'https://www.amazon.es/dp/B07NS4RX11', '2026-12-04'),
  (247, 9244, 2, 'ES', 0, 1, 'price not tracked (Amazon)', 'https://www.amazon.es/dp/B0DZY117M6', '2026-12-04'),
  (248, 9245, 2, 'ES', 0, 1, 'price not tracked (Amazon)', 'https://www.amazon.es/dp/B0D2Y15NJ5', '2026-12-04'),
  (249, 9246, 2, 'ES', 0, 1, 'price not tracked (Amazon)', 'https://www.amazon.es/dp/B0G4V6191Q', '2026-12-04'),
  (250, 9247, 2, 'ES', 0, 1, 'price not tracked (Amazon)', 'https://www.amazon.es/dp/B0G88KB8DC', '2026-12-04'),
  (251, 9248, 2, 'ES', 0, 1, 'price not tracked (Amazon)', 'https://www.amazon.es/dp/B0DKTW7SW1', '2026-12-04')
ON CONFLICT(id) DO UPDATE SET product_id = excluded.product_id, retailer_id = excluded.retailer_id, country = excluded.country, merchant_url = excluded.merchant_url, checked_at = excluded.checked_at;
