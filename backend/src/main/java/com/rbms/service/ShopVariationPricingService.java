package com.rbms.service;

import com.rbms.dto.ShopVariationPricingDto;
import com.rbms.entity.ShopVariationPricing;
import com.rbms.repository.ShopVariationPricingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.math.BigDecimal;

/**
 * ShopVariationPricing service managing shop-specific cost price and minimum selling price per variation.
 * Pricing is independent per shop - each shop configures its own cost price and minimum selling price
 * for each product variation it carries.
 * cost_price and min_selling_price are visible only to BUSINESS_OWNER.
 */
@Service
public class ShopVariationPricingService {

    @Autowired
    private ShopVariationPricingRepository pricingRepository;

    /** Assign/set pricing for a shop variation.
     *  Creates or updates the cost price and minimum selling price for a shop's variation.
     */
    @Transactional
    public ShopVariationPricingDto assignPricing(Integer shopId, Integer businessId,
                                                  Integer productId, Integer variationId,
                                                  BigDecimal costPrice, BigDecimal minSellingPrice) {
        // Check if pricing already exists
        Optional<ShopVariationPricing> existing = pricingRepository.findByShopIdAndProductAndVariation(shopId, productId, variationId);

        ShopVariationPricing pricing;
        if (existing.isPresent()) {
            pricing = existing.get();
        } else {
            pricing = new ShopVariationPricing();
            pricing.setShopId(shopId);
        }

        pricing.setBusinessId(businessId);
        pricing.setProductId(productId);
        pricing.setVariationId(variationId);
        pricing.setCostPrice(costPrice);
        pricing.setMinSellingPrice(minSellingPrice);
        pricing.setCreatedAt(java.time.LocalDateTime.now());

        pricing = pricingRepository.save(pricing);

        ShopVariationPricingDto dto = new ShopVariationPricingDto();
        dto.setShopVariationPricingId(pricing.getShopVariationPricingId());
        dto.setShopId(pricing.getShopId());
        dto.setProductId(pricing.getProductId());
        dto.setVariationId(pricing.getVariationId());
        // cost_price and min_selling_price are NOT included in this DTO for non-owner roles
        return dto;
    }

    /** Get pricing for a shop's variation (tenant isolation). */
    public ShopVariationPricingDto getPricing(Integer shopId, Integer productId, Integer variationId) {
        ShopVariationPricing pricing = pricingRepository.findByShopIdAndProductAndVariation(shopId, productId, variationId)
                .orElseThrow(() -> new IllegalArgumentException("Pricing not found for this variation"));

        ShopVariationPricingDto dto = new ShopVariationPricingDto();
        dto.setShopVariationPricingId(pricing.getShopVariationPricingId());
        dto.setShopId(pricing.getShopId());
        dto.setProductId(pricing.getProductId());
        dto.setVariationId(pricing.getVariationId());
        return dto;
    }

    /** Get all pricing for a shop. */
    public List<ShopVariationPricingDto> getPricingByShop(Integer shopId) {
        List<ShopVariationPricing> pricings = pricingRepository.findByBusinessIdAndShopId(shopId, shopId);
        return pricings.stream()
                .map(p -> {
                    ShopVariationPricingDto dto = new ShopVariationPricingDto();
                    dto.setShopVariationPricingId(p.getShopVariationPricingId());
                    dto.setShopId(p.getShopId());
                    dto.setProductId(p.getProductId());
                    dto.setVariationId(p.getVariationId());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /** Get all pricing for a business across all shops. */
    public List<ShopVariationPricingDto> getPricingByBusiness(Integer businessId) {
        List<ShopVariationPricing> pricings = pricingRepository.findByBusinessId(businessId);
        return pricings.stream()
                .map(p -> {
                    ShopVariationPricingDto dto = new ShopVariationPricingDto();
                    dto.setShopVariationPricingId(p.getShopVariationPricingId());
                    dto.setShopId(p.getShopId());
                    dto.setProductId(p.getProductId());
                    dto.setVariationId(p.getVariationId());
                    return dto;
                })
                .collect(Collectors.toList());
    }
}