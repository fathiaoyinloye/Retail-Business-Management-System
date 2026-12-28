package com.rbms.dto;

/**
 * ProductDto for API responses - shared across shops within a business.
 * cost_price is omitted from this DTO; use ProductOwnerDto for owner-only access.
 */
public class ProductDto {
    private Integer productId;
    private Integer businessId;
    private String name;
    private java.time.LocalDateTime createdAt;

    // Default constructor
    public ProductDto() {}

    public ProductDto(Integer productId, Integer businessId, String name, java.time.LocalDateTime createdAt) {
        this.productId = productId;
        this.businessId = businessId;
        this.name = name;
        this.createdAt = createdAt;
    }

    public Integer getProductId() { return productId; }
    public void setProductId(Integer productId) { this.productId = productId; }
    public Integer getBusinessId() { return businessId; }
    public void setBusinessId(Integer businessId) { this.businessId = businessId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public java.time.LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDateTime createdAt) { this.createdAt = createdAt; }
}