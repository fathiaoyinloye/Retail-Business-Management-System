package com.rbms.shared;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;

@Component
public class AccessDeniedHandlerImpl implements org.springframework.security.web.access.AccessDeniedHandler {

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response, org.springframework.security.access.AccessDeniedException accessDeniedException) throws IOException, ServletException {
        // Return 403 FORBIDDEN with ErrorResponse JSON
        String json = String.format(
                "{\"timestamp\":\"%s\",\"status\":%d,\"code\":\"FORBIDDEN\",\"message\":\"Access denied\",\"path\":\"%s\"}",
                Instant.now().toString(),
                HttpStatus.FORBIDDEN.value(),
                request.getRequestURI()
        );

        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setContentType("application/json");
        response.getWriter().write(json);
        response.flushBuffer();
    }
}
