package com.rbms.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Shop entity representing a shop within a business.
 * Each shop belongs to exactly one business.
 * Maintains independent inventory and sales records.
 * The manager role is assigned via the SHOP_USER junction table.
 */
@Entity
@Table(name = "SHOP")
public class Shop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_id", nullable = false)
    private Integer shopId;

    @Column(name = "business_id", nullable = false)
    private Integer businessId;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "timezone", nullable = false, length = 50)
    private String timezone;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Getters and setters

    public Shop() {}

    public Shop(Integer shopId, Integer businessId, String name, String timezone, LocalDateTime createdAt) {
        this.shopId = shopId;
        this.businessId = businessId;
        this.name = name;
        this.timezone = timezone;
        this.createdAt = createdAt;
    }

    public Integer getShopId() {
        return shopId;
    }

    public void setShopId(Integer shopId) {
        this.shopId = shopId;
    }

    public Integer getBusinessId() {
        return businessId;
    }

    public void setBusinessId(Integer businessId) {
        this.businessId = businessId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}