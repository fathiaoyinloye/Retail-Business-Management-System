package com.rbms.service;

import com.rbms.dto.BusinessDto;
import com.rbms.entity.Business;
import com.rbms.entity.User;
import com.rbms.repository.BusinessRepository;
import com.rbms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BusinessService {

    @Autowired
    private BusinessRepository businessRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Create a new business.
     * The authenticated owner is set as the business owner.
     */
    @Transactional
    public BusinessDto createBusiness(BusinessDto businessDto, Integer ownerUserId) {
        User owner = userRepository.findById(ownerUserId)
                .orElseThrow(() -> new IllegalArgumentException("Owner user not found"));

        Business business = new Business();
        business.setName(businessDto.getName());
        business.setTimezone(businessDto.getTimezone());
        business.setOwnerId(ownerUserId);

        business = businessRepository.save(business);

        BusinessDto result = new BusinessDto();
        result.setBusinessId(business.getBusinessId());
        result.setName(business.getName());
        result.setTimezone(business.getTimezone());
        result.setOwnerId(ownerUserId);
        return result;
    }

    /**
     * Update an existing business.
     * Only the business owner can update it.
     */
    @Transactional
    public BusinessDto updateBusiness(Integer businessId, BusinessDto businessDto, Integer userId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business not found"));

        // Verify ownership: the business owner ID must match the authenticated user ID
        if (business.getOwnerId() != userId) {
            throw new SecurityException("Only the business owner can update this business");
        }

        business.setName(businessDto.getName());
        business.setTimezone(businessDto.getTimezone());

        business = businessRepository.save(business);

        BusinessDto result = new BusinessDto();
        result.setBusinessId(business.getBusinessId());
        result.setName(business.getName());
        result.setTimezone(business.getTimezone());
        result.setOwnerId(userId);
        return result;
    }

    /**
     * Get all businesses for the authenticated owner.
     */
    public List<BusinessDto> getBusinessesByOwner(Integer userId) {
        List<Business> businesses = businessRepository.findByOwnerId(userId);
        return businesses.stream()
                .map(b -> {
                    BusinessDto dto = new BusinessDto();
                    dto.setBusinessId(b.getBusinessId());
                    dto.setName(b.getName());
                    dto.setTimezone(b.getTimezone());
                    dto.setOwnerId(b.getOwnerId());
                    return dto;
                })
                .collect(Collectors.toList());
    }
}