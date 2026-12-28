package com.rbms.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.math.BigDecimal;

/**
 * CURRENT_STOCK: Denormalized count of items currently in stock at a shop.
 * Each shop maintains independent stock. Quantity is derived from the
 * stock_movement ledger within the same transaction.
 * Cost price and minimum selling price are visible only to BUSINESS_OWNER.
 */
@Entity
@Table(name = "CURRENT_STOCK")
public class CurrentStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "stock_id", nullable = false)
    private Integer stockId;

    @Column(name = "business_id", nullable = false)
    private Integer businessId;

    @Column(name = "shop_id", nullable = false)
    private Integer shopId;

    @Column(name = "product_id", nullable = false)
    private Integer productId;

    @Column(name = "variation_id")
    private Integer variationId;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "last_updated", nullable = false, updatable = false)
    private Instant lastUpdated;

    // Default constructor
    public CurrentStock() {}

    public CurrentStock(Integer stockId, Integer businessId, Integer shopId,
                        Integer productId, Integer variationId, Integer quantity, Instant lastUpdated) {
        this.stockId = stockId;
        this.businessId = businessId;
        this.shopId = shopId;
        this.productId = productId;
        this.variationId = variationId;
        this.quantity = quantity;
        this.lastUpdated = lastUpdated;
    }

    public Integer getStockId() {
        return stockId;
    }

    public void setStockId(Integer stockId) {
        this.stockId = stockId;
    }

    public Integer getBusinessId() {
        return businessId;
    }

    public void setBusinessId(Integer businessId) {
        this.businessId = businessId;
    }

    public Integer getShopId() {
        return shopId;
    }

    public void setShopId(Integer shopId) {
        this.shopId = shopId;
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

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Instant getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(Instant lastUpdated) {
        this.lastUpdated = lastUpdated;
    }
}