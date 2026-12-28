package com.rbms.repository;

import com.rbms.entity.ProductVariation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

/** Repository for ProductVariation entity with business_id and product_id filtering. */
public interface ProductVariationRepository extends JpaRepository<ProductVariation, Integer> {

    /** Find variations by business ID (tenant isolation). */
    @Query("SELECT pv FROM ProductVariation pv WHERE pv.businessId = :businessId")
    List<ProductVariation> findByBusinessId(@Param("businessId") Integer businessId);

    /** Find variations by business ID and product ID. */
    @Query("SELECT pv FROM ProductVariation pv WHERE pv.businessId = :businessId AND pv.productId = :productId")
    List<ProductVariation> findByBusinessIdAndProductId(@Param("businessId") Integer businessId, @Param("productId") Integer productId);

    /** Find variation by ID, business ID, and product ID (ensures tenant isolation). */
    @Query("SELECT pv FROM ProductVariation pv WHERE pv.variationId = :variationId AND pv.businessId = :businessId AND pv.productId = :productId")
    ProductVariation findByVariationIdAndBusinessAndProduct(@Param("variationId") Integer variationId,
                                                              @Param("businessId") Integer businessId,
                                                              @Param("productId") Integer productId);
}