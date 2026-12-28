package com.rbms.dto;

import com.rbms.entity.Product;
import java.time.LocalDateTime;

/**
 * DTO for product data - includes costPrice for BUSINESS_OWNER role only.
 * This DTO is used when the caller has owner context.
 */
public class ProductOwnerDto extends ProductDto {

    public ProductOwnerDto(Product product) {
        super(product, true); // Always include costPrice for owner context
    }

    public ProductOwnerDto() {
        super(); // costPrice will be null if not initialized with a Product
    }
}