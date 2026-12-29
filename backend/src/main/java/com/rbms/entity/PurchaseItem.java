package com.rbms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * PURCHASE_ITEM: Individual items within a purchase.
 * Each purchase item references a product variation and shop.
 * unit_cost is restricted to BUSINESS_OWNER visibility.
 * The business_id must match the purchase's shop's business (consistency requirement).
 */
@Entity
@Table(name = "PURCHASE_ITEM")
public class PurchaseItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "purchase_item_id", nullable = false)
    private Integer purchaseItemId;

    @Column(name = "purchase_id", nullable = false)
    private Integer purchaseId;

    @Column(name = "product_id", nullable = false)
    private Integer productId;

    @Column(name = "variation_id", nullable = false)
    private Integer variationId;

    @Column(name = "shop_id", nullable = false)
    private Integer shopId;

    @Column(name = "business_id", nullable = false)
    private Integer businessId;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "unit_cost", nullable = false, precision = 19, scale = 4)
    private BigDecimal unitCost;

    // Default constructor
    public PurchaseItem() {}

    public PurchaseItem(Integer purchaseItemId, Integer purchaseId, Integer productId,
                        Integer variationId, Integer shopId, Integer businessId,
                        Integer quantity, BigDecimal unitCost) {
        this.purchaseItemId = purchaseItemId;
        this.purchaseId = purchaseId;
        this.productId = productId;
        this.variationId = variationId;
        this.shopId = shopId;
        this.businessId = businessId;
        this.quantity = quantity;
        this.unitCost = unitCost;
    }

    public Integer getPurchaseItemId() {
        return purchaseItemId;
    }

    public void setPurchaseItemId(Integer purchaseItemId) {
        this.purchaseItemId = purchaseItemId;
    }

    public Integer getPurchaseId() {
        return purchaseId;
    }

    public void setPurchaseId(Integer purchaseId) {
        this.purchaseId = purchaseId;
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

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getUnitCost() {
        return unitCost;
    }

    public void setUnitCost(BigDecimal unitCost) {
        this.unitCost = unitCost;
    }
}