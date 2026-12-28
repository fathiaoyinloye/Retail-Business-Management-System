package com.rbms.repository;

import com.rbms.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

/** Repository for StockMovement entity with tenant isolation. */
public interface StockMovementRepository extends JpaRepository<StockMovement, Integer> {

    /** Find stock movements by shop ID (tenant isolation). */
    @Query("SELECT sm FROM StockMovement sm WHERE sm.shopId = :shopId")
    List<StockMovement> findByShopId(@Param("shopId") Integer shopId);

    /** Find stock movements by business ID. */
    @Query("SELECT sm FROM StockMovement sm WHERE sm.businessId = :businessId")
    List<StockMovement> findByBusinessId(@Param("businessId") Integer businessId);

    /** Find stock movements by reason. */
    @Query("SELECT sm FROM StockMovement sm WHERE sm.reason = :reason")
    List<StockMovement> findByReason(@Param("reason") String reason);

    /** Find stock movements by shop ID and reason. */
    @Query("SELECT sm FROM StockMovement sm WHERE sm.shopId = :shopId AND sm.reason = :reason")
    List<StockMovement> findByShopIdAndReason(@Param("shopId") Integer shopId, @Param("reason") String reason);

    /** Find the latest stock movement for a shop/product/variation. */
    @Query("SELECT sm FROM StockMovement sm WHERE sm.shopId = :shopId AND sm.productId = :productId AND sm.variationId = :variationId ORDER BY sm.createdAt DESC")
    Optional<StockMovement> findLatestByShopIdProductIdAndVariation(@Param("shopId") Integer shopId, @Param("productId") Integer productId, @Param("variationId") Integer variationId);

    /** Check if a stock movement with the given reason exists. */
    boolean existsByShopIdAndReason(Integer shopId, String reason);
}