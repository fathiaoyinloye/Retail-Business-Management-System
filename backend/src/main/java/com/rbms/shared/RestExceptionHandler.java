package com.rbms.shared;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.NoHandlerFoundException;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

/***
 * Centralised exception handling for the RBMS backend.
 * Maps exceptions to consistent ErrorResponse JSON structures.
 * 
 * NOTE: Authentication and authorisation failures are primarily handled by Spring
 * Security's filter chain (AuthenticationEntryPoint for 401, AccessDeniedHandler for 403).
 * This handler focuses on business-level and unexpected non-security exceptions.
 */
@RestControllerAdvice
public class RestExceptionHandler {

    /***
     * A. Request validation errors
     * Handle Jakarta Bean Validation errors and invalid request parameters/body.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationError(MethodArgumentNotValidException ex, WebRequest request) {
        List<ErrorResponse.FieldError> fieldErrors = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> new ErrorResponse.FieldError(error.getField(), error.getDefaultMessage()))
                .collect(Collectors.toList());

        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                HttpStatus.BAD_REQUEST.value(),
                "VALIDATION_ERROR",
                "The request contains invalid fields",
                request.getContextPath(),
                fieldErrors
        );

        return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
    }

    /***
     * B. Application-level errors
     * Handles ApplicationException with stable error code and HTTP status.
     */
    @ExceptionHandler(ApplicationException.class)
    public ResponseEntity<ErrorResponse> handleApplicationError(ApplicationException ex, WebRequest request) {
        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                ex.getHttpStatus(),
                ex.getErrorCode(),
                ex.getMessage(),
                request.getContextPath()
        );

        return new ResponseEntity<>(error, HttpStatus.valueOf(ex.getHttpStatus()));
    }

    /***
     * C. Resource not found: 404
     * Handles no handler found and explicit "not found" scenarios.
     */
    @ExceptionHandler(NoHandlerFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(Exception ex, WebRequest request) {
        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                HttpStatus.NOT_FOUND.value(),
                "NOT_FOUND",
                "Resource not found",
                request.getContextPath()
        );

        return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
    }

    /***
     * C. Bad request: 400
     * Handle only IllegalArgumentException as a client error.
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleBadRequest(IllegalArgumentException ex, WebRequest request) {
        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                HttpStatus.BAD_REQUEST.value(),
                "BAD_REQUEST",
                ex.getMessage(),
                request.getContextPath()
        );

        return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
    }

    /***
     * D. Unexpected errors
     * Handle any truly unexpected errors with HTTP 500.
     * Log the actual exception internally.
     * This handler catches exceptions that are not handled by Spring Security
     * and are not one of the specific exception types above.
     */
    @ExceptionHandler({Exception.class})
    public ResponseEntity<ErrorResponse> handleUnexpectedError(Exception ex, WebRequest request) {
        // In a real application, would log using: logger.error("Unexpected error", ex)
        String errorPath = request.getContextPath();

        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "INTERNAL_SERVER_ERROR",
                "An unexpected error occurred",
                request.getContextPath()
        );

        return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
