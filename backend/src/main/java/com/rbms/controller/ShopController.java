package com.rbms.controller;

import com.rbms.dto.ShopDto;
import com.rbms.entity.User;
import com.rbms.service.ShopService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/shops")
public class ShopController {

    @Autowired
    private ShopService shopService;

    /**
     * Create a new shop within a business.
     * The authenticated user must be the business owner.
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ShopDto createShop(@RequestBody ShopDto shopDto,
                              @RequestParam Integer businessId,
                              @AuthenticationPrincipal User user) {
        return shopService.createShop(shopDto, businessId, user.getUserId());
    }

    /**
     * Update an existing shop.
     * The business owner or shop manager can update it.
     */
    @PutMapping("/{shopId}")
    @ResponseStatus(HttpStatus.OK)
    public ShopDto updateShop(@PathVariable Integer shopId,
                              @RequestBody ShopDto shopDto,
                              @AuthenticationPrincipal User user) {
        return shopService.updateShop(shopId, shopDto, user.getUserId());
    }

    /**
     * Get all shops for a business.
     */
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<ShopDto> getShops(@RequestParam Integer businessId) {
        return shopService.getShopsByBusiness(businessId);
    }

    /**
     * Get all shops for the authenticated owner across all their businesses.
     */
    @GetMapping("/my-shops")
    @ResponseStatus(HttpStatus.OK)
    public List<ShopDto> getMyShops(@AuthenticationPrincipal User user) {
        return shopService.getShopsByOwner(user.getUserId());
    }
}