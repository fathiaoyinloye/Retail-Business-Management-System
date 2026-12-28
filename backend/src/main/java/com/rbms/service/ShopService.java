package com.rbms.service;

import com.rbms.dto.ShopDto;
import com.rbms.entity.Business;
import com.rbms.entity.Shop;
import com.rbms.entity.ShopUser;
import com.rbms.entity.User;
import com.rbms.repository.ShopUserRepository;
import com.rbms.repository.ShopRepository;
import com.rbms.repository.BusinessRepository;
import com.rbms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ShopService {

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private BusinessRepository businessRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ShopUserRepository shopUserRepository;

    /**
     * Create a new shop within a business.
     * The business must exist and the authenticated user must be the owner.
     */
    @Transactional
    public ShopDto createShop(ShopDto shopDto, Integer businessId, Integer ownerUserId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business not found"));

        // Verify ownership: the business owner ID must match the authenticated user ID
        if (business.getOwnerId() != ownerUserId) {
            throw new SecurityException("Only the business owner can create shops for this business");
        }

        Shop shop = new Shop();
        shop.setName(shopDto.getName());
        shop.setBusinessId(businessId);

        shop = shopRepository.save(shop);

        // Assign the owner as the initial manager via SHOP_USER
        assignManagerToShop(ownerUserId, shop.getShopId());

        ShopDto result = new ShopDto();
        result.setShopId(shop.getShopId());
        result.setName(shop.getName());
        result.setBusinessId(shop.getBusinessId());
        // Manager user ID derived from SHOP_USER assignment
        result.setManagerUserId(getManagerUserIdFromShop(shop.getShopId()));
        return result;
    }

    /**
     * Assign a user as Shop Manager via SHOP_USER junction table.
     * Only the business owner can assign managers.
     */
    @Transactional
    public void assignManagerToShop(Integer userId, Integer shopId) {
        // Verify ownership: the business owner must be the authenticated user
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new IllegalArgumentException("Shop not found"));

        Business business = businessRepository.findById(shop.getBusinessId())
                .orElseThrow(() -> new IllegalArgumentException("Business not found"));

        if (business.getOwnerId() != userId) {
            throw new SecurityException("Only the business owner can assign managers to this shop");
        }

        // Remove any existing SHOP_USER entries for this shop
        shopUserRepository.deleteByShopId(shopId);

        // Add the user as MANAGER via SHOP_USER
        ShopUser shopUser = new ShopUser();
        shopUser.setUserId(userId);
        shopUser.setShopId(shopId);
        shopUser.setRole("MANAGER");
        shopUserRepository.save(shopUser);
    }

    /**
     * Remove a Shop Manager via SHOP_USER junction table.
     * Only the business owner can remove managers.
     */
    @Transactional
    public void removeManagerFromShop(Integer userId, Integer shopId) {
        // Verify ownership: the business owner must be the authenticated user
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new IllegalArgumentException("Shop not found"));

        Business business = businessRepository.findById(shop.getBusinessId())
                .orElseThrow(() -> new IllegalArgumentException("Business not found"));

        if (business.getOwnerId() != userId) {
            throw new SecurityException("Only the business owner can remove managers from this shop");
        }

        // Remove SHOP_USER entries for this shop (all roles)
        shopUserRepository.deleteByShopId(shopId);
    }

    /**
     * Update an existing shop.
     * The business owner or shop manager can update it.
     */
    @Transactional
    public ShopDto updateShop(Integer shopId, ShopDto shopDto, Integer userId) {
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new IllegalArgumentException("Shop not found"));

        // Verify: business owner or shop manager can update
        User user = userRepository.findById(userId).orElse(null);
        boolean isOwner = user != null && user.getBusinessId() != null && user.getBusinessId().equals(shop.getBusinessId());
        boolean isManager = isManager(shopId, userId);

        if (!isOwner && !isManager) {
            throw new SecurityException("Not authorized to update this shop");
        }

        shop.setName(shopDto.getName());

        if (shopDto.getBusinessId() != null) {
            shop.setBusinessId(shopDto.getBusinessId());
        }

        shop = shopRepository.save(shop);

        ShopDto result = new ShopDto();
        result.setShopId(shop.getShopId());
        result.setName(shop.getName());
        result.setBusinessId(shop.getBusinessId());
        result.setManagerUserId(getManagerUserIdFromShop(shop.getShopId()));
        return result;
    }

    /** Check if a user is the manager of a shop */
    public boolean isManager(Integer shopId, Integer userId) {
        List<ShopUser> managers = shopUserRepository.findByShopIdAndRole(shopId, "MANAGER");
        return managers != null && !managers.isEmpty() && managers.get(0).getUserId().equals(userId);
    }

    /** Get all shops for a business. */
    public List<ShopDto> getShopsByBusiness(Integer businessId) {
        List<Shop> shops = shopRepository.findByBusinessId(businessId);
        return shops.stream()
                .map(shop -> {
                    ShopDto dto = new ShopDto();
                    dto.setShopId(shop.getShopId());
                    dto.setName(shop.getName());
                    dto.setBusinessId(shop.getBusinessId());
                    dto.setManagerUserId(getManagerUserIdFromShop(shop.getShopId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /** Get all shops for the authenticated owner across all their businesses. */
    public List<ShopDto> getShopsByOwner(Integer userId) {
        List<Shop> shops = shopRepository.findAll();
        return shops.stream()
                .filter(shop -> shop.getBusinessId() != null && shop.getBusinessId().equals(userId))
                .map(shop -> {
                    ShopDto dto = new ShopDto();
                    dto.setShopId(shop.getShopId());
                    dto.setName(shop.getName());
                    dto.setBusinessId(shop.getBusinessId());
                    dto.setManagerUserId(getManagerUserIdFromShop(shop.getShopId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /** Get the user ID of the current manager for a shop. */
    public Integer getManagerUserIdFromShop(Integer shopId) {
        List<ShopUser> managers = shopUserRepository.findByShopIdAndRole(shopId, "MANAGER");
        return managers != null && !managers.isEmpty() ? managers.get(0).getUserId() : null;
    }
}