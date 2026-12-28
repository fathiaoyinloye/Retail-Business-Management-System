package com.rbms.dto;

/**
 * ProductVariationDto for API responses - variation details.
 * dimension_type and dimension_value describe the variation (e.g., SIZE=Large, COLOR=Red).
 */
public class ProductVariationDto {
    private Integer variationId;
    private Integer productId;
    private Integer businessId;
    private String dimensionType;
    private String dimensionValue;
    private java.time.LocalDateTime createdAt;

    // Default constructor
    public ProductVariationDto() {}

    public ProductVariationDto(Integer variationId, Integer productId, Integer businessId,
                               String dimensionType, String dimensionValue, java.time.LocalDateTime createdAt) {
        this.variationId = variationId;
        this.productId = productId;
        this.businessId = businessId;
        this.dimensionType = dimensionType;
        this.dimensionValue = dimensionValue;
        this.createdAt = createdAt;
    }

    public Integer getVariationId() { return variationId; }
    public void setVariationId(Integer variationId) { this.variationId = variationId; }
    public Integer getProductId() { return productId; }
    public void setProductId(Integer productId) { this.productId = productId; }
    public Integer getBusinessId() { return businessId; }
    public void setBusinessId(Integer businessId) { this.businessId = businessId; }
    public String getDimensionType() { return dimensionType; }
    public void setDimensionType(String dimensionType) { this.dimensionType = dimensionType; }
    public String getDimensionValue() { return dimensionValue; }
    public void setDimensionValue(String dimensionValue) { this.dimensionValue = dimensionValue; }
    public java.time.LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDateTime createdAt) { this.createdAt = createdAt; }
}