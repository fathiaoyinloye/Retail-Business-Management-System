package com.rbms.shared;

import java.util.Objects;

/**
 * Standard success response structure for REST API endpoints.
 * 
 * All successful responses should follow this pattern:
 * {
 *   "data": <payload data>,
 *   "message": "Operation completed successfully",
 *   "timestamp": "2026-12-03T12:00:00Z"
 * }
 * 
 * @param <T> the type of the data payload
 */
public class SuccessResponse<T> {

    private final T data;
    private final String message;
    private final String timestamp;

    // Default constructor
    public SuccessResponse() {
        this.data = null;
        this.message = "Operation completed successfully";
        this.timestamp = null;
    }

    // Constructor with data
    public SuccessResponse(T data) {
        this.data = data;
        this.message = "Operation completed successfully";
        this.timestamp = null;
    }

    // Constructor with data and message
    public SuccessResponse(T data, String message) {
        this.data = data;
        this.message = message;
        this.timestamp = null;
    }

    // Constructor with data, message, and timestamp
    public SuccessResponse(T data, String message, String timestamp) {
        this.data = data;
        this.message = message;
        this.timestamp = timestamp;
    }

    // Static factory methods
    public static <T> SuccessResponse<T> of(T data) {
        return new SuccessResponse<>(data, "Operation completed successfully", null);
    }

    public static <T> SuccessResponse<T> of(T data, String message) {
        return new SuccessResponse<>(data, message, null);
    }

    public static <T> SuccessResponse<T> withTimestamp(T data, String timestamp) {
        return new SuccessResponse<>(data, "Operation completed successfully", timestamp);
    }

    // Convenience accessor methods (matching ErrorResponse pattern)
    public T data() {
        return data;
    }

    public String message() {
        return message;
    }

    public String timestamp() {
        return timestamp;
    }

    // Getters
    public T getData() {
        return data;
    }

    public String getMessage() {
        return message;
    }

    public String getTimestamp() {
        return timestamp;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != getClass()) return false;
        SuccessResponse<?> that = (SuccessResponse<?>) o;
        return Objects.equals(data, that.data) &&
                Objects.equals(message, that.message) &&
                Objects.equals(timestamp, that.timestamp);
    }

    @Override
    public int hashCode() {
        return Objects.hash(data, message, timestamp);
    }

    @Override
    public String toString() {
        return "SuccessResponse{" +
                "data=" + data +
                ", message='" + message + '\'' +
                ", timestamp='" + timestamp + '\'' +
                '}';
    }
}
