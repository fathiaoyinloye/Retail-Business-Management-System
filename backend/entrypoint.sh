#!/bin/sh
# =================================================================================================
# RBMS Backend Entrypoint Script
# Used by Docker runtime to start the Spring Boot application.
# Uses java -jar with the packaged application JAR (verified working).
# All configuration is passed via environment variables - no hardcoded credentials.
# =================================================================================================

# Activate the production Spring profile if SPRING_PROFILES_ACTIVE is set
# Spring Boot reads spring.profiles.active from the environment automatically.
if [ -n "$SPRING_PROFILES_ACTIVE" ]; then
    echo "Activating Spring profile: $SPRING_PROFILES_ACTIVE"
    export SPRING_PROFILES_ACTIVE="$SPRING_PROFILES_ACTIVE"
fi

# Set default port if not provided (Render sets $PORT, default to 8080 for local dev)
# Render injects $PORT; default to 8080 for local development
if [ -z "$PORT" ]; then
    echo "PORT environment variable not set, defaulting to 8080"
    export PORT=8080
fi

# Print startup configuration (no credentials)
echo "=== RBMS Backend Starting ==="
echo "Profile: $SPRING_PROFILES_ACTIVE"
echo "Port: $PORT"
echo "Java version: $(java -version 2>&1 | head -1)"
echo ""

# Execute the Spring Boot application using java -jar
# The container will keep running as long as the application is running
exec java -jar /app/app.jar