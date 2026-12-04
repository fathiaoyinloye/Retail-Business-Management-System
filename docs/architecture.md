# Architecture Documentation

## 1. Document Purpose

This document establishes the overall technical architecture, technology stack, engineering principles and cross-cutting technical standards for the Retail Business Management System (RBMS). It defines approved architectural decisions, deferred implementation choices, and constraints that guide future development. The scope covers the modular monolith backend, React/TypeScript frontend, PostgreSQL database, security architecture, validation and exception handling patterns, inventory consistency protocols, financial data handling, date/time conventions, audit and logging practices, testing strategy, and database migration strategy.

This document is intended for future developers, designers and AI coding agents. It describes the product requirements and technical direction, not implementation code.

## 2. Architecture Overview

The RBMS is architected as a **modular monolith** within a monorepo. This approach provides clear module boundaries and maintainability while avoiding the unnecessary distributed-system complexity of microservices for the initial release.

The application consists of a single backend service (Java 21 + Spring Boot) and a single frontend application (React + TypeScript), both housed in a single repository. The backend modules are logically separated by business capability and run within the same JVM, sharing the same database schema and lifecycle.

This architecture fits the project because:
- The business requirements center on retail operations within a single organizational structure (businesses with shops), not independent services for separate concerns.
- A modular monolith enables shared business context, simpler transactions, and easier debugging compared to a distributed microservice setup.
- The project's scope (managing multiple shops under businesses) does not initially justify the operational overhead of microservices.
- Module boundaries enforced by ArchUnit provide the separation needed for future extraction to microservices if the business requirements evolve.

## 3. Technology Stack

The following technologies are proposed for the project. Status is marked **Approved** where explicitly confirmed, **Proposed** for direction under consideration, or **Open** where unresolved.

| Area | Technology | Intended Responsibility | Status |
|---|---|---|---|
| **Backend** | Java 21 LTS | Core language; supports modern language features, strong typing, and ecosystem compatibility | Approved |
| **Framework** | Spring Boot | Application framework; embedded server, auto-configuration, production-ready features | Approved |
| **Security** | Spring Security | Authentication, authorization, CSRF protection, secure cookie management | Approved |
| **Validation** | Jakarta Bean Validation | Request DTO validation using annotated constraints | Approved |
| **Data Access** | Spring Data JPA | ORM layer; maps Java entities to relational database queries | Approved |
| **Build Tool** | Maven | Build lifecycle, dependency management, project consistency, packaging | Approved |
| **Database Migrations** | Flyway | Versioned schema migrations; evolution of database schema across deployments | Approved |
| **Database** | PostgreSQL | Relational database; stores all business data, inventory, sales, and audit records | Approved |
| **API Communication** | REST over HTTPS | Frontend-backend contract; JSON over HTTPS for all data exchange | Approved |
| **Authentication** | Server-managed sessions | Browser-based session management; session cookies stored client-side | Proposed |
| **Frontend** | React | UI library; component-based user interface | Approved |
| **Frontend Language** | TypeScript | Typed JavaScript; compile-time type safety for frontend code | Approved |
| **Frontend Build** | Vite | Development server and build tool; fast HMR, optimized production bundles | Approved |
| **Architecture Testing** | ArchUnit | Automated module-boundary tests; enforces that modules only depend on approved others | Approved |
| **Testing Framework** | JUnit Jupiter + Mockito | Unit and integration testing; mock objects for cross-module dependencies | Approved |
| **Code Quality** | Checkstyle / Spotless | Consistent code formatting; integrated into Maven build | Approved |

### API Communication

- The frontend (React + TypeScript) communicates with the backend exclusively through REST APIs.
- All API requests use JSON as the data format.
- All external communication (including frontend-backend) occurs over HTTPS.
- API endpoints are versioned at the path level (e.g., `/api/v1/...`) to allow controlled evolution.

## A. Backend Foundation

The backend will use the already-approved stack:
- Java 21
- Spring Boot
- Maven
- PostgreSQL
- Spring Data JPA / Hibernate
- Flyway
- Spring Security
- Modular Monolith architecture

The initial backend foundation should establish:

