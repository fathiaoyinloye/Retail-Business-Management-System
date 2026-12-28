package com.rbms.service;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * PIN hashing service for attendant profiles.
 * Uses BCrypt for secure password hashing with a consistent cost factor.
 * Implements the approved requirement: "PINs must be stored as hashes, never plaintext."
 */
@Service
public class PinHashingService {

    private final PasswordEncoder passwordEncoder;

    public PinHashingService() {
        this.passwordEncoder = new BCryptPasswordEncoder(10); // cost factor 10
    }

    /**
     * Hash a PIN value.
     * @param rawPin the plaintext PIN to hash
     * @return the bcrypt-hashed PIN
     */
    public String hashPin(String rawPin) {
        return passwordEncoder.encode(rawPin);
    }

    /**
     * Verify a PIN against its hash.
     * @param rawPin the plaintext PIN to verify
     * @param hashedPin the stored bcrypt hash
     * @return true if the PIN matches, false otherwise
     */
    public boolean verifyPin(String rawPin, String hashedPin) {
        return passwordEncoder.matches(rawPin, hashedPin);
    }
}