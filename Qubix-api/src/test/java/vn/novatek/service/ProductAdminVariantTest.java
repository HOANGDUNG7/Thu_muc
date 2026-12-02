package vn.novatek.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import vn.novatek.common.ApiException;
import vn.novatek.config.AppProperties;
import vn.novatek.dto.AdminDto.BulkVariantRequest;
import vn.novatek.dto.AdminDto.VariantBulkItemRequest;
import vn.novatek.dto.AdminDto.VariantCreateRequest;
import vn.novatek.entity.Product;
import vn.novatek.entity.ProductAttribute;
import vn.novatek.entity.ProductAttributeValue;
import vn.novatek.mapper.ProductMapper;
import vn.novatek.repository.*;
import vn.novatek.security.AuthUser;

class ProductAdminVariantTest {
    @Test
    void bulkRejectsDuplicateCombinationsBeforePersistingAnyVariant() {
        Product product = new Product();
        ProductAttribute attribute = new ProductAttribute();
        attribute.setId(5L);
        attribute.setProduct(product);
        attribute.setCode("storage");
        attribute.setName("Storage");
        ProductAttributeValue value = new ProductAttributeValue();
        value.setId(12L);
        value.setAttribute(attribute);
        value.setValue("1 TB");
        attribute.getValues().add(value);
        product.getAttributes().add(attribute);

        ProductRepository products = mock(ProductRepository.class);
        ProductVariantRepository variants = mock(ProductVariantRepository.class);
        InventoryService inventory = mock(InventoryService.class);
        when(products.findById(1L)).thenReturn(Optional.of(product));
        ProductAttributeService attributes = new ProductAttributeService(mock(FileStorageService.class));
        ProductAdminService service = new ProductAdminService(
                products, variants, mock(CategoryRepository.class), mock(BrandRepository.class),
                mock(StockMovementRepository.class), mock(OrderItemRepository.class), mock(CartItemRepository.class),
                inventory, mock(ProductSyncService.class), attributes, mock(FileStorageService.class),
                mock(ProductMapper.class), mock(AppProperties.class));

        VariantBulkItemRequest first = new VariantBulkItemRequest("SKU-1", List.of(12L), 100L, null, 2, null);
        VariantBulkItemRequest duplicate = new VariantBulkItemRequest("SKU-2", List.of(12L), 100L, null, 3, null);

        assertThrows(ApiException.class, () -> service.bulkAddVariants(1L,
                new BulkVariantRequest(List.of(first, duplicate)), null));
        assertTrue(product.getVariants().isEmpty());
        verify(variants, never()).flush();
        verify(inventory, never()).recordInit(any(), any());
    }

