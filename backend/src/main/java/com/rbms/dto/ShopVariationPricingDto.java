package com.rbms.dto;

/**
 * ShopVariationPricingDto for API responses - shop-specific pricing.
 * This DTO omits cost_price and min_selling_price for non-owner roles.
 * Use ShopVariationPricingOwnerDto for business owner access.
 */
public class ShopVariationPricingDto {
    private Integer shopVariationPricingId;
    private Integer shopId;
    private Integer productId;
    private Integer variationId;
    // cost_price and min_selling_price are omitted for non-owner roles
    // They are included in ShopVariationPricingOwnerDto below

    // Default constructor
    public ShopVariationPricingDto() {}

    public ShopVariationPricingDto(Integer shopVariationPricingId, Integer shopId, Integer productId,
                                    Integer variationId) {
        this.shopVariationPricingId = shopVariationPricingId;
        this.shopId = shopId;
        this.productId = productId;
        this.variationId = variationId;
    }

    public Integer getShopVariationPricingId() { return shopVariationPricingId; }
    public void setShopVariationPricingId(Integer shopVariationPricingId) { this.shopVariationPricingId = shopVariationPricingId; }
    public Integer getShopId() { return shopId; }
    public void setShopId(Integer shopId) { this.shopId = shopId; }
    public Integer getProductId() { return productId; }
    public void setProductId(Integer productId) { this.productId = productId; }
    public Integer getVariationId() { return variationId; }
    public void setVariationId(Integer variationId) { this.variationId = variationId; }
}

/**
 * ShopVariationPricingOwnerDto for business owner access - includes cost_price and min_selling_price.
 * This DTO is used only by authenticated business owners.
 */
class ShopVariationPricingOwnerDto {
    private Integer shopVariationPricingId;
    private Integer shopId;
    private Integer productId;
    private Integer variationId;
    private Double costPrice;
    private Double minSellingPrice;

    // Default constructor
    public ShopVariationPricingOwnerDto() {}

    public ShopVariationPricingOwnerDto(Integer shopVariationPricingId, Integer shopId, Integer productId,
                                         Integer variationId, Double costPrice, Double minSellingPrice) {
        this.shopVariationPricingId = shopVariationPricingId;
        this.shopId = shopId;
        this.productId = productId;
        this.variationId = variationId;
        this.costPrice = costPrice;
        this.minSellingPrice = minSellingPrice;
    }

    public Integer getShopVariationPricingId() { return shopVariationPricingId; }
    public void setShopVariationPricingId(Integer shopVariationPricingId) { this.shopVariationPricingId = shopVariationPricingId; }
    public Integer getShopId() { return shopId; }
    public void setShopId(Integer shopId) { this.shopId = shopId; }
    public Integer getProductId() { return productId; }
    public void setProductId(Integer productId) { this.productId = productId; }
    public Integer getVariationId() { return variationId; }
    public void setVariationId(Integer variationId) { this.variationId = variationId; }
    public Double getCostPrice() { return costPrice; }
    public void setCostPrice(Double costPrice) { this.costPrice = costPrice; }
    public Double getMinSellingPrice() { return minSellingPrice; }
    public void setMinSellingPrice(Double minSellingPrice) { this.minSellingPrice = minSellingPrice; }
}