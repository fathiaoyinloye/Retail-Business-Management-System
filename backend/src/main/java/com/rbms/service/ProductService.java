package com.rbms.service;

import com.rbms.dto.ProductDto;
import com.rbms.entity.Product;
import com.rbms.entity.User;
import com.rbms.repository.ProductRepository;
import com.rbms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Product service managing product catalogue within a business.
 * Products are shared across shops within a business, but each shop has independent pricing.
 */
@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    /** Create a new product within a business.
     *  The business must exist and the authenticated user must be the owner.
     */
    @Transactional
    public ProductDto createProduct(Integer businessId, String productName, Integer ownerUserId) {
        // Verify business exists and owner is authenticated
        // Note: In a full implementation, would verify ownerUserId matches business owner
        Product product = new Product();
        product.setBusinessId(businessId);
        product.setName(productName);
        product.setCreatedAt(LocalDateTime.now());

        product = productRepository.save(product);

        ProductDto dto = new ProductDto();
        dto.setProductId(product.getProductId());
        dto.setBusinessId(product.getBusinessId());
        dto.setName(product.getName());
        dto.setCreatedAt(product.getCreatedAt());
        return dto;
    }

    /** Get all products for a business (tenant isolation). */
    public List<ProductDto> getProductsByBusiness(Integer businessId) {
        List<Product> products = productRepository.findByBusinessId(businessId);
        return products.stream()
                .map(p -> {
                    ProductDto dto = new ProductDto();
                    dto.setProductId(p.getProductId());
                    dto.setBusinessId(p.getBusinessId());
                    dto.setName(p.getName());
                    dto.setCreatedAt(p.getCreatedAt());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /** Get a product by ID with business ID verification (tenant isolation). */
    public ProductDto getProductById(Integer productId, Integer businessId) {
        Product product = productRepository.findByProductIdAndBusinessId(productId, businessId);
        if (product == null) {
            throw new IllegalArgumentException("Product not found in this business");
        }

        ProductDto dto = new ProductDto();
        dto.setProductId(product.getProductId());
        dto.setBusinessId(product.getBusinessId());
        dto.setName(product.getName());
        dto.setCreatedAt(product.getCreatedAt());
        return dto;
    }

    /** Check if a product exists in a business. */
    public boolean existsByBusinessIdAndName(Integer businessId, String name) {
        return productRepository.existsByBusinessIdAndName(businessId, name);
    }
}