package com.rbms.service;

import com.rbms.dto.PurchaseDto;
import com.rbms.dto.PurchaseItemDto;
import com.rbms.entity.CurrentStock;
import com.rbms.entity.Purchase;
import com.rbms.entity.PurchaseItem;
import com.rbms.entity.Product;
import com.rbms.entity.Shop;
import com.rbms.entity.StockMovement;
import com.rbms.entity.User;
import com.rbms.repository.CurrentStockRepository;
import com.rbms.repository.PurchaseItemRepository;
import com.rbms.repository.PurchaseRepository;
import com.rbms.repository.ProductRepository;
import com.rbms.repository.ShopRepository;
import com.rbms.repository.StockMovementRepository;
import com.rbms.repository.UserRepository;
import com.rbms.shared.ApplicationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/** Service for managing purchases and goods receiving.
 *  Records received inventory, updates stock ledger and current balance atomically.
 */
@Service
public class PurchaseService {

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Autowired
    private PurchaseItemRepository purchaseItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private CurrentStockRepository currentStockRepository;

    @Autowired
    private StockMovementRepository stockMovementRepository;

    @Autowired
    private UserRepository userRepository;

    /** Record a received purchase with multiple items.
     *  Creates PURCHASE record, PURCHASE_ITEM records,
     *  STOCK_MOVEMENT with reason=PURCHASE, and updates CURRENT_STOCK
     *  all within the same transaction.
     */
    @Transactional
    public PurchaseDto recordPurchase(Integer shopId, Integer businessId,
                                      String supplierName,
                                      java.util.List<PurchaseItemDto> itemDtos,
                                      Integer userId) {
        // Verify shop exists and belongs to the business
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new ApplicationException(
                        "Shop not found with id: " + shopId,
                        404, "SHOP_NOT_FOUND"));

        if (shop.getBusinessId() != businessId) {
            throw new ApplicationException(
                    "Shop does not belong to the specified business",
                    400, "BUSINESS_MISMATCH");
        }

        // Create PURCHASE record
        Purchase purchase = new Purchase();
        purchase.setShopId(shopId);
        purchase.setSupplierName(supplierName);
        purchase.setBusinessId(businessId);
        purchase.setCreatedAt(Instant.now());
        purchase = purchaseRepository.save(purchase);

        // Create PURCHASE_ITEM records and validate each item
        BigDecimal totalCost = BigDecimal.ZERO;
        List<PurchaseItem> purchaseItems = new ArrayList<>();

        for (PurchaseItemDto itemDto : itemDtos) {
            // Verify product exists
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new ApplicationException(
                            "Product not found with id: " + itemDto.getProductId(),
                            404, "PRODUCT_NOT_FOUND"));

            // Verify business ID consistency: product's business must match shop's business
            if (product.getBusinessId() != businessId) {
                throw new ApplicationException(
                        "Product does not belong to the same business as the shop",
                        400, "BUSINESS_MISMATCH");
            }

            // Create PURCHASE_ITEM
            PurchaseItem item = new PurchaseItem();
            item.setPurchaseId(purchase.getPurchaseId());
            item.setProductId(itemDto.getProductId());
            item.setVariationId(itemDto.getVariationId());
            item.setShopId(shopId);
            item.setBusinessId(businessId);
            item.setQuantity(itemDto.getQuantity());
            item.setUnitCost(itemDto.getUnitCost());

            // Validate quantity is positive
            if (item.getQuantity() <= 0) {
                throw new ApplicationException(
                        "Quantity must be greater than zero",
                        400, "INVALID_QUANTITY");
            }

            // Calculate item cost
            BigDecimal itemCost = item.getUnitCost().multiply(BigDecimal.valueOf(item.getQuantity()));
            totalCost = totalCost.add(itemCost);

