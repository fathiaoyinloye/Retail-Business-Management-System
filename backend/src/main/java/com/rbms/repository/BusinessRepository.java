package com.rbms.repository;

import com.rbms.entity.Business;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

/**
 * Repository for Business entity with tenant isolation.
 */
public interface BusinessRepository extends JpaRepository<Business, Integer> {

    /**
     * Find business by ID.
     */
    Optional<Business> findById(Integer businessId);

    /**
     * Find businesses by owner user ID.
     */
    @Query("SELECT b FROM Business b WHERE b.ownerId = :ownerId")
    List<Business> findByOwnerId(@Param("ownerId") Integer ownerId);
}