-- Goal finder: point three offers at the shop page for the visitor's own country (2026-12-24). Idempotent.
-- 20018/20019 Myprotein KSM-66: was myprotein.at. 20008 Solgar Rhodiola DE: was the Spanish-language page of the same shop.
-- Retailer 1027 is new. Price 0 = not tracked.
INSERT OR IGNORE INTO retailers (id, name, network, active) VALUES (1027, 'de.myprotein.com', 'direct', 1);
UPDATE offers SET retailer_id = 1020, merchant_url = 'https://www.myprotein.es/p/myvitamins-ashwagandha-ksm66-capsules/12335319/', checked_at = '2026-12-24' WHERE id = 20018 AND product_id = 5013 AND country = 'ES';
UPDATE offers SET retailer_id = 1027, merchant_url = 'https://de.myprotein.com/p/sporternahrung/ksm-66-ashwagandha-kapseln/12883259/', checked_at = '2026-12-24' WHERE id = 20019 AND product_id = 5013 AND country = 'DE';
UPDATE offers SET merchant_url = 'https://www.soin-et-nature.com/de/5930-60-pflanzliche-kapseln-rhodiola-solgar.html', checked_at = '2026-12-24' WHERE id = 20008 AND product_id = 5005 AND country = 'DE';
