package com.rbms.repository;

import com.rbms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

/**
 * Repository for User entity with tenant isolation.
 */
public interface UserRepository extends JpaRepository<User, Integer> {

    /**
     * Find user by ID.
     */
    Optional<User> findById(Integer userId);

    /**
     * Find user by username.
     */
    Optional<User> findByUsername(String username);

    /**
     * Find users by business ID.
     */
    @Query("SELECT u FROM User u WHERE u.businessId = :businessId")
    List<User> findByBusinessId(@Param("businessId") Integer businessId);

    /**
     * Find users by shop ID.
     */
    @Query("SELECT u FROM User u WHERE u.shopId = :shopId")
    List<User> findByShopId(@Param("shopId") Integer shopId);
}