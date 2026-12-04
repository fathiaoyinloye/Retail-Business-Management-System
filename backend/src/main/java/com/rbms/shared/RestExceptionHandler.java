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
     * IllegalStateException is intentionally excluded to preserve the distinction
     * between invalid client requests and unexpected server-side failures.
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
     * C. Unauthorized: 401
     */
    @ExceptionHandler({RuntimeException.class})
    public ResponseEntity<ErrorResponse> handleUnauthorized(Exception ex, WebRequest request) {
        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                HttpStatus.UNAUTHORIZED.value(),
                "UNAUTHORIZED",
                ex.getMessage(),
                request.getContextPath()
        );

        return new ResponseEntity<>(error, HttpStatus.UNAUTHORIZED);
    }

    /***
     * C. Forbidden: 403
     */
    @ExceptionHandler({RuntimeException.class})
    public ResponseEntity<ErrorResponse> handleForbidden(Exception ex, WebRequest request) {
        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                HttpStatus.FORBIDDEN.value(),
                "FORBIDDEN",
                ex.getMessage(),
                request.getContextPath()
        );

        return new ResponseEntity<>(error, HttpStatus.FORBIDDEN);
    }

    /***
     * C. Unsupported HTTP method: 405
     * Spring Boot handles this by default; this is a fallback.
     */
    @ExceptionHandler({Exception.class})
    public ResponseEntity<ErrorResponse> handleUnsupportedMethod(Exception ex, WebRequest request) {
        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                HttpStatus.METHOD_NOT_ALLOWED.value(),
                "METHOD_NOT_ALLOWED",
                "Unsupported HTTP method",
                request.getContextPath()
        );

        return new ResponseEntity<>(error, HttpStatus.METHOD_NOT_ALLOWED);
    }

    /***
     * C. Unsupported media type: 415
     * Spring Boot handles this by default; this is a fallback.
     */
    @ExceptionHandler({RuntimeException.class})
    public ResponseEntity<ErrorResponse> handleUnsupportedMediaType(Exception ex, WebRequest request) {
        ErrorResponse error = new ErrorResponse(
                Instant.now().toString(),
                HttpStatus.UNSUPPORTED_MEDIA_TYPE.value(),
                "UNSUPPORTED_MEDIA_TYPE",
                "Unsupported media type",
                request.getContextPath()
        );

        return new ResponseEntity<>(error, HttpStatus.UNSUPPORTED_MEDIA_TYPE);
    }

    /***
     * D. Unexpected errors
     * Handle any unhandled exceptions with HTTP 500.
     * Log the actual exception internally.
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
