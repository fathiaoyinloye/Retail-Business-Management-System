package com.rbms.service;

import com.rbms.dto.ProductVariationDto;
import com.rbms.entity.ProductVariation;
import com.rbms.repository.ProductVariationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * ProductVariation service managing product variations (size, color, material, etc.).
 * Each variation belongs to a Product and a Business.
 */
@Service
public class ProductVariationService {

    @Autowired
    private ProductVariationRepository productVariationRepository;

    /** Create a new product variation.
     *  Variation belongs to a Product and a Business.
     */
    @Transactional
    public ProductVariationDto createVariation(Integer businessId, Integer productId,
                                               String dimensionType, String dimensionValue) {
        // Check that the product exists in this business
        // In full implementation would verify product belongs to business

        ProductVariation variation = new ProductVariation();
        variation.setBusinessId(businessId);
        variation.setProductId(productId);
        variation.setDimensionType(dimensionType);
        variation.setDimensionValue(dimensionValue);
        variation.setCreatedAt(LocalDateTime.now());

        productVariationRepository.save(variation);

        ProductVariationDto dto = new ProductVariationDto();
        dto.setVariationId(variation.getVariationId());
        dto.setProductId(variation.getProductId());
        dto.setBusinessId(variation.getBusinessId());
        dto.setDimensionType(variation.getDimensionType());
        dto.setDimensionValue(variation.getDimensionValue());
        dto.setCreatedAt(variation.getCreatedAt());
        return dto;
    }

    /** Get all variations for a business (tenant isolation). */
    public List<ProductVariationDto> getVariationsByBusiness(Integer businessId) {
        List<ProductVariation> variations = productVariationRepository.findByBusinessId(businessId);
        return variations.stream()
                .map(v -> {
                    ProductVariationDto dto = new ProductVariationDto();
                    dto.setVariationId(v.getVariationId());
                    dto.setProductId(v.getProductId());
                    dto.setBusinessId(v.getBusinessId());
                    dto.setDimensionType(v.getDimensionType());
                    dto.setDimensionValue(v.getDimensionValue());
                    dto.setCreatedAt(v.getCreatedAt());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /** Get variations for a product within a business. */
    public List<ProductVariationDto> getVariationsByProduct(Integer businessId, Integer productId) {
        List<ProductVariation> variations = productVariationRepository.findByBusinessIdAndProductId(businessId, productId);
        return variations.stream()
                .map(v -> {
                    ProductVariationDto dto = new ProductVariationDto();
                    dto.setVariationId(v.getVariationId());
                    dto.setProductId(v.getProductId());
                    dto.setBusinessId(v.getBusinessId());
                    dto.setDimensionType(v.getDimensionType());
                    dto.setDimensionValue(v.getDimensionValue());
                    dto.setCreatedAt(v.getCreatedAt());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /** Get a variation by ID with business and product verification (tenant isolation). */
    public ProductVariationDto getVariationById(Integer variationId, Integer businessId, Integer productId) {
        ProductVariation variation = productVariationRepository.findByVariationIdAndBusinessAndProduct(variationId, businessId, productId);
        if (variation == null) {
            throw new IllegalArgumentException("Variation not found");
        }

        ProductVariationDto dto = new ProductVariationDto();
        dto.setVariationId(variation.getVariationId());
        dto.setProductId(variation.getProductId());
        dto.setBusinessId(variation.getBusinessId());
        dto.setDimensionType(variation.getDimensionType());
        dto.setDimensionValue(variation.getDimensionValue());
        dto.setCreatedAt(variation.getCreatedAt());
        return dto;
    }
}