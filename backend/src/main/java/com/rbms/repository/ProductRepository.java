package com.rbms.repository;

import com.rbms.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

/** Repository for Product entity with business_id filtering. */
public interface ProductRepository extends JpaRepository<Product, Integer> {

    /** Find products by business ID (tenant isolation). */
    @Query("SELECT p FROM Product p WHERE p.businessId = :businessId")
    List<Product> findByBusinessId(@Param("businessId") Integer businessId);

    /** Find product by ID and business ID (ensures tenant isolation). */
    @Query("SELECT p FROM Product p WHERE p.productId = :productId AND p.businessId = :businessId")
    Product findByProductIdAndBusinessId(@Param("productId") Integer productId, @Param("businessId") Integer businessId);

    /** Check if a product with the given name exists in a business. */
    @Query("SELECT COUNT(p) > 0 FROM Product p WHERE p.businessId = :businessId AND p.name = :name")
    boolean existsByBusinessIdAndName(@Param("businessId") Integer businessId, @Param("name") String name);
}