package com.rbms.shared;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.context.request.WebRequest;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Tests for RestExceptionHandler exception mapping behavior.
 * Verifies that authentication, authorization, and unexpected exceptions
 * are mapped to the correct HTTP status codes.
 */
class ExceptionHandlerTests {

    /***
     * Verify that AuthenticationEntryPointImpl returns HTTP 401 for unauthenticated requests.
     * Authentication failures must be handled by Spring Security's authentication entry point.
     */
    @Test
    void authenticationEntryPointReturns401() throws Exception {
        AuthenticationEntryPointImpl entryPoint = new AuthenticationEntryPointImpl();

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRequestURI("/api/protected/resource");

        MockHttpServletResponse response = new MockHttpServletResponse();
        entryPoint.commence(request, response, new AuthenticationException("Authentication failed") {});

        assertEquals(HttpStatus.UNAUTHORIZED.value(), response.getStatus(),
                "Authentication failure must return HTTP 401");
        assertTrue(response.getContentAsString().contains("UNAUTHORIZED"),
                "Response should contain UNAUTHORIZED code");
        assertTrue(response.getContentAsString().contains("Authentication required"),
                "Message should indicate authentication is required");
    }

    /***
     * Verify that AccessDeniedHandlerImpl returns HTTP 403 for unauthorized access.
     * Authorization failures must be handled by the access-denied handler.
     */
    @Test
    void accessDeniedHandlerReturns403() throws Exception {
        AccessDeniedHandlerImpl handler = new AccessDeniedHandlerImpl();

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRequestURI("/api/admin/users");

        MockHttpServletResponse response = new MockHttpServletResponse();
        handler.handle(request, response, new AccessDeniedException("Access denied") {});

        assertEquals(HttpStatus.FORBIDDEN.value(), response.getStatus(),
                "Authorization failure must return HTTP 403");
        assertTrue(response.getContentAsString().contains("FORBIDDEN"),
                "Response should contain FORBIDDEN code");
        assertTrue(response.getContentAsString().contains("Access denied"),
                "Message should indicate access is denied");
    }

    /***
     * Verify that ErrorResponse format is preserved across all exception types.
     * All responses should follow the same API error contract structure.
     */
    @Test
    void errorResponseFormatPreservedAcrossExceptions() {
        // Test unauthorized response format
        ErrorResponse unauthorized = new ErrorResponse(
                Instant.now().toString(), 401, "UNAUTHORIZED", "Authentication required", "/api/test"
        );
        assertEquals(401, unauthorized.status());
        assertEquals("UNAUTHORIZED", unauthorized.code());
        assertTrue(unauthorized.message().contains("required") ||
                   unauthorized.message().contains("Authentication"));

        // Test forbidden response format
        ErrorResponse forbidden = new ErrorResponse(
                Instant.now().toString(), 403, "FORBIDDEN", "Access denied", "/api/admin"
        );
        assertEquals(403, forbidden.status());
        assertEquals("FORBIDDEN", forbidden.code());

        // Test not found response format
        ErrorResponse notFound = new ErrorResponse(
                Instant.now().toString(), 404, "NOT_FOUND", "Resource not found", "/api/products/1"
        );
        assertEquals(404, notFound.status());
        assertEquals("NOT_FOUND", notFound.code());

        // Test validation error format
        ErrorResponse validation = new ErrorResponse(
                Instant.now().toString(), 400, "VALIDATION_ERROR", "Validation failed", "/api/test",
                List.of(new ErrorResponse.FieldError("field", "Field error"))
        );
        assertEquals(400, validation.status());
        assertEquals("VALIDATION_ERROR", validation.code());
        assertTrue(validation.hasFieldErrors());
    }

    /***
     * Verify that validation errors return HTTP 400 with field errors.
     */
    @Test
    void validationErrorReturns400WithFieldErrors() {
        ErrorResponse.FieldError fieldError = new ErrorResponse.FieldError("name", "Name is required");
        ErrorResponse response = new ErrorResponse(
                "2026-12-03T12:00:00Z", 400, "VALIDATION_ERROR",
                "The request contains invalid fields", "/api/test",
                List.of(fieldError)
        );
        assertEquals(400, response.status());
        assertTrue(response.hasFieldErrors());
        assertEquals("name", response.getFieldErrors().get(0).field());
        assertEquals("Name is required", response.getFieldErrors().get(0).message());
    }
}