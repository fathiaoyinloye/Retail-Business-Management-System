package com.rbms.shared;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;

@Component
public class AuthenticationEntryPointImpl implements AuthenticationEntryPoint {

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException authException) throws IOException, ServletException {
        // Return 401 UNAUTHORIZED with ErrorResponse JSON
        String json = String.format(
                "{\"timestamp\":\"%s\",\"status\":%d,\"code\":\"UNAUTHORIZED\",\"message\":\"Authentication required\",\"path\":\"%s\"}",
                Instant.now().toString(),
                HttpStatus.UNAUTHORIZED.value(),
                request.getRequestURI()
        );

        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType("application/json");
        response.getWriter().write(json);
        response.flushBuffer();
    }
}
