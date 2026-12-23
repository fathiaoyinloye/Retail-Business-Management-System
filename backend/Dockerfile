# =================================================================================================
# RBMS Backend Multi-Stage Dockerfile
# Spring Boot 3.2.2 + Java 21 + Maven on Render
# Build context: ./backend (passed as docker build -f backend/Dockerfile .)
# =================================================================================================
# Multi-stage build: Maven for build and package, then JRE runtime
# =================================================================================================
# The build stage uses Maven to compile and package the application as a Spring Boot fat JAR.
# The runtime stage uses a lightweight Java 21 JRE image only.
# =================================================================================================

# ---- BUILD STAGE ----
FROM maven:3.9.8-eclipse-temurin-21 AS build

# Set working directory inside the build stage
WORKDIR /app

# Copy only the pom.xml first (leverages Docker cache for dependency resolution)
COPY pom.xml .

# Download dependencies without running tests (fast cache layer)
RUN mvn dependency:go-offline

# Copy the entire source tree
COPY src ./src

# Compile and package the Spring Boot application JAR.
# Spring Boot 3.2.2 with proper configuration creates a JAR with launcher support.
# -DskipTests so the runtime image does not need test dependencies
# Error output is visible so build failures are not silently hidden
RUN mvn package -DskipTests

# ---- RUNTIME STAGE ----
# Use lightweight Java 21 JRE runtime image (no Maven, no source code, no build tools)
FROM eclipse-temurin:21-jre-alpine

# Set working directory
WORKDIR /app

# Copy the packaged JAR from the build stage.
# The artifact name matches: rbf-backend-1.0.0-SNAPSHOT.jar (from pom.xml <artifactId> and <version>)
COPY --from=build /app/target/rbf-backend-1.0.0-SNAPSHOT.jar app.jar

# Expose the port the application will listen on.
# Render injects $PORT; we default to 8080 for local development.
EXPOSE 8080

# Application entrypoint.
# Uses java -jar with the packaged application JAR.
# The JAR created by mvn package with Spring Boot has the launcher manifest.
# All external configuration is supplied via environment variables:
# - spring.datasource.url, username, password, sslmode (from environment env vars, application.yml defaults)
# - server.port (Render sets $PORT, resolved via ${PORT:8080} in application.yml)
# - security.session.cookie-*, cors.* (from environment env vars)
# - spring.profiles.active (Spring Boot reads from environment)
# - flyway.exec (runs on application startup).
ENTRYPOINT ["java", "-jar", "app.jar"]