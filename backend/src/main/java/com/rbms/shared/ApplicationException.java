package com.rbms.shared;

/**
 * Simple, reusable application exception mechanism.
 * Supports a stable error code and an appropriate HTTP status.
 * Message is safe for API consumers.
 */
public class ApplicationException extends RuntimeException {

    private final int httpStatus;
    private final String errorCode;

    public ApplicationException(String message, int httpStatus, String errorCode) {
        super(message);
        this.httpStatus = httpStatus;
        this.errorCode = errorCode;
    }

    public int getHttpStatus() {
        return httpStatus;
    }

    public String getErrorCode() {
        return errorCode;
    }
}
