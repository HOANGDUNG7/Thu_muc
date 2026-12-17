-- 1. Đồng bộ lại rating_avg và review_count cho toàn bộ sản phẩm từ bảng product_reviews thực tế
-- (khắc phục dữ liệu rating_avg cũ còn sót sau khi V18 xóa các đánh giá demo).
UPDATE products p
LEFT JOIN (
    SELECT
        product_id,
        COUNT(*) AS cnt,
        ROUND(AVG(rating), 2) AS avg_rating
    FROM product_reviews
    GROUP BY product_id
) r ON r.product_id = p.id
SET
    p.review_count = COALESCE(r.cnt, 0),
    p.rating_avg = COALESCE(r.avg_rating, 0);

-- 2. Đồng bộ lại slug cho các thương hiệu từng được đổi tên từ dữ liệu mẫu cũ
-- (novatek, keyra, norden, tidyo, lumio -> vd: Apple -> apple, Asus -> asus).
CREATE TEMPORARY TABLE tmp_brand_slugs AS
SELECT
    b.id,
    LEFT(TRIM(BOTH '-' FROM REGEXP_REPLACE(LOWER(b.name_search), '[^a-z0-9]+', '-')), 100) AS base_slug
FROM brands b
WHERE b.slug REGEXP '^(novatek|keyra|norden|tidyo|lumio)(-[0-9]+)?$'
  AND b.name_search IS NOT NULL
  AND TRIM(b.name_search) <> '';

CREATE TEMPORARY TABLE tmp_existing_brand_slugs AS
SELECT slug
FROM brands
WHERE slug NOT REGEXP '^(novatek|keyra|norden|tidyo|lumio)(-[0-9]+)?$';

CREATE TEMPORARY TABLE tmp_dup_brand_slugs AS
SELECT base_slug
FROM tmp_brand_slugs
GROUP BY base_slug
HAVING COUNT(*) > 1;

UPDATE brands b
INNER JOIN tmp_brand_slugs t ON t.id = b.id
SET b.slug = CASE
    WHEN t.base_slug = '' THEN CONCAT('thuong-hieu-', b.id)
    WHEN t.base_slug IN (SELECT slug FROM tmp_existing_brand_slugs)
         OR t.base_slug IN (SELECT base_slug FROM tmp_dup_brand_slugs)
    THEN CONCAT(t.base_slug, '-', b.id)
    ELSE t.base_slug
END;

DROP TEMPORARY TABLE IF EXISTS tmp_dup_brand_slugs;
DROP TEMPORARY TABLE IF EXISTS tmp_existing_brand_slugs;
DROP TEMPORARY TABLE IF EXISTS tmp_brand_slugs;

-- 3. Đồng bộ lại cột suy ra min_price, min_list_price, in_stock của products từ các phiên bản ACTIVE
-- để bộ lọc khoảng giá (minPrice / maxPrice) luôn khớp tuyệt đối với giá hiển thị.
CREATE TEMPORARY TABLE tmp_cheapest_variants AS
SELECT
    v.product_id,
    CASE WHEN v.promo_price IS NOT NULL AND v.promo_price > 0 AND v.promo_price < v.price THEN v.promo_price ELSE v.price END AS eff_price,
    CASE WHEN v.promo_price IS NOT NULL AND v.promo_price > 0 AND v.promo_price < v.price THEN v.price ELSE NULL END AS list_price,
    ROW_NUMBER() OVER (
        PARTITION BY v.product_id
        ORDER BY (CASE WHEN v.promo_price IS NOT NULL AND v.promo_price > 0 AND v.promo_price < v.price THEN v.promo_price ELSE v.price END) ASC, v.id ASC
    ) AS rn
FROM product_variants v
WHERE v.status = 'ACTIVE';

CREATE TEMPORARY TABLE tmp_stock_summary AS
SELECT
    v.product_id,
    MAX(CASE WHEN v.stock > 0 THEN 1 ELSE 0 END) AS has_stock
FROM product_variants v
WHERE v.status = 'ACTIVE'
GROUP BY v.product_id;

UPDATE products p
LEFT JOIN tmp_cheapest_variants cv ON cv.product_id = p.id AND cv.rn = 1
LEFT JOIN tmp_stock_summary ss ON ss.product_id = p.id
SET
    p.min_price = cv.eff_price,
    p.min_list_price = cv.list_price,
    p.in_stock = COALESCE(ss.has_stock, 0);

DROP TEMPORARY TABLE IF EXISTS tmp_stock_summary;
DROP TEMPORARY TABLE IF EXISTS tmp_cheapest_variants;
