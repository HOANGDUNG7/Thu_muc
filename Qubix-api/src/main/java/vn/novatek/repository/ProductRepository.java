package vn.novatek.repository;

import java.util.List;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import vn.novatek.entity.Product;
import vn.novatek.enums.CatalogStatus;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    boolean existsByBrandId(Long brandId);

    boolean existsByBrandIdAndStatus(Long brandId, CatalogStatus status);

    /** Số sản phẩm thuộc danh mục hoặc các danh mục con của nó. */
    @Query("select count(p) from Product p where p.category.id = :id or p.category.parent.id = :id")
    long countInBranch(@Param("id") Long id);

    long countByCategoryId(Long categoryId);

    @Query("select p from Product p where p.category.id = :catId and p.id <> :id")
    List<Product> findSameCategory(@Param("catId") Long catId, @Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);

    /** Đếm số sản phẩm đang hiển thị theo từng thương hiệu trong 1 truy vấn GROUP BY (tránh N+1 tại /api/brands). */
    @Query("""
            select p.brand.id, count(p)
            from Product p
            join p.category c
            left join c.parent parent
            where p.status = :active
              and p.minPrice is not null
              and c.status = :active
              and (parent is null or parent.status = :active)
              and (:category is null or c.slug = :category or parent.slug = :category)
            group by p.brand.id
            """)
    List<Object[]> countVisibleByBrand(@Param("active") CatalogStatus active, @Param("category") String category);

    /** Đếm tổng sản phẩm (mọi trạng thái) theo từng thương hiệu trong 1 truy vấn cho trang Quản trị. */
    @Query("select p.brand.id, count(p) from Product p group by p.brand.id")
    List<Object[]> countAllByBrand();

    /** Đếm tổng sản phẩm (mọi trạng thái) theo từng danh mục trong 1 truy vấn cho trang Quản trị. */
    @Query("select p.category.id, count(p) from Product p group by p.category.id")
    List<Object[]> countAllByCategory();
}
