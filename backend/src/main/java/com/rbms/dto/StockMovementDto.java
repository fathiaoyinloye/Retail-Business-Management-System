package com.rbms.dto;

/** DTO for stock movement ledger entries. */
public class StockMovementDto {
    private Integer movementId;
    private Integer shopId;
    private Integer productId;
    private Integer variationId;
    private Integer deltaQuantity;
    private String reason;
    private Integer userId;
    private String createdAt;

    // Default constructor
    public StockMovementDto() {}

    public Integer getMovementId() { return movementId; }
    public void setMovementId(Integer movementId) { this.movementId = movementId; }

    public Integer getShopId() { return shopId; }
    public void setShopId(Integer shopId) { this.shopId = shopId; }

    public Integer getProductId() { return productId; }
    public void setProductId(Integer productId) { this.productId = productId; }

    public Integer getVariationId() { return variationId; }
    public void setVariationId(Integer variationId) { this.variationId = variationId; }

    public Integer getDeltaQuantity() { return deltaQuantity; }
    public void setDeltaQuantity(Integer deltaQuantity) { this.deltaQuantity = deltaQuantity; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}