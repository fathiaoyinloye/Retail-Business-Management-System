package com.rbms.controller;

import com.rbms.dto.ProductDto;
import com.rbms.entity.User;
import com.rbms.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    /** Create a new product within a business.
     *  The business must exist and the authenticated user must be the owner.
     */
    @PostMapping
    @Transactional
    public ProductDto createProduct(@RequestParam Integer businessId,
                                     @RequestParam String productName,
                                     @AuthenticationPrincipal User user) {
        return productService.createProduct(businessId, productName, user.getUserId());
    }

    /** Get all products for a business (tenant isolation). */
    @GetMapping
    public List<ProductDto> getProductsByBusiness(@RequestParam Integer businessId) {
        return productService.getProductsByBusiness(businessId);
    }

    /** Get a product by ID with business ID verification (tenant isolation). */
    @GetMapping("/{productId}")
    public ProductDto getProductById(@PathVariable Integer productId,
                                      @RequestParam Integer businessId) {
        return productService.getProductById(productId, businessId);
    }
}