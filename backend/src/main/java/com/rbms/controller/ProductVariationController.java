package com.rbms.controller;

import com.rbms.dto.ProductVariationDto;
import com.rbms.entity.User;
import com.rbms.service.ProductVariationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/product-variations")
public class ProductVariationController {

    @Autowired
    private ProductVariationService variationService;

    /** Create a new product variation.
     *  Variation belongs to a Product and a Business.
     */
    @PostMapping
    @Transactional
    public ProductVariationDto createVariation(@RequestParam Integer businessId,
                                                @RequestParam Integer productId,
                                                @RequestParam String dimensionType,
                                                @RequestParam String dimensionValue,
                                                @AuthenticationPrincipal User user) {
        return variationService.createVariation(businessId, productId, dimensionType, dimensionValue);
    }

    /** Get all variations for a business (tenant isolation). */
    @GetMapping(params = "!productId")
    public List<ProductVariationDto> getVariationsByBusiness(@RequestParam Integer businessId) {
        return variationService.getVariationsByBusiness(businessId);
    }

    /** Get variations for a product within a business. */
    @GetMapping(params = "productId")
    public List<ProductVariationDto> getVariationsByProduct(@RequestParam Integer businessId,
                                                            @RequestParam Integer productId) {
        return variationService.getVariationsByProduct(businessId, productId);
    }

    /** Get a variation by ID with business and product verification (tenant isolation). */
    @GetMapping("/{variationId}")
    public ProductVariationDto getVariationById(@PathVariable Integer variationId,
                                                 @RequestParam Integer businessId,
                                                 @RequestParam Integer productId) {
        return variationService.getVariationById(variationId, businessId, productId);
    }
}