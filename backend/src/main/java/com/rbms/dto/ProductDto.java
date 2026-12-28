package com.rbms.dto;

import com.rbms.entity.Product;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * DTO for product data - costPrice is masked to null for non-owner roles.
 * Only BUSINESS_OWNER sees the actual cost price; other roles see null.
 */
public class ProductDto {

    private Integer productId;
    private String name;
    private BigDecimal costPrice; // null for non-owners
    private Integer businessId;
    private LocalDateTime createdAt;

    public ProductDto() {}

    public ProductDto(Product product, boolean includeCostPrice) {
        this.productId = product.getProductId();
        this.name = product.getName();
        this.businessId = product.getBusinessId();
        this.createdAt = product.getCreatedAt();
        // Only include costPrice if explicitly requested (owner context)
        this.costPrice = includeCostPrice ? product.getCostPrice() : null;
    }

    public Integer getProductId() {
        return productId;
    }

    public void setProductId(Integer productId) {
        this.productId = productId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getCostPrice() {
        return costPrice;
    }

    public void setCostPrice(BigDecimal costPrice) {
        this.costPrice = costPrice;
    }

    public Integer getBusinessId() {
        return businessId;
    }

    public void setBusinessId(Integer businessId) {
        this.businessId = businessId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}