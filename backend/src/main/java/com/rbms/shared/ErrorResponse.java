package com.rbms.shared;

import java.util.List;
import java.util.Objects;

/**
 * Standard error response structure for REST API endpoints.
 * 
 * All error responses should follow this pattern:
 * {
 *   "timestamp": "2026-12-03T12:00:00Z",
 *   "status": 400,
 *   "code": "VALIDATION_ERROR",
 *   "message": "The request contains invalid fields",
 *   "path": "/api/example",
 *   "fieldErrors": [
 *     {
 *       "field": "name",
 *       "message": "Name is required"
 *     }
 *   ]
 * }
 * 
 * fieldErrors is optional and should only be present when there are field-level validation errors.
 * If fieldErrors is absent or empty, the response represents a general error without field details.
 */
public class ErrorResponse {

    public record FieldError(String field, String message) {}

    private final String timestamp;
    private final int status;
    private final String code;
    private final String message;
    private final String path;
    private final List<FieldError> fieldErrors;

    // Constructor without fieldErrors (general error)
    public ErrorResponse(String timestamp, int status, String code, String message, String path) {
        this(timestamp, status, code, message, path, null);
    }

    // Constructor with fieldErrors (validation error)
    public ErrorResponse(String timestamp, int status, String code, String message, String path, List<FieldError> fieldErrors) {
        this.timestamp = timestamp;
        this.status = status;
        this.code = code;
        this.message = message;
        this.path = path;
        this.fieldErrors = fieldErrors != null ? fieldErrors : List.of();
    }

    // Static factory methods
    public static ErrorResponse notFound(String message, String path) {
        return new ErrorResponse(null, 404, "NOT_FOUND", message, path);
    }

    public static ErrorResponse badRequest(String message, String path) {
        return new ErrorResponse(null, 400, "BAD_REQUEST", message, path);
    }

    public static ErrorResponse unauthorized(String message, String path) {
        return new ErrorResponse(null, 401, "UNAUTHORIZED", message, path);
    }

    public static ErrorResponse forbidden(String message, String path) {
        return new ErrorResponse(null, 403, "FORBIDDEN", message, path);
    }

    public static ErrorResponse validationError(String message, String path, String field, String errorMessage) {
        return new ErrorResponse(null, 400, "VALIDATION_ERROR", message, path,
                List.of(new FieldError(field, errorMessage)));
    }

    // Convenience accessor methods
    public String getTimestamp() {
        return timestamp;
    }

    public int status() {
        return status;
    }

    public String code() {
        return code;
    }

    public String message() {
        return message;
    }

    public String path() {
        return path;
    }

    public List<FieldError> getFieldErrors() {
        return fieldErrors;
    }

    public boolean hasFieldErrors() {
        return !fieldErrors.isEmpty();
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != getClass()) return false;
        ErrorResponse that = (ErrorResponse) o;
        return status == that.status &&
                Objects.equals(timestamp, that.timestamp) &&
                Objects.equals(code, that.code) &&
                Objects.equals(message, that.message) &&
                Objects.equals(path, that.path) &&
                Objects.equals(fieldErrors, that.fieldErrors);
    }

    @Override
    public int hashCode() {
        return Objects.hash(timestamp, status, code, message, path, fieldErrors);
    }

    @Override
    public String toString() {
        return "ErrorResponse{" +
                "timestamp='" + timestamp + '\'' +
                ", status=" + status +
                ", code='" + code + '\'' +
                ", message='" + message + '\'' +
                ", path='" + path + '\'' +
                ", fieldErrors=" + fieldErrors +
                '}';
    }
}
