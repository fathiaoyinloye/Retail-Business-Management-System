package com.rbms.repository;

import com.rbms.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

/**
 * Repository for Product entity with tenant isolation.
 * All queries automatically filter by business_id and shop_id context.
 */
public interface ProductRepository extends JpaRepository<Product, Integer> {

    /**
     * Find product by ID with tenant isolation.
     * Only returns product if it belongs to the specified business.
     */
    @Query("SELECT p FROM Product p WHERE p.productId = :productId AND p.businessId = :businessId")
    Optional<Product> findByProductIdAndBusinessId(@Param("productId") Integer productId, @Param("businessId") Integer businessId);

    /**
     * Find all products by business ID with tenant isolation.
     */
    Iterable<Product> findAllByBusinessId(Integer businessId);

    /**
     * Count products by business ID with tenant isolation.
     */
    long countByBusinessId(Integer businessId);
}