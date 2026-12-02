package vn.novatek.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.novatek.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    boolean existsByProductId(Long productId);

    boolean existsByVariantId(Long variantId);

    @Modifying
    @Query("update OrderItem oi set oi.productSlug = :slug where oi.productId = :productId")
    int updateProductSlug(@Param("productId") Long productId, @Param("slug") String slug);
}
