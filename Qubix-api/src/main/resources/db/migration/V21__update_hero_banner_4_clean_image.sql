-- Cập nhật trực tiếp ảnh Banner số 4 (id = 19) sang bản ảnh đã xóa sạch chữ mẫu "Logo Here / Typeyourwebsite.com".
UPDATE home_content_items
SET
    image_url = '/uploads/3213b12f-ae2c-4a0e-91d3-a8c62632b215.webp',
    target_url = COALESCE(NULLIF(TRIM(target_url), ''), '/san-pham')
WHERE image_url = '/uploads/e105a0bd-f1e6-4558-b0a6-3135407d2106.jpg';
