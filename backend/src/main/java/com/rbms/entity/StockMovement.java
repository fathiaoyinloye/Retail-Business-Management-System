package com.rbms.entity;

import jakarta.persistence.*;
import java.time.Instant;

/**
 * STOCK_MOVEMENT: Append-only ledger recording every stock change.
 * Positive delta_quantity = receipt, negative = sale/adjustment.
 * Every movement attributes the transaction to the attendant who performed it.
 * cost price and minimum selling price information is restricted to BUSINESS_OWNER.
 */
@Entity
@Table(name = "STOCK_MOVEMENT")
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "movement_id", nullable = false)
    private Integer movementId;

    @Column(name = "shop_id", nullable = false)
    private Integer shopId;

    @Column(name = "product_id", nullable = false)
    private Integer productId;

    @Column(name = "variation_id")
    private Integer variationId;

    @Column(name = "delta_quantity", nullable = false)
    private Integer deltaQuantity;

    @Column(name = "reason", nullable = false, length = 20)
    private String reason; // PURCHASE, SALE, OPENING_INVENTORY, ADJUSTMENT, REVERSAL

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "purchase_item_id")
    private Integer purchaseItemId;

    @Column(name = "sale_item_id")
    private Integer saleItemId;

    @Column(name = "opening_stock_entry_id")
    private Integer openingStockEntryId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "business_id", nullable = false)
    private Integer businessId;

    // Default constructor
    public StockMovement() {}

    public StockMovement(Integer movementId, Integer shopId, Integer productId,
                         Integer variationId, Integer deltaQuantity, String reason,
                         Integer userId, Integer purchaseItemId, Integer saleItemId,
                         Integer openingStockEntryId, Instant createdAt, Integer businessId) {
        this.movementId = movementId;
        this.shopId = shopId;
        this.productId = productId;
        this.variationId = variationId;
        this.deltaQuantity = deltaQuantity;
        this.reason = reason;
        this.userId = userId;
        this.purchaseItemId = purchaseItemId;
        this.saleItemId = saleItemId;
        this.openingStockEntryId = openingStockEntryId;
        this.createdAt = createdAt;
        this.businessId = businessId;
    }

    public Integer getMovementId() {
        return movementId;
    }

    public void setMovementId(Integer movementId) {
        this.movementId = movementId;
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

    public Integer getDeltaQuantity() {
        return deltaQuantity;
    }

    public void setDeltaQuantity(Integer deltaQuantity) {
        this.deltaQuantity = deltaQuantity;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public Integer getPurchaseItemId() {
        return purchaseItemId;
    }

    public void setPurchaseItemId(Integer purchaseItemId) {
        this.purchaseItemId = purchaseItemId;
    }

    public Integer getSaleItemId() {
        return saleItemId;
    }

    public void setSaleItemId(Integer saleItemId) {
        this.saleItemId = saleItemId;
    }

    public Integer getOpeningStockEntryId() {
        return openingStockEntryId;
    }

    public void setOpeningStockEntryId(Integer openingStockEntryId) {
        this.openingStockEntryId = openingStockEntryId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Integer getBusinessId() {
        return businessId;
    }

    public void setBusinessId(Integer businessId) {
        this.businessId = businessId;
    }
}