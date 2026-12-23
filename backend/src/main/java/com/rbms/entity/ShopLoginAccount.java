package com.rbms.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

/**
 * Shop Login Account - shared login account for a Shop.
 * Used by whichever attendant is currently working.
 * One per shop at the database level (unique constraint on shop_id).
 * Session token is used for API authentication via the shared account.
 */
@Entity
@Table(name = "SHOP_LOGIN_ACCOUNT")
public class ShopLoginAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_login_account_id", nullable = false)
    private Integer id;

    @Column(name = "shop_id", nullable = false, updatable = false)
    private Integer shopId;

    @Column(name = "session_token", length = 255)
    private String sessionToken;

    @Column(name = "last_login_at")
    private LocalDateTime lastLoginAt;

    // Getters and setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getShopId() {
        return shopId;
    }

    public void setShopId(Integer shopId) {
        this.shopId = shopId;
    }

    public String getSessionToken() {
        return sessionToken;
    }

    public void setSessionToken(String sessionToken) {
        this.sessionToken = sessionToken;
    }

    public LocalDateTime getLastLoginAt() {
        return lastLoginAt;
    }

    public void setLastLoginAt(LocalDateTime lastLoginAt) {
        this.lastLoginAt = lastLoginAt;
    }
}