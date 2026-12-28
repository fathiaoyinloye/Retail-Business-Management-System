package com.rbms.dto;

/** Request DTO for recording a stock movement. */
public class StockMovementRequest {
    public Integer shopId;
    public Integer productId;
    public Integer variationId;
    public Integer deltaQuantity;
    public String reason;
    public Integer userId;

    // Default constructor
    public StockMovementRequest() {}
}