    @Test
    void rejectsInvalidPricePromoPriceAndMalformedSkuWhileNormalizingValidSku() {
        Product product = new Product();
        ProductRepository products = mock(ProductRepository.class);
        ProductVariantRepository variants = mock(ProductVariantRepository.class);
        when(products.findById(1L)).thenReturn(Optional.of(product));
        when(variants.existsBySkuIgnoreCaseAndIdNot(any(), any())).thenReturn(false);

        ProductAdminService service = new ProductAdminService(
                products, variants, mock(CategoryRepository.class), mock(BrandRepository.class),
                mock(StockMovementRepository.class), mock(OrderItemRepository.class), mock(CartItemRepository.class),
                mock(InventoryService.class), mock(ProductSyncService.class),
                new ProductAttributeService(mock(FileStorageService.class)), mock(FileStorageService.class),
                mock(ProductMapper.class), mock(AppProperties.class));
        AuthUser admin = new AuthUser(1L, "admin@qubix.vn", "Admin", vn.novatek.enums.Role.ADMIN);

        // Chuẩn hóa SKU hợp lệ (trim + viết hoa)
        assertEquals("QBX-LAP-LEN-LOQ15-BLK",
                ProductAdminService.normalizeAndValidateSku("  qbx-lap-len-loq15-blk  "));

        // Chặn SKU có khoảng trắng / dấu tiếng Việt / quá ngắn
        ApiException spaceSku = assertThrows(ApiException.class, () -> service.addVariant(1L,
                new VariantCreateRequest("QBX LAP 01", null, null, null, 20_000_000L, null, 2, null, null, null, null), admin));
        assertTrue(spaceSku.getStatus().is4xxClientError());
        assertTrue(spaceSku.getErrors().containsKey("sku"));

        ApiException accentedSku = assertThrows(ApiException.class, () -> service.addVariant(1L,
                new VariantCreateRequest("QBX-ĐEN-01", null, null, null, 20_000_000L, null, 2, null, null, null, null), admin));
        assertTrue(accentedSku.getStatus().is4xxClientError());
        assertTrue(accentedSku.getErrors().containsKey("sku"));

        ApiException shortSku = assertThrows(ApiException.class, () -> service.addVariant(1L,
                new VariantCreateRequest("AB", null, null, null, 20_000_000L, null, 2, null, null, null, null), admin));
        assertTrue(shortSku.getStatus().is4xxClientError());
        assertTrue(shortSku.getErrors().containsKey("sku"));

        // Chặn giá niêm yết <= 0
        ApiException zeroPrice = assertThrows(ApiException.class, () -> service.addVariant(1L,
                new VariantCreateRequest("QBX-LAP-LEN-LOQ15-BLK", null, null, null, 0L, null, 2, null, null, null, null), admin));
        assertTrue(zeroPrice.getStatus().is4xxClientError());
        assertTrue(zeroPrice.getErrors().containsKey("price"));

        // Chặn giá gốc (niêm yết) <= giá khuyến mãi (promoPrice >= price)
        ApiException badPromoEqual = assertThrows(ApiException.class, () -> service.addVariant(1L,
                new VariantCreateRequest("QBX-LAP-LEN-LOQ15-BLK", null, null, null, 15_000_000L, 15_000_000L, 2, null, null, null, null), admin));
        assertTrue(badPromoEqual.getStatus().is4xxClientError());
        assertTrue(badPromoEqual.getErrors().containsKey("promoPrice"));

        ApiException badPromoHigher = assertThrows(ApiException.class, () -> service.addVariant(1L,
                new VariantCreateRequest("QBX-LAP-LEN-LOQ15-BLK", null, null, null, 15_000_000L, 18_000_000L, 2, null, null, null, null), admin));
        assertTrue(badPromoHigher.getStatus().is4xxClientError());
        assertTrue(badPromoHigher.getErrors().containsKey("promoPrice"));
    }

    @Test
    void updateProductNormalizesCustomSlugSyncsOrderItemsAndRejectsDuplicates() {
        Product product = new Product();
        product.setId(25L);
        product.setName("Laptop Acer Predator");
        product.setSlug("tidyo-cable-box");
        vn.novatek.entity.Category cat = new vn.novatek.entity.Category();
        cat.setId(2L);
        vn.novatek.entity.Brand brand = new vn.novatek.entity.Brand();
        brand.setId(3L);
        brand.setStatus(vn.novatek.enums.CatalogStatus.ACTIVE);
        product.setCategory(cat);
        product.setBrand(brand);

        ProductRepository products = mock(ProductRepository.class);
        CategoryRepository categories = mock(CategoryRepository.class);
        BrandRepository brands = mock(BrandRepository.class);
        OrderItemRepository orderItems = mock(OrderItemRepository.class);
        when(products.findById(25L)).thenReturn(Optional.of(product));
        when(categories.findById(2L)).thenReturn(Optional.of(cat));
        when(brands.findById(3L)).thenReturn(Optional.of(brand));
        when(products.existsBySlugAndIdNot("laptop-acer-predator", 25L)).thenReturn(false);
        when(products.existsBySlugAndIdNot("trung-slug", 25L)).thenReturn(true);

        ProductAdminService service = new ProductAdminService(
                products, mock(ProductVariantRepository.class), categories, brands,
                mock(StockMovementRepository.class), orderItems, mock(CartItemRepository.class),
                mock(InventoryService.class), mock(ProductSyncService.class),
                new ProductAttributeService(mock(FileStorageService.class)), mock(FileStorageService.class),
                mock(ProductMapper.class), mock(AppProperties.class));
        AuthUser admin = new AuthUser(1L, "admin@qubix.vn", "Admin", vn.novatek.enums.Role.ADMIN);

        service.update(25L, new vn.novatek.dto.AdminDto.ProductUpdateRequest(
                "Laptop Acer Predator", 2L, 3L, null, List.of(), 0, false, "  Laptop Acer Predator  "), admin);
        assertEquals("laptop-acer-predator", product.getSlug());
        verify(orderItems).updateProductSlug(25L, "laptop-acer-predator");

        ApiException dup = assertThrows(ApiException.class, () -> service.update(25L,
                new vn.novatek.dto.AdminDto.ProductUpdateRequest(
                        "Laptop Acer Predator", 2L, 3L, null, List.of(), 0, false, "trung-slug"), admin));
        assertTrue(dup.getErrors().containsKey("slug"));
    }
}
