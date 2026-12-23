package com.rbms.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Shop User - junction table linking Users to Shops with a specific role at the shop level.
 * Ensures that changing attendants does not require replacing the shop's account --
 * the User can be reassigned to the same Shop with a different role.
 */
@Entity
@Table(name = "SHOP_USER")
public class ShopUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_user_id", nullable = false)
    private Integer id;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "shop_id", nullable = false)
    private Integer shopId;

    @Column(name = "role", nullable = false)
    private String role; // MANAGER or EMPLOYEE

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Getters and setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public Integer getShopId() {
        return shopId;
    }

    public void setShopId(Integer shopId) {
        this.shopId = shopId;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}