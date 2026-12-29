package com.rbms.controller;

import com.rbms.dto.ShopVariationPricingDto;
import com.rbms.entity.User;
import com.rbms.service.ShopVariationPricingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/v1/shop-variation-pricing")
public class ShopVariationPricingController {

    @Autowired
    private ShopVariationPricingService pricingService;

    /** Assign/set pricing for a shop variation.
     *  Creates or updates the cost price and minimum selling price for a shop's variation.
     *  Only the business owner can assign pricing.
     */
    @PreAuthorize("hasRole('BUSINESS_OWNER')")
    @PostMapping
    @Transactional
    public ShopVariationPricingDto assignPricing(@RequestParam Integer shopId,
                                                  @RequestParam Integer businessId,
                                                  @RequestParam Integer productId,
                                                  @RequestParam Integer variationId,
                                                  @RequestParam BigDecimal costPrice,
                                                  @RequestParam BigDecimal minSellingPrice,
                                                  @AuthenticationPrincipal User user) {
        return pricingService.assignPricing(shopId, businessId, productId, variationId, costPrice, minSellingPrice);
    }

    /** Get pricing for a shop's variation (tenant isolation). */
    @GetMapping
    public ShopVariationPricingDto getPricing(@RequestParam Integer shopId,
                                              @RequestParam Integer productId,
                                              @RequestParam Integer variationId) {
        return pricingService.getPricing(shopId, productId, variationId);
    }

    /** Get all pricing for a shop. */
    @GetMapping("/shop/{shopId}")
    public List<ShopVariationPricingDto> getPricingByShop(@PathVariable Integer shopId) {
        return pricingService.getPricingByShop(shopId);
    }
}