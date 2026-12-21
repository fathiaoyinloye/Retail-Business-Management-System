package com.rbms.shared;

import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class ResponseDtoTests {

    /***
     * Test SuccessResponse default constructor.
     * Data is null, message is default, timestamp is null.
     */
    @Test
    void successResponseDefaultConstructor() {
        SuccessResponse<String> response = new SuccessResponse<>();
        assertNull(response.data(), "Data should be null in default constructor");
        assertEquals("Operation completed successfully", response.message(), "Message should be default");
        assertNull(response.timestamp(), "Timestamp should be null in default constructor");
    }

    /***
     * Test SuccessResponse with data.
     */
    @Test
    void successResponseWithData() {
        String data = "test data";
        SuccessResponse<String> response = new SuccessResponse<>(data);
        assertEquals(data, response.data(), "Data should match");
        assertEquals("Operation completed successfully", response.message(), "Message should be default");
        assertNull(response.timestamp(), "Timestamp should be null");
    }

    /***
     * Test SuccessResponse with data and message.
     */
    @Test
    void successResponseWithDataAndMessage() {
        String data = "custom message";
        String message = "Custom operation result";
        SuccessResponse<String> response = new SuccessResponse<>(data, message);
        assertEquals(data, response.data(), "Data should match");
        assertEquals(message, response.message(), "Message should match");
        assertNull(response.timestamp(), "Timestamp should be null");
    }

    /***
     * Test SuccessResponse with data, message, and timestamp.
     */
    @Test
    void successResponseWithDataMessageAndTimestamp() {
        String data = "custom data";
        String message = "Custom operation result";
        String timestamp = "2026-12-03T12:00:00Z";
        SuccessResponse<String> response = new SuccessResponse<>(data, message, timestamp);
        assertEquals(data, response.data(), "Data should match");
        assertEquals(message, response.message(), "Message should match");
        assertEquals(timestamp, response.timestamp(), "Timestamp should match");
    }

    /***
     * Test SuccessResponse.of() static factory method.
     */
    @Test
    void successResponseOfFactory() {
        SuccessResponse<String> response = SuccessResponse.of("test data");
        assertEquals("test data", response.data(), "Data should match via factory");
        assertEquals("Operation completed successfully", response.message(), "Message should be default");
    }

    /***
     * Test SuccessResponse.of() with message.
     */
    @Test
    void successResponseOfFactoryWithMessage() {
        SuccessResponse<String> response = SuccessResponse.of("test data", "Custom message");
        assertEquals("test data", response.data(), "Data should match via factory");
        assertEquals("Custom message", response.message(), "Message should match");
    }

    /***
     * Test SuccessResponse.withTimestamp().
     */
    @Test
    void successResponseWithTimestamp() {
        String timestamp = "2026-12-03T12:00:00Z";
        SuccessResponse<String> response = SuccessResponse.withTimestamp("data", timestamp);
        assertEquals("data", response.data(), "Data should match");
        assertEquals("Operation completed successfully", response.message(), "Message should be default");
        assertEquals(timestamp, response.timestamp(), "Timestamp should match");
    }

    /***
     * Test ErrorResponse general constructor (no field errors).
     * timestamp is null, status, code, message, path are provided.
     */
    @Test
    void errorResponseGeneralConstructor() {
        ErrorResponse response = new ErrorResponse(null, 400, "GENERAL_ERROR", "General error message", "/api/test");
        assertNull(response.getTimestamp(), "Timestamp should be null");
        assertEquals(400, response.status(), "Status should be 400");
        assertEquals("GENERAL_ERROR", response.code(), "Code should be GENERAL_ERROR");
        assertEquals("General error message", response.message(), "Message should match");
        assertEquals("/api/test", response.path(), "Path should match");
        assertFalse(response.hasFieldErrors(), "Should not have field errors by default");
    }

    /***
     * Test ErrorResponse with field errors (validation error).
     */
    @Test
    void errorResponseWithFieldErrors() {
        ErrorResponse.FieldError fieldError = new ErrorResponse.FieldError("name", "Name is required");
        ErrorResponse response = new ErrorResponse(
                "2026-12-03T12:00:00Z", 400, "VALIDATION_ERROR",
                "The request contains invalid fields", "/api/users",
                List.of(fieldError)
        );

        assertEquals("2026-12-03T12:00:00Z", response.getTimestamp(), "Timestamp should match");
        assertEquals(400, response.status(), "Status should be 400");
        assertEquals("VALIDATION_ERROR", response.code(), "Code should be VALIDATION_ERROR");
        assertEquals("The request contains invalid fields", response.message(), "Message should match");
        assertEquals("/api/users", response.path(), "Path should match");
        assertTrue(response.hasFieldErrors(), "Should have field errors");
        assertEquals(1, response.getFieldErrors().size(), "Should have 1 field error");
        assertEquals("name", response.getFieldErrors().get(0).field(), "Field should be 'name'");
        assertEquals("Name is required", response.getFieldErrors().get(0).message(), "Message should be 'Name is required'");
    }

    /***
     * Test ErrorResponse.notFound() static factory.
     */
    @Test
    void errorResponseNotFoundFactory() {
        ErrorResponse response = ErrorResponse.notFound("Resource not found", "/api/products/1");
        assertEquals(404, response.status(), "Status should be 404");
        assertEquals("NOT_FOUND", response.code(), "Code should be NOT_FOUND");
        assertEquals("Resource not found", response.message(), "Message should match");
        assertEquals("/api/products/1", response.path(), "Path should match");
        assertFalse(response.hasFieldErrors(), "Should not have field errors");
    }

    /***
     * Test ErrorResponse.badRequest() static factory.
     */
    @Test
    void errorResponseBadRequestFactory() {
        ErrorResponse response = ErrorResponse.badRequest("Invalid input", "/api/orders");
        assertEquals(400, response.status(), "Status should be 400");
        assertEquals("BAD_REQUEST", response.code(), "Code should be BAD_REQUEST");
        assertEquals("Invalid input", response.message(), "Message should match");
        assertEquals("/api/orders", response.path(), "Path should match");
        assertFalse(response.hasFieldErrors(), "Should not have field errors");
    }

    /***
     * Test ErrorResponse.unauthorized() static factory.
     */
    @Test
    void errorResponseUnauthorizedFactory() {
        ErrorResponse response = ErrorResponse.unauthorized("Access denied", "/api/orders");
        assertEquals(401, response.status(), "Status should be 401");
        assertEquals("UNAUTHORIZED", response.code(), "Code should be UNAUTHORIZED");
        assertEquals("Access denied", response.message(), "Message should match");
        assertEquals("/api/orders", response.path(), "Path should match");
        assertFalse(response.hasFieldErrors(), "Should not have field errors");
    }

    /***
     * Test ErrorResponse.forbidden() static factory.
     */
    @Test
    void errorResponseForbiddenFactory() {
        ErrorResponse response = ErrorResponse.forbidden("Insufficient permissions", "/api/admin/users");
        assertEquals(403, response.status(), "Status should be 403");
        assertEquals("FORBIDDEN", response.code(), "Code should be FORBIDDEN");
        assertEquals("Insufficient permissions", response.message(), "Message should match");
        assertEquals("/api/admin/users", response.path(), "Path should match");
        assertFalse(response.hasFieldErrors(), "Should not have field errors");
    }

    /***
     * Test ErrorResponse.validationError() static factory.
     */
    @Test
    void errorResponseValidationErrorFactory() {
        ErrorResponse response = ErrorResponse.validationError(
                "Missing required field", "/api/users", "email", "Email is required"
        );
        assertEquals(400, response.status(), "Status should be 400");
        assertEquals("VALIDATION_ERROR", response.code(), "Code should be VALIDATION_ERROR");
        assertEquals("Missing required field", response.message(), "Message should match");
        assertEquals("/api/users", response.path(), "Path should match");
        assertTrue(response.hasFieldErrors(), "Should have field errors");
        assertEquals(1, response.getFieldErrors().size(), "Should have 1 field error");
        assertEquals("email", response.getFieldErrors().get(0).field(), "Field should be 'email'");
        assertEquals("Email is required", response.getFieldErrors().get(0).message(), "Message should be 'Email is required'");
    }

    /***
     * Test ErrorResponse hasFieldErrors() returns false when fieldErrors is empty.
     */
    @Test
    void errorResponseHasFieldErrorsEmptyList() {
        ErrorResponse response = new ErrorResponse(null, 400, "GENERAL_ERROR", "General error message", "/api/test");
        assertFalse(response.hasFieldErrors(), "hasFieldErrors() should return false when fieldErrors is empty");
    }

    /***
     * Test ErrorResponse getFieldErrors() returns empty list when fieldErrors is null.
     */
    @Test
    void errorResponseGetFieldErrorsNullReturnsEmptyList() {
        ErrorResponse response = new ErrorResponse(null, 400, "GENERAL_ERROR", "General error message", "/api/test");
        assertTrue(response.getFieldErrors().isEmpty(), "getFieldErrors() should return empty list when fieldErrors is null");
    }

    /***
     * Test ErrorResponse equals and hashCode.
     */
    @Test
    void errorResponseEqualsHashCode() {
        ErrorResponse response1 = new ErrorResponse(null, 400, "VALIDATION_ERROR", "Bad request", "/api/test");
        ErrorResponse response2 = new ErrorResponse(null, 400, "VALIDATION_ERROR", "Bad request", "/api/test");
        ErrorResponse response3 = new ErrorResponse(null, 403, "FORBIDDEN", "Forbidden", "/api/test");

        assertEquals(response1, response2, "Equal objects should be equal");
        assertNotEquals(response1, response3, "Different objects should not be equal");
    }

    /***
     * Test ErrorResponse toString.
     */
    @Test
    void errorResponseToString() {
        ErrorResponse response = new ErrorResponse(null, 400, "VALIDATION_ERROR", "Bad request", "/api/test");
        String str = response.toString();
        assertTrue(str.contains("400"), "toString should contain status");
        assertTrue(str.contains("VALIDATION_ERROR"), "toString should contain code");
    }
}
