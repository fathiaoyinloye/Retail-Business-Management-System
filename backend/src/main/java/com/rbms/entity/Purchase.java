package com.rbms.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * PURCHASE: Records when goods have arrived at a shop.
 * Each purchase is linked to a shop and business.
 * total_cost is restricted to BUSINESS_OWNER visibility.
 * One purchase can contain multiple purchase items (for different variations).
 */
@Entity
@Table(name = "PURCHASE")
public class Purchase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "purchase_id", nullable = false)
    private Integer purchaseId;

    @Column(name = "shop_id", nullable = false)
    private Integer shopId;

    @Column(name = "supplier_name", nullable = false, length = 255)
    private String supplierName;

    @Column(name = "total_cost", nullable = false, precision = 19, scale = 4)
    private BigDecimal totalCost;

    @Column(name = "business_id", nullable = false)
    private Integer businessId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    // Default constructor
    public Purchase() {}

    public Purchase(Integer purchaseId, Integer shopId, String supplierName,
                    BigDecimal totalCost, Integer businessId, Instant createdAt) {
        this.purchaseId = purchaseId;
        this.shopId = shopId;
        this.supplierName = supplierName;
        this.totalCost = totalCost;
        this.businessId = businessId;
        this.createdAt = createdAt;
    }

    public Integer getPurchaseId() {
        return purchaseId;
    }

    public void setPurchaseId(Integer purchaseId) {
        this.purchaseId = purchaseId;
    }

    public Integer getShopId() {
        return shopId;
    }

    public void setShopId(Integer shopId) {
        this.shopId = shopId;
    }

    public String getSupplierName() {
        return supplierName;
    }

    public void setSupplierName(String supplierName) {
        this.supplierName = supplierName;
    }

    public BigDecimal getTotalCost() {
        return totalCost;
    }

    public void setTotalCost(BigDecimal totalCost) {
        this.totalCost = totalCost;
    }

    public Integer getBusinessId() {
        return businessId;
    }

    public void setBusinessId(Integer businessId) {
        this.businessId = businessId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}