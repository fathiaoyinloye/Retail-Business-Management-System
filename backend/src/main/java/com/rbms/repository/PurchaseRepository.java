package com.rbms.repository;

import com.rbms.entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

/** Repository for Purchase entity with tenant isolation via business_id/shop_id filtering. */
public interface PurchaseRepository extends JpaRepository<Purchase, Integer> {

    /** Find purchase by shop ID (tenant isolation). */
    @Query("SELECT p FROM Purchase p WHERE p.shopId = :shopId")
    List<Purchase> findByShopId(@Param("shopId") Integer shopId);

    /** Find purchases by business ID (tenant isolation). */
    @Query("SELECT p FROM Purchase p WHERE p.businessId = :businessId")
    List<Purchase> findByBusinessId(@Param("businessId") Integer businessId);

    /** Find purchase by purchase ID. */
    Optional<Purchase> findByPurchaseId(@Param("purchaseId") Integer purchaseId);
}