1. **Project and module structure** — Maven multi-module project with the approved modular monolith modules (`shared`, `identity`, `business`, `shop`, `product`, `inventory`, `purchase`, `sales`, `audit`, `reporting`). The `shared` module is the foundation with no business module dependencies.
2. **Application configuration** — Spring Boot `application.yml`/`application.properties` with default settings, profile support for development and deployment environments.
3. **PostgreSQL connectivity** — Database configuration via Spring Data JPA, connection pooling (HikariCP), and connection setup for the shared-schema multi-tenancy model.
4. **Flyway migration setup** — Flyway baseline migration representing the initial shared-schema state. All subsequent schema changes are managed through Flyway. Hibernate must not automatically modify production schemas (`spring.jpa.hibernate.ddl-auto=none`).
5. **Foundational domain models and mappings** — JPA entity mappings for the foundational models needed for application foundation, evolved through Flyway migrations from the ERD. Do not blindly generate every ERD entity in one batch; evolve the database through Flyway migrations. Never modify previously applied migrations. Validate database mappings and constraints as implementation progresses.
6. **Standard API response structure** — Consistent `ApiError` response model (see Section 12) and successful response patterns for all endpoints.
7. **Centralised exception handling** — `@RestControllerAdvice` and `@ExceptionHandler` for consistent error responses containing: timestamp, status, code, message, path, and fieldErrors. Handle authentication and access-denied exceptions through Spring Security `AuthenticationEntryPoint` and `AccessDeniedHandler` with responses following the same API error contract.
8. **Health check endpoint** — `/actuator/health` or custom health endpoint to verify backend is running and database connectivity is functional.
9. **OpenAPI documentation and Swagger UI** — OpenAPI 3.0 documentation using Springdoc-openapi or Springfox, so developers can inspect available endpoints, review request and response structures, test endpoints through the browser, and understand API contracts. Treat the specific OpenAPI integration dependency as an implementation choice to verify against Spring Boot compatibility before adding it.

Do not implement business services or actual sales, purchase, or inventory workflows during this foundation stage.

## B. Domain Model Preparation

The ERD is the authoritative data model reference.

Establish only the foundational models and mappings needed for the initial application foundation.

Important:
- Do not blindly generate every ERD entity in one batch.
- Do not implement business behaviour prematurely.
- Do not duplicate or contradict the ERD.
- Evolve the database through Flyway migrations.
- Never modify previously applied migrations.
- Validate database mappings and constraints as implementation progresses.

## 4. Backend Architecture

The backend is a single Spring Boot application organized into independent business-capability modules. The modular monolith pattern ensures that the application is a single deployable artifact (JAR) that contains multiple independent modules, each corresponding to a business capability.

### Approved Modular Monolith Decision

- One Spring Boot application organised into clearly defined business modules.
- Suggested modules include Identity, Business, Shop, Product, Inventory, Purchase, Sales, Audit and Reporting.
- Modules must have clear responsibilities and controlled dependencies.

### Key Properties

- **Module independence**: Each module owns its domain logic, its repository layer, and its service layer concerns. Modules do not share internal implementation details; they communicate only through well-defined interfaces (Spring beans, DTOs, or database contracts).
- **Transactional simplicity**: All modules participate in the same database transaction, enabling atomic operations across module boundaries without distributed transaction complexity.
- **Shared database**: All modules write to and read from the same PostgreSQL schema, enabling joins and queries across business boundaries when properly filtered.
- **ArchUnit enforcement**: Automated architecture tests prevent unwanted dependencies and verify module boundaries (see Section 6).

### Backend Module Organisation (see Section 5)

The backend is organized into Maven modules, each corresponding to a business capability with well-defined responsibilities.

## 5. Module Organisation and Responsibilities

The backend is organized into the following Maven modules, each corresponding to a business capability:

| Module | Responsibility |
|---|---|
| **shared** | Cross-cutting utilities used by multiple modules: constants, exceptions, base DTOs, pagination support. Does not depend on any other business module. |
| **identity** | User authentication and authorization, role management, password handling, session management. Owns the user entity and credentials. |
| **business** | Business entity management, business-level settings, user assignment to businesses. Coordinates the relationship between businesses and their shops. |
| **shop** | Shop entity management, shop settings, per-shop user roles. Acts as the boundary for inventory and sales data isolation. |
| **product** | Product catalog management, product variations (e.g., size, color), product categorization. Products are scoped to a specific shop. |
| **inventory** | Stock level tracking, stock movement recording, inventory adjustments, low-stock alert logic. Maintains the current-stock balance and the stock movement ledger. |
| **purchase** | Supplier purchase recording, purchase order receipt, cost valuation tracking. Links to inventory when stock is received. |
| **sales** | Sales transaction recording, sale validation, revenue tracking. Triggers inventory decrement and ledger entry. |
| **audit** | Audit trail management, transaction history records, user action logging. Separate from the domain transaction ledger (inventory module). |
| **reporting** | Query generation for business reports, sales summaries, stock valuation reports, performance metrics. Reads from the shared schema but organizes data for business-user consumption. |

