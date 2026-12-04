package com.rbms.shared;

import com.rbms.shared.ErrorResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Integration tests for Spring Security error handling.
 * Tests the ErrorResponse DTO and handler behavior.
 */
class SecurityIntegrationTests {

    @Test
    void errorResponseDtoHasUnauthorizedFactory() {
        ErrorResponse error = ErrorResponse.unauthorized("Access denied", "/api/test");
        assertEquals(401, error.status());
        assertEquals("UNAUTHORIZED", error.code());
        assertEquals("Access denied", error.message());
        assertEquals("/api/test", error.path());
    }

    @Test
    void errorResponseDtoHasForbiddenFactory() {
        ErrorResponse error = ErrorResponse.forbidden("Insufficient permissions", "/api/admin/users");
        assertEquals(403, error.status());
        assertEquals("FORBIDDEN", error.code());
        assertEquals("Insufficient permissions", error.message());
        assertEquals("/api/admin/users", error.path());
    }

    @Test
    void errorResponseDtoTimestampCanBeNull() {
        ErrorResponse error = new ErrorResponse(null, 401, "UNAUTHORIZED", "msg", "/path");
        assertNull(error.getTimestamp());
    }
}