            purchaseItems.add(item);
        }

        // Save all purchase items
        for (PurchaseItem item : purchaseItems) {
            purchaseItemRepository.save(item);
        }

        // Set total cost on purchase
        purchase.setTotalCost(totalCost);
        purchase = purchaseRepository.save(purchase);

        // Update CURRENT_STOCK and create STOCK_MOVEMENT
        updateStockOnPurchase(purchase, purchaseItems, userId);

        return mapToDto(purchase, totalCost);
    }

    /** Update stock on purchase - creates STOCK_MOVEMENT and updates CURRENT_STOCK */
    @Transactional
    private void updateStockOnPurchase(Purchase purchase, List<PurchaseItem> purchaseItems, Integer userId) {
        for (PurchaseItem item : purchaseItems) {
            // Find or create current stock entry for this shop/product/variation
            Optional<CurrentStock> existing = currentStockRepository.findByShopIdAndProductId(
                    item.getShopId(), item.getProductId());

            CurrentStock currentStock;
            if (existing.isPresent()) {
                // Check if variation matches or is null
                if (existing.get().getVariationId() == null ||
                    existing.get().getVariationId().equals(item.getVariationId())) {
                    currentStock = existing.get();
                } else {
                    // Variation mismatch - create new current stock entry
                    currentStock = new CurrentStock();
                    currentStock.setBusinessId(item.getBusinessId());
                    currentStock.setShopId(item.getShopId());
                    currentStock.setProductId(item.getProductId());
                    currentStock.setVariationId(item.getVariationId());
                    currentStock.setQuantity(item.getQuantity());
                    currentStock.setLastUpdated(Instant.now());
                }
            } else {
                // Create new current stock entry
                currentStock = new CurrentStock();
                currentStock.setBusinessId(item.getBusinessId());
                currentStock.setShopId(item.getShopId());
                currentStock.setProductId(item.getProductId());
                currentStock.setVariationId(item.getVariationId());
                currentStock.setQuantity(item.getQuantity());
                currentStock.setLastUpdated(Instant.now());
            }

            // Update quantity
            currentStock.setQuantity(currentStock.getQuantity() + item.getQuantity());
            currentStock.setLastUpdated(Instant.now());
            currentStockRepository.save(currentStock);

            // Create STOCK_MOVEMENT with reason=PURCHASE
            StockMovement movement = new StockMovement();
            movement.setShopId(currentStock.getShopId());
            movement.setProductId(currentStock.getProductId());
            movement.setVariationId(currentStock.getVariationId());
            movement.setDeltaQuantity(item.getQuantity()); // positive = receipt
            movement.setReason("PURCHASE");
            movement.setUserId(userId);
            movement.setBusinessId(currentStock.getBusinessId());
            // created_at will use default (CURRENT_TIMESTAMP) from DB
            stockMovementRepository.save(movement);
        }
    }

    /** Map Purchase entity to DTO. */
    private PurchaseDto mapToDto(Purchase purchase, BigDecimal totalCost) {
        PurchaseDto dto = new PurchaseDto();
        dto.setPurchaseId(purchase.getPurchaseId());
        dto.setShopId(purchase.getShopId());
        dto.setSupplierName(purchase.getSupplierName());
        dto.setTotalCost(totalCost);
        dto.setCreatedAt(purchase.getCreatedAt().toString());
        return dto;
    }

    /** Get purchases by shop ID. */
    public List<PurchaseDto> getPurchasesByShop(Integer shopId) {
        List<Purchase> purchases = purchaseRepository.findByShopId(shopId);
        List<PurchaseDto> dtos = new ArrayList<>();
        for (Purchase p : purchases) {
            dtos.add(mapToDto(p, p.getTotalCost()));
        }
        return dtos;
    }

    /** Get purchases by business ID. */
    public List<PurchaseDto> getPurchasesByBusiness(Integer businessId) {
        List<Purchase> purchases = purchaseRepository.findByBusinessId(businessId);
        List<PurchaseDto> dtos = new ArrayList<>();
        for (Purchase p : purchases) {
            dtos.add(mapToDto(p, p.getTotalCost()));
        }
        return dtos;
    }
}