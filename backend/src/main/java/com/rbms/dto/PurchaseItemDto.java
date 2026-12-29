package com.rbms.dto;

import java.math.BigDecimal;

/** DTO for purchase items within a purchase record. */
public class PurchaseItemDto {
    private Integer productId;
    private Integer variationId;
    private Integer quantity;
    private BigDecimal unitCost;

    // Default constructor
    public PurchaseItemDto() {}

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

    public BigDecimal getUnitCost() {
        return unitCost;
    }

    public void setUnitCost(BigDecimal unitCost) {
        this.unitCost = unitCost;
    }
}