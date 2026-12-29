package com.rbms.repository;

import com.rbms.entity.PurchaseItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

/** Repository for PurchaseItem entity with tenant isolation via business_id/shop_id filtering. */
public interface PurchaseItemRepository extends JpaRepository<PurchaseItem, Integer> {

    /** Find purchase items by purchase ID. */
    @Query("SELECT pi FROM PurchaseItem pi WHERE pi.purchaseId = :purchaseId")
    List<PurchaseItem> findByPurchaseId(@Param("purchaseId") Integer purchaseId);

    /** Find purchase items by shop ID (tenant isolation). */
    @Query("SELECT pi FROM PurchaseItem pi WHERE pi.shopId = :shopId")
    List<PurchaseItem> findByShopId(@Param("shopId") Integer shopId);

    /** Find purchase items by business ID (tenant isolation). */
    @Query("SELECT pi FROM PurchaseItem pi WHERE pi.businessId = :businessId")
    List<PurchaseItem> findByBusinessId(@Param("businessId") Integer businessId);

    /** Find purchase items by shop and product (tenant isolation). */
    @Query("SELECT pi FROM PurchaseItem pi WHERE pi.shopId = :shopId AND pi.productId = :productId")
    List<PurchaseItem> findByShopIdAndProductId(@Param("shopId") Integer shopId,
                                                @Param("productId") Integer productId);
}