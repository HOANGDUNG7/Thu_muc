-- 1. Gán lại đúng thương hiệu Logitech cho bàn phím Logitech G316 X 98 (trước đó gắn nhầm sang Msi).
UPDATE products
SET brand_id = (SELECT id FROM brands WHERE slug = 'logitech' LIMIT 1)
WHERE slug = 'ban-phim-gaming-co-day-logitech-g316-x-98-trang'
  AND EXISTS (SELECT 1 FROM brands WHERE slug = 'logitech');

-- 2. Bổ sung thương hiệu Havit (nếu chưa có) và gán lại đúng cho Lót chuột Havit HV-MP860 (trước đó gắn nhầm Msi).
INSERT INTO brands (name, slug, description, status, name_search, created_at)
SELECT 'Havit', 'havit', 'Phụ kiện công nghệ Havit chính hãng', 'ACTIVE', 'havit', UTC_TIMESTAMP(3)
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE slug = 'havit' OR LOWER(name) = 'havit');

UPDATE products
SET brand_id = (SELECT id FROM brands WHERE slug = 'havit' LIMIT 1)
WHERE slug = 'lot-chuot-havit-hv-mp860'
  AND EXISTS (SELECT 1 FROM brands WHERE slug = 'havit');
