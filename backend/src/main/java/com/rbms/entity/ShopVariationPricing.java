package com.rbms.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * ShopVariationPricing entity representing shop-specific cost price and minimum selling price per variation.
 * Pricing is independent per shop - each shop configures its own cost price and minimum selling price
 * for each product variation it carries.
 * cost_price and min_selling_price are visible only to BUSINESS_OWNER; other roles see masked/omitted values.
 */
@Entity
@Table(name = "SHOP_VARIATION_PRICING")
public class ShopVariationPricing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shop_variation_pricing_id", nullable = false)
    private Integer shopVariationPricingId;

    @Column(name = "shop_id", nullable = false)
    private Integer shopId;

    @Column(name = "business_id", nullable = false)
    private Integer businessId;

    @Column(name = "product_id", nullable = false)
    private Integer productId;

    @Column(name = "variation_id", nullable = false)
    private Integer variationId;

    @Column(name = "cost_price", nullable = false, precision = 19, scale = 4)
    private Double costPrice; // Using Double for NUMERIC precision; service layer uses BigDecimal

    @Column(name = "min_selling_price", nullable = false, precision = 19, scale = 4)
    private Double minSellingPrice; // Using Double for NUMERIC precision; service layer uses BigDecimal

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Default constructor
    public ShopVariationPricing() {}

    public ShopVariationPricing(Integer shopVariationPricingId, Integer shopId, Integer businessId,
                                Integer productId, Integer variationId, Double costPrice, Double minSellingPrice,
                                LocalDateTime createdAt) {
        this.shopVariationPricingId = shopVariationPricingId;
        this.shopId = shopId;
        this.businessId = businessId;
        this.productId = productId;
        this.variationId = variationId;
        this.costPrice = costPrice;
        this.minSellingPrice = minSellingPrice;
        this.createdAt = createdAt;
    }

    public Integer getShopVariationPricingId() {
        return shopVariationPricingId;
    }

    public void setShopVariationPricingId(Integer shopVariationPricingId) {
        this.shopVariationPricingId = shopVariationPricingId;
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

    public Integer getProductId() {
        return productId;
    }

    public void setProductId(Integer productId) {
        this.productId = productId;
    }

    public Integer getVariationId() {
        return variationId;
    }

    public void setVariationId(Integer variationId) {
        this.variationId = variationId;
    }

    public Double getCostPrice() {
        return costPrice;
    }

    public void setCostPrice(Double costPrice) {
        this.costPrice = costPrice;
    }

    public Double getMinSellingPrice() {
        return minSellingPrice;
    }

    public void setMinSellingPrice(Double minSellingPrice) {
        this.minSellingPrice = minSellingPrice;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}