### Module Boundaries and Dependencies

- The `shared` module has no dependency on any other module; it is the foundation.
- The `identity` module is depended on by all other modules for user principals and authorization checks.
- The `business` module is the top-level container; `shop` depends on `business`.
- The `shop` module is the tenancy boundary; `product`, `inventory`, `purchase`, and `sales` are all scoped to a shop.
- The `audit` module is consumed by all other modules; each module publishes audit events (synchronously within the transaction) that the audit module persists.
- The `reporting` module reads across modules but does not write; it is query-only.
- No module may directly depend on the `sales` module's internal entities; it must use DTOs or projection interfaces.

**ArchUnit enforcement**: All module boundaries are enforced using ArchUnit tests. These tests verify, for example, that the `purchase` module cannot directly call the `sales` module's repository, and that the `inventory` module cannot directly access the `product` module's entities without going through the `product` module's service layer.

## 6. Module Communication and Dependency Rules

### Approved Module Communication Decision

- Synchronous in-process communication through explicit module interfaces.
- No message broker for the MVP.
- Modules must not directly access another module's internal repositories or implementation details.

### Communication Principles

- **Synchronous within the same application**: Communication between modules occurs method-invocation style within the same JVM. For example, the sales module calls the product module's service to check stock availability, and the inventory module updates stock balances within the same transaction.
- **No remote procedure calls or message passing** between modules for the MVP.
- **Modules must not directly access another module's internal repositories or implementation details**. All cross-module data access must go through the target module's service layer API.
- **Dependency direction**: Dependencies flow downward toward the `shared` module. The `identity` module is depended on by all other modules. The `business` module is the top-level container; `shop` depends on `business`.
- **ArchUnit rules**: Pre-defined ArchUnit rules verify module boundaries, including:
  - The `purchase` module cannot directly depend on the `sales` module's entities.
  - The `inventory` module must access `product` entities only through the `product` module's service API.
  - All repository queries must include business and shop ID filters.
  - The `costPrice` field on the `product` entity is only accessible under `BUSINESS_OWNER` context.

## 7. Frontend Architecture

The frontend is a React + TypeScript application organized by feature area, mirroring the backend module structure.

### Organization

