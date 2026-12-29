package com.rbms.repository;

import com.rbms.entity.ShopVariationPricing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

/** Repository for ShopVariationPricing entity with business_id and shop_id filtering. */
public interface ShopVariationPricingRepository extends JpaRepository<ShopVariationPricing, Integer> {

    /** Find pricing by shop ID and product/variation (tenant isolation). */
    @Query("SELECT svp FROM ShopVariationPricing svp WHERE svp.shopId = :shopId AND svp.productId = :productId AND svp.variationId = :variationId")
    Optional<ShopVariationPricing> findByShopIdAndProductAndVariation(@Param("shopId") Integer shopId,
                                                                      @Param("productId") Integer productId,
                                                                      @Param("variationId") Integer variationId);

    /** Find pricing by business ID and shop ID. */
    @Query("SELECT svp FROM ShopVariationPricing svp WHERE svp.businessId = :businessId AND svp.shopId = :shopId")
    List<ShopVariationPricing> findByBusinessIdAndShopId(@Param("businessId") Integer businessId, @Param("shopId") Integer shopId);

    /** Check if pricing exists for a shop-variation combination. */
    boolean existsByShopIdAndProductIdAndVariationId(Integer shopId, Integer productId, Integer variationId);

    /** Find pricing by business ID (tenant isolation). */
    @Query("SELECT svp FROM ShopVariationPricing svp WHERE svp.businessId = :businessId")
    List<ShopVariationPricing> findByBusinessId(@Param("businessId") Integer businessId);
}