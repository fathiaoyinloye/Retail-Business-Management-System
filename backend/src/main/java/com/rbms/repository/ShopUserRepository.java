package com.rbms.repository;

import com.rbms.entity.ShopUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

/**
 * Repository for ShopUser entity with shop-level role management.
 */
public interface ShopUserRepository extends JpaRepository<ShopUser, Integer> {

    /**
     * Find SHOP_USER entries by shop ID and role.
     */
    @Query("SELECT su FROM ShopUser su WHERE su.shopId = :shopId AND su.role = :role")
    List<ShopUser> findByShopIdAndRole(@Param("shopId") Integer shopId, @Param("role") String role);

    /**
     * Delete SHOP_USER entries by shop ID.
     */
    void deleteByShopId(Integer shopId);
}