- **src/features/**: Contains feature folders corresponding to backend modules: `Identity`, `Business`, `Shop`, `Product`, `Inventory`, `Purchase`, `Sales`, `Reporting`.
- **src/components/**: Reusable UI components (buttons, tables, forms, modals) that are feature-agnostic.
- **src/shared/**: Shared utilities, types, API client, and constants used across the frontend.

### Feature Folders

Each feature folder contains:
- `api.ts`: API client functions for the corresponding backend endpoints.
- `types.ts`: TypeScript types specific to the feature, aligned with backend DTOs.
- `components/`: Sub-components used within that feature.
- `hooks/`: Custom React hooks for data fetching, form validation, etc.
- `constants.ts`: Feature-specific constants (e.g., statuses, labels).

### REST API Communication

- The frontend calls the backend REST APIs via `fetch` or `axios` with JSON bodies.
- All API calls include the session cookie (HttpOnly, Secure, SameSite configured by the backend) for authentication.
- API response data is mapped to TypeScript types; any shape mismatch triggers a type error at compile time.
- Error handling is centralized in the API client; network errors and 4xx/5xx responses are handled consistently across the application.

### State Management

- For the MVP, React state (useState, useReducer) is sufficient. Global state (e.g., current user, selected shop) is managed via React Context.
- No Redux or Zustand is introduced initially; complexity is added only if the state tree becomes unmanageable.

## D. Frontend Foundation

The approved frontend stack remains:
- React
- TypeScript
- Vite

The initial frontend should be deliberately minimal.

Establish:
- **Application entry point** — Vite-configured React application with TypeScript.
- **Basic application layout** — Shell structure with main content area.
- **Navigation/sidebar placeholder** — Placeholder navigation component reflecting the backend module structure.
- **Login screen placeholder** — Authentication screen for user login.
- **Dashboard placeholder** — High-level dashboard view for development verification.
- **API connectivity status** — Display indicating whether the frontend can reach the backend API.
- **Environment-based backend API URL** — Backend API URL configured via environment variables, with different values for development and deployment environments.

The objective is to provide a visible application shell for development and verify frontend/backend communication.

Do not implement full business screens or workflows yet.

## 8. API Communication

### Approved API Communication Decision

- REST APIs.
- JSON request and response bodies.
- HTTPS for communication.

### API Guidelines

- All API requests use JSON as the data format.
- All external communication occurs over HTTPS.
- API endpoints are versioned at the path level (e.g., `/api/v1/...`) to allow controlled evolution.
- The frontend and backend contract is defined by DTOs; the frontend maps responses to TypeScript types.
- API error responses follow the `ApiError` model (see Section 12).

### C. API Documentation

Use OpenAPI documentation with Swagger UI so developers can:
- Inspect available endpoints.
- Review request and response structures.
- Test endpoints through the browser.
- Understand API contracts.

The specific OpenAPI integration dependency (e.g., Springdoc-openapi, Springfox) is treated as an implementation choice to verify against Spring Boot compatibility before adding it to the project. The OpenAPI specification should define the API contracts derived from the backend DTOs, and Swagger UI should be available at the standard development path for endpoint inspection and testing.

## 9. Database Architecture

The project uses **PostgreSQL** as the relational database with a **shared-schema multi-tenancy** approach.

### Approved Database Decision

- PostgreSQL as the primary relational database.

### Database Properties

- All businesses, shops, products, inventory, purchases, and sales reside in a single shared schema.
- There is no per-business or per-shop database; tenancy is enforced entirely at the application level (see Section 10).
- Numerical precision: Monetary values and stock quantities use PostgreSQL NUMERIC and Java BigDecimal. Floating-point types (FLOAT, DOUBLE) are never used for money or stock. This is a strict architectural constraint.
- All schema changes are managed through Flyway (see Section 18).

## 10. Multi-Tenancy and Data Isolation

### Approved Multi-Tenancy Decision

- Shared PostgreSQL database and shared schema.
- Tenant-owned records must be associated with `business_id`.
- Backend operations must enforce business ownership.
- Frontend filtering is not a security mechanism.
- Use appropriate foreign keys, constraints and automated cross-business access tests.

### Tenancy Enforcement

- **Backend enforcement**: Every repository method and service operation accepts the current business ID and shop ID as context. Queries automatically filter by these IDs. It is a hard requirement that no DAO method omits the business/shop filter; ArchUnit tests enforce this.
- **Database constraints**: Partial unique constraints and foreign keys help maintain data integrity, but the primary isolation guard is the application-layer filter.
- **Cross-business isolation tests**: ArchUnit tests verify that a query scoped to business A never returns data from business B.
- **PostgreSQL Row-Level Security (RLS)**: RLS is deferred for the MVP. The primary isolation mechanism is backend business-context enforcement. RLS may be evaluated in a future release.

## 11. Authentication and Authorisation

### Approved Security Decision

- Spring Security.
- Authentication and authorization must be enforced on the backend.
- Restricted information, especially product cost prices and cost valuation, must not be exposed to unauthorised users.
- Use server-side sessions with Secure, HttpOnly cookies.
- Configure appropriate SameSite cookie behaviour and CSRF protection.
- Cookies must only be transmitted over HTTPS.

### Session Management

- **Server-managed sessions**: The backend creates a session upon successful login. The session ID is transmitted to the client via a cookie.
- **Cookie attributes**: The cookie is marked `HttpOnly` (inaccessible to JavaScript), `Secure` (transmitted only over HTTPS), and `SameSite=Lax` (prevents CSRF from other sites). These attributes are configured at the Spring Security level.
- **CSRF protection**: Spring Security's CSRF protection is enabled for all state-changing endpoints. CSRF tokens are managed automatically for HTML form submissions.

### Backend Authorization

- Authorization is declarative, using Spring Security's `@PreAuthorize`, `@Secured`, or method-level expressions.
- Access rules are defined per endpoint and per method.
- Example: `@PreAuthorize("hasRole('BUSINESS_OWNER') or #shop.business.id == authentication.principal.business.id")` ensures a user can only operate within their authorized business.

### Owner-Only Access to Sensitive Cost Information

- Product cost prices and cost valuations are marked as **owner-sensitive**.
- The `product` entity has a `costPrice` field that is only visible to users with the `BUSINESS_OWNER` role.
- Shop managers and employees see only the retail sale price; the cost price field is either omitted from their DTOs or masked to `null`.
- ArchUnit tests enforce that the `costPrice` field is only accessible from the `identity` module (where the user's role is checked) and the `reporting` module (which runs under owner context).

### Spring Security Exceptions

- Explicitly document that `@RestControllerAdvice` alone does not handle every security failure.
- Authentication and authorisation failures handled in the Spring Security filter chain must use appropriate configured handlers:
  - `AuthenticationEntryPoint` for unauthenticated requests (returns 401).
  - `AccessDeniedHandler` for authenticated users lacking permission (returns 403).
- Their response format should follow the same API error contract as other exceptions, ensuring consistent error responses across all failure types.

## 12. Validation and Exception Handling

### Two-Level Validation Strategy

#### Request Validation (Jakarta Bean Validation)

- Use Jakarta Bean Validation for basic input constraints.
- Validate incoming DTOs using appropriate constraints (`@NotNull`, `@Size`, `@Pattern`, `@DecimalMin`, `@DecimalMax`, `@Positive`, `@NotBlank`, etc.).
- Use `@Valid` or `@Validated` where appropriate on controller method parameters.
- Reject malformed, missing or structurally invalid input before business processing.
- Use custom validators only when standard constraints are insufficient.

**Examples**:
- A product name cannot be blank.
- A sale price must be a positive decimal value.
- A quantity must be greater than zero.

#### Business Validation

- Enforce business rules in the appropriate application/domain service.
- Do not rely on frontend validation for security or correctness.
- Examples include minimum selling price enforcement, stock availability and business ownership checks.
- Do not place business rules exclusively inside controllers.

**Examples**:
- A sale cannot proceed when available stock is insufficient.
- A user cannot modify a product belonging to another business.
- The selling price must be at or above the minimum selling price for the product.

### Approved Exception Handling Decision

- Centralised API exception handling using `@RestControllerAdvice` and `@ExceptionHandler`.
- Consistent error response structure containing: timestamp, status, code, message, path, fieldErrors (where applicable).
- Handle authentication and access-denied exceptions appropriately through Spring Security handlers.
- Never expose stack traces, SQL details, secrets or sensitive internal information to clients.

### Standard Error Response

A reusable `ApiError` response model with the following fields:

- **timestamp**: Instant when the error occurred, in ISO-8601 format.
- **status**: HTTP status code as an integer.
- **code**: Application-specific error code (stable, suitable for frontend handling).
- **message**: Human-readable message understandable and safe to expose to API consumers.
- **path**: The API endpoint path that triggered the error.
- **fieldErrors**: Map of field names to their corresponding validation messages, for field-level validation failures.

**Purpose of each field**:

- `timestamp`: Enables correlation with server logs for debugging.
- `status`: Provides the HTTP outcome code directly.
- `error`: Gives a standardized category name compatible with HTTP semantics (e.g., "Bad Request", "Not Found", "Unauthorized").
- `code`: Allows the frontend to take specific action based on the application-level error (e.g., display different error messages or retry logic).
- `message`: Explains what went wrong in terms the user or business can understand.
- `path`: Helps identify which request triggered the error, useful for support tickets.
- `fieldErrors`: Enables redisplay of the form with specific field error messages.

### Custom Application Exceptions

Document the principle of using meaningful exceptions for expected application and business failures.

**Potential examples** (proposed, not a requirement to create all immediately):

- `ResourceNotFoundException`: Raised when a requested entity (product, shop, user) does not exist.
- `BusinessRuleViolationException`: Raised when a business rule is violated (e.g., selling a product that has zero stock).
- `InsufficientStockException`: Raised when a sale would reduce stock below zero.
- `DuplicateResourceException`: Raised when attempting to create a resource that already exists (e.g., duplicate product SKU).
- `UnauthorizedOperationException`: Raised when a user attempts an operation outside their authorized business or shop context.

These are proposed examples to guide consistent exception design; adding all of them immediately is not required. Avoid creating unnecessary exception classes for every minor condition.

### Spring Security Exceptions

- Explicitly document that `@RestControllerAdvice` alone does not handle every security failure.
- Authentication and authorisation failures handled in the Spring Security filter chain must use appropriate configured handlers:
  - `AuthenticationEntryPoint` for unauthenticated requests (returns 401).
  - `AccessDeniedHandler` for authenticated users lacking permission (returns 403).
- Their response format should follow the same API error contract as other exceptions, ensuring consistent error responses across all failure types.

## 13. Inventory Consistency and Concurrency

### Approved Inventory Consistency Decision

- Use an append-only stock movement ledger as the historical source of truth.
- Maintain a current stock balance for efficient reads.
- Stock movement records and balance updates must happen within the same database transaction.
- Corrections should preserve the historical record rather than silently rewriting past movements.

### Inventory Consistency Model

- **Stock movement ledger**: An append-only table (`stock_movement`) records every receipt, sale, adjustment, and transfer as an immutable row with timestamp, user, delta quantity, reason, and shop ID.
- **Current stock balance**: A denormalized count derived from the ledger; updated within the same transaction as the ledger entry.
- **Consistency requirement**: The current-stock balance and the stock movement ledger must remain consistent. A scheduled reconciliation job (or API endpoint) can recompute the current-stock balance from the ledger if drift is detected.

### Approved Inventory Concurrency Decision

- Use database transactions and atomic stock updates to prevent overselling.
- Two concurrent sales must not both successfully sell the same remaining stock.
- Sale records, stock movements and balance changes must remain transactionally consistent.

### Concurrency Control

- The exact implementation of row-level locking (e.g., `SELECT ... FOR UPDATE`) or optimistic locking is deferred to the inventory development phase and will be finalised before release.

## 14. Financial Data Handling

### Approved Financial Values Decision

- Use Java `BigDecimal` for monetary calculations.
- Use PostgreSQL `NUMERIC` for monetary database columns.
- Avoid floating-point types for money.

### Monetary Calculations

- All monetary values must use Java `BigDecimal` for calculation precision.
- Database columns for monetary values must use PostgreSQL `NUMERIC` type.
- Rounding rules: Until confirmed otherwise, calculations should use `BigDecimal.ROUND_UNNECESSARY` where possible, falling back to `HALF_UP` for cases where the calculation result must be rounded to a specific scale.
- NGN (Nigerian Naira) is the proposed initial currency; rounding rules require confirmation before final release.

### Money Handling Rules

- No floating-point types (FLOAT, DOUBLE) are permitted for monetary calculations or database storage.
- All financial comparisons must use `BigDecimal` semantics (e.g., `compareTo`, `equals` with scale consideration).
- Currency conversion, if needed in future, must also use `BigDecimal` with appropriate precision.

## 15. Date and Time Handling

### Approved Date and Time Decision

- Store timestamps in UTC.
- Use the relevant business timezone when calculating local business dates and reporting periods.
- Initial business timezone: `Africa/Lagos`.
- Do not assume every future business must use the same timezone.

### Timestamp Handling

- **Storage**: All timestamps are stored in the database as UTC instants (`java.time.Instant`).
- **Business-day calculations**: When calculating local business dates and reporting periods, use the business timezone configured per business (proposed default: `Africa/Lagos`).
- **Transaction time vs. entry time**: Distinguish between the actual transaction time and the time of entry into the system.
- **User-facing display**: Present dates and times in the business's local timezone, converted from the stored UTC instant.

### Timezone Considerations

- The initial business timezone is `Africa/Lagos` (UTC+1, with DST considerations).
- Future businesses may adopt different timezones; the system should be timezone-agnostic at the storage level.
- Business timezone configuration is per-business, not global.

## 16. Audit and Logging

### Two Distinct Audit Concerns

#### 1. Business Transaction History

- Sales
- Purchases
- Stock receiving
- Stock movements
- Reversals and corrections

#### 2. Security and Administrative Audit History

- Actor (user who performed the action)
- Action (what was done)
- Affected record (which entity was modified)
- Business context (which business/shop the action applies to)
- Timestamp (when the action occurred)
- Reason and before/after values where appropriate

### Logging Requirements

- **Structured application logging**: Use JSON format so that log entries can be parsed and queried effectively.
- **Correlation IDs**: Include a unique request correlation ID in every log entry to trace a request across module boundaries.
- **Appropriate log levels**:
  - ERROR: Unexpected exceptions and system failures.
  - WARN: Business rule violations, security failures, unusual conditions.
  - INFO: Significant application events (startup, shutdown, major state changes).
  - DEBUG: Detailed operational details (request parameters, field values) — enabled in development.
- **No sensitive information in logs**: Never log passwords, session identifiers, secrets, cost prices, or other sensitive business information.
- **Mask/redact sensitive data**: Before logging, mask or redact fields such as cost prices, credit card numbers, and session IDs.

## 17. Testing Strategy

### Approved Testing Decision

- Use JUnit 5 for automated tests.
- Mockito for isolated unit tests where appropriate.
- Spring Boot integration tests.
- Testcontainers for realistic database integration tests.
- ArchUnit for architecture enforcement.

### Test Coverage

- **Unit tests**: JUnit 5 + Mockito for individual service methods with mocked dependencies.
- **Integration tests**: Spring Boot integration tests with in-memory H2 database for fast feedback; Testcontainers with PostgreSQL for realistic database integration tests.
- **ArchUnit tests**: Architecture enforcement tests that verify module boundaries and dependency rules. These tests are integrated into the Maven build (`mvn verify`) and fail the build if any rule is violated.
- **Business rule coverage**: Tests should cover business rules, database behaviour, security permissions, tenant isolation and critical transactional operations (e.g., overselling prevention, stock movement ledger consistency, cost price access control).

## 18. Database Migration Strategy

### Approved Database Migration Decision

- Flyway for version-controlled database migrations.
- Hibernate must not automatically modify production database schemas.
- Applied migrations should not be edited to change existing database history. Create corrective migrations instead.

### Migration Guidelines

- All schema changes are managed through Flyway.
- Migration scripts follow naming convention `V<version>__<description>.sql`.
- The baseline migration represents the initial shared-schema state.
- Subsequent migrations add tables, columns, indexes or constraints as business requirements evolve.
- **Never** edit an applied migration to change existing database history. If a correction is needed, create a new corrective migration that follows the already-applied migration.
- Migrations are tested against an in-memory H2 database during CI and applied to PostgreSQL on deployment.
- The Flyway `placeHolders` feature can be used to pass environment-specific configuration (e.g., database URL, schema name) to migration scripts.

## 19. Architectural Constraints

The following rules must be followed by all future implementations:

- **No direct database access across module boundaries without an agreed interface**: No module may write a JPQL query or native SQL that accesses tables owned by another module. All cross-module data access must go through the target module's service layer or repository API.
- **No business logic in controllers**: Controllers are thin adapters that extract DTOs from the request, call service methods, and return DTOs in the response. Business rules, validation, and state transitions reside in the service layer.
- **No reliance on frontend-only authorisation**: Security decisions must be enforced in the backend. Even if the frontend hides a button or disables a field, the backend must still reject unauthorized requests. The frontend is a client of the backend API, not an authority.
- **No floating-point types for monetary calculations**: All monetary values use `BigDecimal` (Java) and `NUMERIC` (PostgreSQL). Using FLOAT or DOUBLE for money is strictly prohibited.
- **No untracked inventory changes**: Every change to stock quantity must be recorded in the stock movement ledger. There is no code path that modifies `current_stock` without a corresponding ledger entry.
- **No inconsistent API error response formats**: All API errors must follow the `ApiError` response model defined in Section 12. Deviations are not permitted.
- **No exposing internal exception details to clients**: Stack traces, database errors, SQL statements, credentials, and sensitive internal information must never appear in API error responses sent to clients.
- **No unnecessary external infrastructure**: For the MVP, no message brokers, distributed caches, or external search engines are introduced. Complexity is added only when business requirements genuinely require it.
- **Schema evolution via Flyway**: No manual ALTER TABLE or direct database changes are permitted in production. All schema changes must be implemented as Flyway migrations and reviewed through the same process as code changes.
- **Module independence**: Each module must be independently testable without requiring the full application context. Tight coupling between modules is an architectural anti-pattern that must be avoided through refactoring when detected.
- **Transaction atomicity for inventory**: Any operation that modifies stock must do so within a single transaction that both updates the ledger and the current balance. Partial or distributed updates are not allowed.

## 20. Deferred Decisions

The following implementation details remain open and will be resolved during detailed design or early implementation. These are not reasons to delay the architecture document; they are recorded as deferred decisions for future work:

- **Detailed module responsibilities and interfaces**: While the high-level module boundaries are approved, the exact responsibilities, method signatures and DTO contracts for each module may shift as detailed design emerges.
- **Exact authentication roles and permission matrix**: The specific roles (e.g., BUSINESS_OWNER, SHOP_MANAGER, EMPLOYEE) and their granular permission matrix are under definition; the Spring Security security expressions provide the framework but exact configuration is deferred.
- **Final database entity relationships and constraints**: While the shared-schema multi-tenancy approach is approved, the final ERD, all foreign key constraints, and index definitions will be refined during detailed design.
- **Money rounding and discount allocation rules**: The exact rounding mode (UNNECESSARY, HALF_UP, HALF_EVEN, etc.) and scale for different value types (total vs. unit price), and how discounts are allocated across line items, require business rule confirmation.
- **Detailed stock correction and reversal rules**: The process for recording inventory corrections, reversals of sales, and handling of returned goods is not yet fully specified; corrections should preserve the historical record per the approved inventory tracking decision.
- **Idempotency strategy for duplicate submissions**: While the general principle is that duplicate requests should not cause issues, the exact strategy (purchase_order_reference, transaction IDempotency key, etc.) is deferred.
- **Exact database indexing strategy**: The indexing plan will be refined based on query patterns discovered during performance testing; the approved constraints (partial unique constraints on business_id/scoped columns) are fixed.
- **Hosting and deployment infrastructure**: The target hosting platform (AWS, on-premise, Heroku, etc.) and deployment strategy (Docker image, direct server, PaaS) are not yet decided.
- **Backup and disaster recovery strategy**: Formal backup policies and disaster recovery procedures are operational concerns deferred from the architecture document.
- **Whether PostgreSQL Row-Level Security should be introduced later**: RLS is deferred for the MVP; evaluation for a future release may reconsider this decision based on tenancy isolation requirements.

---

### Status Legend

Throughout this document, architectural decisions are marked with a status that distinguishes approved directions from open matters:

- **Approved**: The decision is confirmed and must guide future implementation. All decisions numbered 1.1–1.22 in the instructions are **Approved** unless otherwise noted.
- **Proposed**: The direction is under consideration but has not been formally approved; such items appear where the document describes the current architectural direction without claiming final approval.
- **Open**: The decision remains unresolved and requires further discussion or design work; these appear in Section 20 (Deferred Decisions) and throughout Section 17 (Known Risks and Open Questions) where explicitly marked.

### Document History

- **Initial creation**: Architecture documentation for RBMS modular monolith project.
- **Approved decisions integrated**: All 22 numbered decisions (1.1–1.22) from the instructions, plus database migration and architectural constraints.
- **Deferred decisions**: Recorded in Section 20 for future resolution.
- **No source code or configuration files modified**: This task documentation only.

## E. Early Deployment Strategy

The project should establish deployment early rather than waiting until business features are complete.

Initial deployment scope:
- Deploy the backend foundation.
- Deploy the minimal frontend.
- Configure the database connection.
- Configure frontend-to-backend communication.
- Verify the deployed health endpoint.
- Verify that frontend API requests reach the deployed backend.

Requirements:
- Use environment variables for environment-specific configuration.
- Keep development and deployment configuration separate.
- Do not commit credentials, secrets or production environment files.
- Never hardcode deployment URLs or database credentials.
- Keep deployment provider and infrastructure choices open until explicitly decided.
- Do not describe the initial deployment as production-ready.

## F. Development Sequence

Record the following preferred implementation sequence:

1. Project structure and configuration.
2. Database connection and Flyway setup.
3. Foundational domain models and mappings.
4. Standard API response structure.
5. Centralised exception handling.
6. Health check.
7. OpenAPI and Swagger UI.
8. Minimal frontend shell.
9. Frontend/backend connectivity.
10. Initial deployment and environment configuration.
11. Verification of the deployed foundation.

No business services or workflows should be introduced during this foundation phase.

## G. Development Environment

Record that:
- IntelliJ IDEA remains a valid development environment.
- The developer is considering Visual Studio Code for agent-assisted development.
- VS Code is an optional editor choice, not an application architecture decision.
- The application must remain buildable and testable through Maven independently of the IDE.

Do not make VS Code a mandatory project dependency.

### Status Legend

Throughout this document, architectural decisions are marked with a status that distinguishes approved directions from open matters:

- **Approved**: The decision is confirmed and must guide future implementation. All decisions numbered 1.1–1.22 in the instructions are **Approved** unless otherwise noted.
- **Proposed**: The direction is under consideration but has not been formally approved; such items appear where the document describes the current architectural direction without claiming final approval.
- **Open**: The decision remains unresolved and requires further discussion or design work; these appear in Section 20 (Deferred Decisions) and throughout Section 17 (Known Risks and Open Questions) where explicitly marked.

### Document History

- **Initial creation**: Architecture documentation for RBMS modular monolith project.
- **Approved decisions integrated**: All 22 numbered decisions (1.1–1.22) from the instructions, plus database migration and architectural constraints.
- **Deferred decisions**: Recorded in Section 20 for future resolution.
- **No source code or configuration files modified**: This task documentation only.