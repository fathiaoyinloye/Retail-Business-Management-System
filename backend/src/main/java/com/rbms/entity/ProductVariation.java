package com.rbms.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * ProductVariation entity representing a product variation (e.g., size, color, material).
 * A variation belongs to a Product and a Business.
 * Unique constraint: (business_id, product_id, dimension_type, dimension_value) ensures no duplicates.
 */
@Entity
@Table(name = "PRODUCT_VARIATION")
public class ProductVariation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "variation_id", nullable = false)
    private Integer variationId;

    @Column(name = "business_id", nullable = false)
    private Integer businessId;

    @Column(name = "product_id", nullable = false)
    private Integer productId;

    @Column(name = "dimension_type", nullable = false, length = 50)
    private String dimensionType; // e.g. "SIZE", "COLOR", "MATERIAL", "HEIGHT", "TYPE"

    @Column(name = "dimension_value", nullable = false, length = 255)
    private String dimensionValue;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Default constructor
    public ProductVariation() {}

    public ProductVariation(Integer variationId, Integer businessId, Integer productId,
                            String dimensionType, String dimensionValue, LocalDateTime createdAt) {
        this.variationId = variationId;
        this.businessId = businessId;
        this.productId = productId;
        this.dimensionType = dimensionType;
        this.dimensionValue = dimensionValue;
        this.createdAt = createdAt;
    }

    public Integer getVariationId() {
        return variationId;
    }

    public void setVariationId(Integer variationId) {
        this.variationId = variationId;
    }

    public Integer getBusinessId() {
        return businessId;
    }

    public void setBusinessId(Integer businessId) {
        this.businessId = businessId;
    }

    public Integer getProductId() {
        return productId;
    }

    public void setProductId(Integer productId) {
        this.productId = productId;
    }

    public String getDimensionType() {
        return dimensionType;
    }

    public void setDimensionType(String dimensionType) {
        this.dimensionType = dimensionType;
    }

    public String getDimensionValue() {
        return dimensionValue;
    }

    public void setDimensionValue(String dimensionValue) {
        this.dimensionValue = dimensionValue;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}