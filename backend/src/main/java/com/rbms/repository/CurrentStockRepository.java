package com.rbms.repository;

import com.rbms.entity.CurrentStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

/** Repository for CurrentStock entity with business_id and shop_id filtering. */
public interface CurrentStockRepository extends JpaRepository<CurrentStock, Integer> {

    /** Find current stock by shop ID (tenant isolation). */
    @Query("SELECT cs FROM CurrentStock cs WHERE cs.shopId = :shopId")
    List<CurrentStock> findByShopId(@Param("shopId") Integer shopId);

    /** Find current stock by shop ID and product ID. */
    @Query("SELECT cs FROM CurrentStock cs WHERE cs.shopId = :shopId AND cs.productId = :productId")
    Optional<CurrentStock> findByShopIdAndProductId(@Param("shopId") Integer shopId, @Param("productId") Integer productId);

    /** Find current stock by business ID. */
    @Query("SELECT cs FROM CurrentStock cs WHERE cs.businessId = :businessId")
    List<CurrentStock> findByBusinessId(@Param("businessId") Integer businessId);

    /** Check if current stock entry exists for a shop-product-variation combination. */
    boolean existsByShopIdAndProductIdAndVariationId(Integer shopId, Integer productId, Integer variationId);
}