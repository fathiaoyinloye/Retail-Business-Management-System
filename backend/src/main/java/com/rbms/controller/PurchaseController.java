package com.rbms.controller;

import com.rbms.dto.PurchaseDto;
import com.rbms.dto.PurchaseItemDto;
import com.rbms.entity.User;
import com.rbms.service.PurchaseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/v1/purchases")
public class PurchaseController {

    @Autowired
    private PurchaseService purchaseService;

    /** Record a received purchase with multiple items.
     *  This is the main endpoint for goods receiving.
     *  POST /api/v1/purchases?shopId={id}&businessId={id}
     */
    @PostMapping
    public ResponseEntity<PurchaseDto> recordPurchase(@RequestParam Integer shopId,
                                                      @RequestParam Integer businessId,
                                                      @RequestParam String supplierName,
                                                      @RequestParam List<Integer> productIds,
                                                      @RequestParam List<Integer> variationIds,
                                                      @RequestParam List<Integer> quantities,
                                                      @RequestParam List<BigDecimal> unitCosts,
                                                      @AuthenticationPrincipal User user) {
        // Validate lists have the same size
        if (productIds.size() != variationIds.size() ||
            productIds.size() != quantities.size() ||
            productIds.size() != unitCosts.size()) {
            throw new IllegalArgumentException("All item lists must have the same size");
        }

        // Build PurchaseItemDto list
        List<PurchaseItemDto> itemDtos = new ArrayList<>();
        for (int i = 0; i < productIds.size(); i++) {
            PurchaseItemDto itemDto = new PurchaseItemDto();
            itemDto.setProductId(productIds.get(i));
            itemDto.setVariationId(variationIds.get(i));
            itemDto.setQuantity(quantities.get(i));
            itemDto.setUnitCost(unitCosts.get(i));
            itemDtos.add(itemDto);
        }

        PurchaseDto dto = purchaseService.recordPurchase(shopId, businessId, supplierName, itemDtos, user.getUserId());
        return ResponseEntity.ok(dto);
    }

    /** Get purchases by shop ID. */
    @GetMapping
    public ResponseEntity<List<PurchaseDto>> getPurchasesByShop(@RequestParam Integer shopId) {
        List<PurchaseDto> purchases = purchaseService.getPurchasesByShop(shopId);
        return ResponseEntity.ok(purchases);
    }

    /** Get purchases by business ID. */
    @GetMapping("/business")
    public ResponseEntity<List<PurchaseDto>> getPurchasesByBusiness(@RequestParam Integer businessId) {
        List<PurchaseDto> purchases = purchaseService.getPurchasesByBusiness(businessId);
        return ResponseEntity.ok(purchases);
    }
}