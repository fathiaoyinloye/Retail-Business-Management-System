package com.rbms.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Product entity representing a product within a business.
 * A product belongs to exactly one business and can be carried by multiple shops.
 * Products are shared across shops within a business, but each shop has independent pricing via SHOP_VARIATION_PRICING.
 */
@Entity
@Table(name = "PRODUCT")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "product_id", nullable = false)
    private Integer productId;

    @Column(name = "business_id", nullable = false)
    private Integer businessId;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Default constructor
    public Product() {}

    public Product(Integer productId, Integer businessId, String name, LocalDateTime createdAt) {
        this.productId = productId;
        this.businessId = businessId;
        this.name = name;
        this.createdAt = createdAt;
    }

    public Integer getProductId() {
        return productId;
    }

    public void setProductId(Integer productId) {
        this.productId = productId;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}