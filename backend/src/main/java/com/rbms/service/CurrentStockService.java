package com.rbms.service;

import com.rbms.dto.CurrentStockDto;
import com.rbms.entity.CurrentStock;
import com.rbms.entity.Product;
import com.rbms.entity.Shop;
import com.rbms.entity.StockMovement;
import com.rbms.entity.User;
import com.rbms.repository.CurrentStockRepository;
import com.rbms.repository.ProductRepository;
import com.rbms.repository.ShopRepository;
import com.rbms.repository.StockMovementRepository;
import com.rbms.repository.UserRepository;
import com.rbms.shared.ApplicationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CurrentStockService {

    @Autowired
    private CurrentStockRepository currentStockRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StockMovementRepository stockMovementRepository;

    /** Create initial stock entry for a shop and product/variation.
     *  Creates corresponding STOCK_MOVEMENT with reason=OPENING_INVENTORY
     *  and updates CURRENT_STOCK quantity within the same transaction.
     */
    @Transactional
    public CurrentStockDto createOpeningStock(Integer shopId, Integer productId,
                                              Integer variationId, Integer quantity,
                                              Integer userId) {
        // Verify shop exists
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new ApplicationException(
                        "Shop not found with id: " + shopId,
                        404, "SHOP_NOT_FOUND"));

        // Verify product exists
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApplicationException(
                        "Product not found with id: " + productId,
                        404, "PRODUCT_NOT_FOUND"));

        // Verify business ID consistency: product's business must match shop's business
        if (product.getBusinessId() != shop.getBusinessId()) {
            throw new ApplicationException(
                    "Product does not belong to the same business as the shop",
                    400, "BUSINESS_MISMATCH");
        }

        // Check if current stock entry already exists for this product
        Optional<CurrentStock> existing = currentStockRepository.findByShopIdAndProductId(shopId, productId);
        if (existing.isPresent()) {
            CurrentStock currentStock = existing.get();
            // Update quantity - if variation matches or is null, add to existing
            if (variationId == null || currentStock.getVariationId().equals(variationId)) {
                currentStock.setQuantity(currentStock.getQuantity() + quantity);
                currentStock.setLastUpdated(Instant.now());
                currentStock = currentStockRepository.save(currentStock);
                // Create stock movement with OPENING_INVENTORY reason
                createStockMovement(currentStock, quantity, "OPENING_INVENTORY", userId);
                return mapToDto(currentStock);
            }
        } else {
            // Create new current stock entry
            CurrentStock currentStock = new CurrentStock();
            currentStock.setBusinessId(shop.getBusinessId());
            currentStock.setShopId(shopId);
            currentStock.setProductId(productId);
            currentStock.setVariationId(variationId);
            currentStock.setQuantity(quantity);
            currentStock.setLastUpdated(Instant.now());
            currentStock = currentStockRepository.save(currentStock);
            // Create stock movement with OPENING_INVENTORY reason
            createStockMovement(currentStock, quantity, "OPENING_INVENTORY", userId);
            return mapToDto(currentStock);
        }

        return mapToDto(existing.get());
    }

    /** Get current stock for a shop. */
    public List<CurrentStockDto> getCurrentStockByShop(Integer shopId) {
        List<CurrentStock> currentStocks = currentStockRepository.findByShopId(shopId);
        return currentStocks.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /** Get current stock for a business. */
    public List<CurrentStockDto> getCurrentStockByBusiness(Integer businessId) {
        List<CurrentStock> currentStocks = currentStockRepository.findByBusinessId(businessId);
        return currentStocks.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /** Get current stock by shop and product. */
    public CurrentStockDto getCurrentStockByShopAndProduct(Integer shopId, Integer productId) {
        Optional<CurrentStock> currentStock = currentStockRepository.findByShopIdAndProductId(shopId, productId);
        if (currentStock.isPresent()) {
            return mapToDto(currentStock.get());
        }
        throw new ApplicationException(
                "Current stock not found for shop " + shopId + " and product " + productId,
                404, "CURRENT_STOCK_NOT_FOUND");
    }

    /** Create stock movement ledger entry. */
    @Transactional
    private void createStockMovement(CurrentStock currentStock, int quantity,
                                     String reason, Integer userId) {
        StockMovement movement = new StockMovement();
        movement.setShopId(currentStock.getShopId());
        movement.setProductId(currentStock.getProductId());
        movement.setVariationId(currentStock.getVariationId());
        movement.setDeltaQuantity(quantity);
        movement.setReason(reason);
        movement.setUserId(userId);
        movement.setBusinessId(currentStock.getBusinessId());
        // created_at will use default (CURRENT_TIMESTAMP)
        stockMovementRepository.save(movement);
    }

    /** Map CurrentStock entity to DTO. */
    private CurrentStockDto mapToDto(CurrentStock currentStock) {
        CurrentStockDto dto = new CurrentStockDto();
        dto.setStockId(currentStock.getStockId());
        dto.setBusinessId(currentStock.getBusinessId());
        dto.setShopId(currentStock.getShopId());
        dto.setProductId(currentStock.getProductId());
        dto.setVariationId(currentStock.getVariationId());
        dto.setQuantity(currentStock.getQuantity());
        dto.setLastUpdated(currentStock.getLastUpdated());
        return dto;
    }
}