package vn.novatek.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import vn.novatek.enums.CatalogStatus;

public final class CartDto {
    private CartDto() {}

    public record CartItemRequest(
            @NotNull(message = "Thiếu mã phiên bản.") Long variantId,
            @NotNull(message = "Thiếu số lượng.") @Min(value = 1, message = "Số lượng tối thiểu là 1.") Integer quantity) {}

    public record ValidateRequest(
            @NotNull(message = "Danh sách giỏ hàng không hợp lệ.")
            @Size(max = 100, message = "Giỏ hàng tối đa 100 dòng sản phẩm.")
            @Valid List<@Valid CartItemRequest> items) {}

    public record QuantityRequest(@NotNull(message = "Thiếu số lượng.") @Min(value = 0, message = "Số lượng không hợp lệ.") Integer quantity) {}

    public record CartLine(Long variantId, int quantity, String productSlug, String productName, String variantName,
                           String colorName, String colorHex, String sku, String imageUrl, String categorySlug,
                           long unitPrice, Long listPrice, int stock, CatalogStatus status, boolean available) {}

    public record CartResponse(List<CartLine> items) {}
}
