-- Đồng bộ lại slug (đường dẫn) cho các sản phẩm thật từng được chỉnh sửa từ dữ liệu mẫu cũ
-- (novatek-*, keyra-*, norden-*, tidyo-*, lumio-*), đồng thời cập nhật link ở order_items và home_content_items.

CREATE TEMPORARY TABLE tmp_slug_candidates AS
SELECT
    p.id,
    p.slug AS old_slug,
    LEFT(TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(p.name_search), '[^a-z0-9]+', '-')), 240) AS base_slug
FROM products p
WHERE p.slug REGEXP '^(novatek|keyra|norden|tidyo|lumio)-'
  AND p.name_search IS NOT NULL
  AND TRIM(p.name_search) <> '';

CREATE TEMPORARY TABLE tmp_existing_clean_slugs AS
SELECT slug
FROM products
WHERE slug NOT REGEXP '^(novatek|keyra|norden|tidyo|lumio)-';

CREATE TEMPORARY TABLE tmp_dup_base_slugs AS
SELECT base_slug
FROM tmp_slug_candidates
GROUP BY base_slug
HAVING COUNT(*) > 1;

CREATE TEMPORARY TABLE tmp_slug_final AS
SELECT
    c.id,
    c.old_slug,
    CASE
        WHEN c.base_slug = '' THEN CONCAT('san-pham-', c.id)
        WHEN c.base_slug IN (SELECT slug FROM tmp_existing_clean_slugs)
             OR c.base_slug IN (SELECT base_slug FROM tmp_dup_base_slugs)
        THEN CONCAT(c.base_slug, '-', c.id)
        ELSE c.base_slug
    END AS new_slug
FROM tmp_slug_candidates c;

UPDATE home_content_items h
INNER JOIN tmp_slug_final f ON h.target_url = CONCAT('/san-pham/', f.old_slug)
SET h.target_url = CONCAT('/san-pham/', f.new_slug);

UPDATE products p
INNER JOIN tmp_slug_final f ON p.id = f.id
SET p.slug = f.new_slug;

UPDATE order_items oi
INNER JOIN products p ON p.id = oi.product_id
SET oi.product_slug = p.slug
WHERE oi.product_slug IS NULL OR oi.product_slug <> p.slug;

DROP TEMPORARY TABLE IF EXISTS tmp_slug_final;
DROP TEMPORARY TABLE IF EXISTS tmp_dup_base_slugs;
DROP TEMPORARY TABLE IF EXISTS tmp_existing_clean_slugs;
DROP TEMPORARY TABLE IF EXISTS tmp_slug_candidates;
