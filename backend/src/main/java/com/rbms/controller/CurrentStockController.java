package com.rbms.controller;

import com.rbms.dto.CurrentStockDto;
import com.rbms.dto.StockMovementDto;
import com.rbms.service.CurrentStockService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Collections;

@RestController
@RequestMapping("/api/current-stock")
public class CurrentStockController {

    @Autowired
    private CurrentStockService currentStockService;

    /** Get current stock for a shop (tenant isolation). */
    @GetMapping
    public ResponseEntity<List<CurrentStockDto>> getCurrentStockByShop(
            @RequestParam(name = "shopId", required = false) Integer shopId,
            @RequestParam(name = "businessId", required = false) Integer businessId,
            @RequestParam(name = "productId", required = false) Integer productId,
            @RequestParam(name = "variationId", required = false) Integer variationId) {

        List<CurrentStockDto> result;
        if (shopId != null) {
            result = currentStockService.getCurrentStockByShop(shopId);
        } else if (businessId != null) {
            result = currentStockService.getCurrentStockByBusiness(businessId);
        } else if (productId != null) {
            // Get current stock for product across shops
            result = currentStockService.getCurrentStockByBusiness(productId);
        } else {
            result = List.of();
        }
        return ResponseEntity.ok(result);
    }

    /** Get current stock by shop and product. */
    @GetMapping("/shop/{shopId}/product/{productId}")
    public ResponseEntity<CurrentStockDto> getCurrentStockByShopAndProduct(
            @PathVariable Integer shopId,
            @PathVariable Integer productId) {
        CurrentStockDto dto = currentStockService.getCurrentStockByShopAndProduct(shopId, productId);
        return ResponseEntity.ok(dto);
    }

    /** Create opening stock entry for a shop and product/variation.
     *  Creates corresponding STOCK_MOVEMENT with reason=OPENING_INVENTORY
     *  and updates CURRENT_STOCK quantity within the same transaction.
     */
    @PostMapping("/opening")
    public ResponseEntity<CurrentStockDto> createOpeningStock(
            @RequestParam Integer shopId,
            @RequestParam Integer productId,
            @RequestParam(required = false) Integer variationId,
            @RequestParam Integer quantity,
            @RequestParam Integer userId) {

        CurrentStockDto dto = currentStockService.createOpeningStock(shopId, productId, variationId, quantity, userId);
        return ResponseEntity.ok(dto);
    }
}