package com.rbms.repository;

import com.rbms.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

/**
 * Repository for Shop entity with tenant isolation.
 */
public interface ShopRepository extends JpaRepository<Shop, Integer> {

    /**
     * Find shop by ID.
     */
    Optional<Shop> findById(Integer shopId);

    /**
     * Find shops by business ID.
     */
    @Query("SELECT s FROM Shop s WHERE s.businessId = :businessId")
    List<Shop> findByBusinessId(@Param("businessId") Integer businessId);
}