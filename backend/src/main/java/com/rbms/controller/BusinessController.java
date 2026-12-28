package com.rbms.controller;

import com.rbms.dto.BusinessDto;
import com.rbms.entity.User;
import com.rbms.service.BusinessService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/businesses")
public class BusinessController {

    @Autowired
    private BusinessService businessService;

    /**
     * Create a new business.
     * The authenticated owner is set as the business owner.
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BusinessDto createBusiness(@RequestBody BusinessDto businessDto,
                                      @AuthenticationPrincipal User user) {
        return businessService.createBusiness(businessDto, user.getUserId());
    }

    /**
     * Update an existing business.
     * Only the business owner can update it.
     */
    @PutMapping("/{businessId}")
    @ResponseStatus(HttpStatus.OK)
    public BusinessDto updateBusiness(@PathVariable Integer businessId,
                                      @RequestBody BusinessDto businessDto,
                                      @AuthenticationPrincipal User user) {
        return businessService.updateBusiness(businessId, businessDto, user.getUserId());
    }

    /**
     * Get all businesses for the authenticated owner.
     */
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<BusinessDto> getBusinesses(@AuthenticationPrincipal User user) {
        return businessService.getBusinessesByOwner(user.getUserId());
    }
}