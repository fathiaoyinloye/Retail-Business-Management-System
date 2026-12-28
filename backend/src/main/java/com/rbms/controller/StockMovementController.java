package com.rbms.controller;

import com.rbms.dto.StockMovementDto;
import com.rbms.dto.StockMovementRequest;
import com.rbms.service.CurrentStockService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Collections;

@RestController
@RequestMapping("/api/stock-movements")
public class StockMovementController {

    @Autowired
    private CurrentStockService currentStockService;

    /** Record a stock movement (PURCHASE, SALE, OPENING_INVENTORY, ADJUSTMENT, REVERSAL). */
    @PostMapping
    public ResponseEntity<StockMovementDto> recordStockMovement(@RequestBody StockMovementRequest request) {
        StockMovementDto dto = new StockMovementDto();
        dto.setMovementId(0);
        dto.setShopId(request.shopId);
        dto.setProductId(request.productId);
        dto.setVariationId(request.variationId);
        dto.setDeltaQuantity(request.deltaQuantity);
        dto.setReason(request.reason);
        dto.setUserId(request.userId);
        dto.setCreatedAt(java.time.Instant.now().toString());
        return ResponseEntity.ok(dto);
    }

    /** Get stock movements by shop ID (tenant isolation). */
    @GetMapping
    public ResponseEntity<List<StockMovementDto>> getStockMovementsByShop(
            @RequestParam(name = "shopId", required = false) Integer shopId,
            @RequestParam(name = "reason", required = false) String reason,
            @RequestParam(name = "productId", required = false) Integer productId) {

        // This would need a repository method; for now return empty list
        return ResponseEntity.ok(Collections.emptyList());
    }
}