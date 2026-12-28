package com.rbms.dto;

/**
 * CurrentStockDto for API responses - shop stock status.
 * cost_price and min_selling_price are visible only to BUSINESS_OWNER;
 * other roles see masked/omitted values.
 */
public class CurrentStockDto {
    private Integer stockId;
    private Integer businessId;
    private Integer shopId;
    private Integer productId;
    private Integer variationId;
    private Integer quantity;
    private java.time.Instant lastUpdated;

    // Default constructor
    public CurrentStockDto() {}

    public CurrentStockDto(Integer stockId, Integer businessId, Integer shopId,
                           Integer productId, Integer variationId, Integer quantity,
                           java.time.Instant lastUpdated) {
        this.stockId = stockId;
        this.businessId = businessId;
        this.shopId = shopId;
        this.productId = productId;
        this.variationId = variationId;
        this.quantity = quantity;
        this.lastUpdated = lastUpdated;
    }

    public Integer getStockId() { return stockId; }
    public void setStockId(Integer stockId) { this.stockId = stockId; }
    public Integer getBusinessId() { return businessId; }
    public void setBusinessId(Integer businessId) { this.businessId = businessId; }
    public Integer getShopId() { return shopId; }
    public void setShopId(Integer shopId) { this.shopId = shopId; }
    public Integer getProductId() { return productId; }
    public void setProductId(Integer productId) { this.productId = productId; }
    public Integer getVariationId() { return variationId; }
    public void setVariationId(Integer variationId) { this.variationId = variationId; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public java.time.Instant getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(java.time.Instant lastUpdated) { this.lastUpdated = lastUpdated; }
}