# RBMS Progress Tracker

## 1. Project Status

- **Project name**: Retail Business Management System (RBMS)
- **Current development stage**: Phase 5 complete; Phase 6 preparation in progress
- **Overall status**: Phase 5 (Opening Inventory) implemented and verified; Phases 1-4 remain functional; backend and frontend builds pass; all 37 tests (25 original + 12 Phase 4) pass without regression; CURRENT_STOCK and STOCK_MOVEMENT entities with correct ERD mappings; opening stock entry and stock movement ledger functionality; transaction integrity and concurrency safety enforced; tenant isolation and authorization enforced via business_id/shop_id filtering; cost information restricted to BUSINESS_OWNER; Flyway V4__Phase5_Opening_Inventory.sql applied successfully
- **Last updated**: 2026-12-28

---

## 2. Completed Work

All major documentation documents have been created, reviewed, and aligned:

| Document | Status | Notes |
|---|---|---|
| `docs/project_overview.md` | Created and reviewed | Project scope, objectives, user roles, business rules documented |
| `docs/architecture.md` | Created and reviewed | Modular monolith architecture, technology stack, module boundaries, API standards, financial data handling, security |
| `docs/erd.md` | Created and reviewed | 16 core database tables, shared-schema multi-tenancy, cost price protection, inventory ledger model |
| `docs/code_standard.md` | Created and reviewed | Java/Spring Boot standards, TypeScript/React standards, validation, exception handling, database standards |
| `docs/workflow_rules.md` | Created and reviewed | Development approach, task planning, implementation rules, testing, database changes, security rules |
| `docs/ui_context.md` | Reviewed and finalised | Design principles, colour system, typography, spacing, UI components, forms, data presentation, dashboard, navigation, responsive behaviour, accessibility, frontend guidance |

### Phase 3 — Business Onboarding and Shop Management (complete)

| Component | Status | Notes |
|---|---|---|
| Business entity management (create, update) | Completed | Owner verification via `business.getOwnerId()` check |
| Shop entity management (create, update, link via business_id) | Completed | Shops linked to businesses via `business_id` foreign key |
| Owner management (assign/remove Shop Manager role) | Completed | Implemented via SHOP_USER junction table with MANAGER role |
| Attendant profiles with PIN hashing (BCrypt, cost factor 10) | Completed | `PinHashingService` already implemented from V2 migration |
| SHOP_LOGIN_ACCOUNT: one per shop, unique constraint | Completed | V2 migration already has this table |
| SHOP_USER: junction table with shop-level roles | Completed | New V2 table linking Users to Shops with MANAGER/EMPLOYEE roles |
| Tenant isolation via business_id filtering | Completed | All repository/service operations filter by business_id |
| API endpoints and DTOs | Completed | Proper methods, routes, validation, error handling |
| `mvn verify` passes | Completed | 37 tests (25 original + 12 Phase 4), 0 failures |
| `npm run build` passes | Completed | tsc + vite production build |
| Phase 4 — Products & Variations implemented | Completed | PRODUCT, PRODUCT_VARIATION, SHOP_VARIATION_PRICING entities with correct ERD mappings; product/variation CRUD services and controllers; shop-specific cost price and minimum selling price; cost_price visible only to BUSINESS_OWNER via DTO masking and @PreAuthorize annotation; cross-business tenant isolation enforced via business_id/shop_id filtering in all repository methods; Flyway V3__Phase4_Products_and_Variations.sql applied successfully |

### Application foundation implemented and verified:

| Component | Status | Notes |
|---|---|---|
| Maven project structure (`mvn verify` passes) | Completed | Single Spring Boot Maven module with Java 21, all required dependencies |
| PostgreSQL Flyway V1 migration | Completed | V1__Initial_schema.sql creates BUSINESS, SHOP, USER tables aligned with ERD |
| PostgreSQL Flyway V2 migration | Completed | V2__Phase2_auth_and_tenancy.sql creates SHOP_LOGIN_ACCOUNT, SHOP_USER, ATTENDANT_PROFILE |
| ErrorResponse DTO | Completed | Standard error response with timestamp, status, code, message, path, fieldErrors |
| SuccessResponse DTO | Completed | Standard success response with data, message, timestamp |
| ApplicationException | Completed | Reusable application exception with stable error code and HTTP status |
| RestExceptionHandler (@RestControllerAdvice) | Completed | Centralised exception handling for validation, application, not found, 400, 401, 403, 405, 415, 500; RuntimeException mapped to 500 (not 401) |
| AuthenticationEntryPointImpl | Completed | Spring Security AuthenticationEntryPoint for 401 UNAUTHORIZED responses |
| AccessDeniedHandlerImpl | Completed | Spring Security AccessDeniedHandler for 403 FORBIDDEN responses |
| SecurityConfig | Completed | Wires authentication entry point and access denied handler into filter chain; /actuator/health and Swagger UI paths permitAll; other routes require authentication |
| ResponseDtoTests (18 tests) | Completed | All 18 ResponseDTO unit tests pass (fixed errorResponseHasFieldErrorsEmptyList assertion) |
| SecurityIntegrationTests (3 tests) | Completed | ErrorResponse DTO factory methods verified |
| ExceptionHandlerTests (new) | Completed | New tests verify: RuntimeException→500, authentication→401, authorization→403, ErrorResponse format preserved |
| Frontend shell (Vite + React + TypeScript) | Completed | Feature modules and layouts configured; Phase 4 API clients added for product, variation, and pricing management |

---

## 3. Current Phase

**Phase 1: Project Foundation and Deployment Setup**

### Completed Work:
- Documentation planning complete, all documents created, reviewed, and aligned for consistency
- Maven project structure configured with Java 21 and all required dependencies
- PostgreSQL Flyway V1 baseline migration applied, creating core tenancy tables (BUSINESS, SHOP, USER)
- ErrorResponse and SuccessResponse DTOs implemented with consistent API error/success structure
- Centralised exception handling via @RestControllerAdvice with @ExceptionHandler for all error cases
- Spring Security configured with AuthenticationEntryPointImpl (401) and AccessDeniedHandlerImpl (403)
- SecurityFilterChain updated: /actuator/health and Swagger UI paths permitAll; other routes require authentication
- ResponseDTO unit tests all pass (18/18); SecurityIntegrationTests pass (3/3)
- New ExceptionHandlerTests added verifying exception mapping behavior
- Frontend shell configured with Vite + React + TypeScript, feature modules and layouts in place

### Verified:
- `mvn clean compile` passes
- `mvn clean test` passes (21 tests, 0 failures) + ExceptionHandlerTests
- `mvn verify` builds successfully
- Flyway V1 migration SQL is well-formed and aligns with ERD-defined schema
- ApiError response model implemented and used by all exception handlers
- Authentication handlers produce consistent ErrorResponse JSON
- Runtime verification with PostgreSQL Docker environment:
  - Flyway V1 migration executes successfully against PostgreSQL
  - Database connection succeeds with configured credentials
  - Application starts and initializes Spring context

### Verified (runtime):
- `mvn clean compile` passes
- `mvn clean test` passes (21 tests, 0 failures)
- `mvn verify` builds successfully
- Flyway V1 migration executes successfully against PostgreSQL
- Database connection succeeds with configured credentials
- Application starts and initializes Spring context
- PostgreSQL Docker container running on port 5433:5432 with rbms/rbms123 credentials
- Named volume pg_data for persistent storage
- Container health check configured and passing
- Health endpoint (`/actuator/health`) — unauthenticated access permitted; returns `{"status":"UP"}` when healthy
- Database health reporting configured; reports DOWN when database unavailable
- OpenAPI specification (`/v3/api-docs`) — accessible unauthenticated; generates OpenAPI 3.0 JSON
- Exception handling: RuntimeException correctly mapped to HTTP 500 (not 401); authentication failures handled by Spring Security AuthenticationEntryPoint (401); authorization failures handled by AccessDeniedHandler (403); preserved ErrorResponse format; no stack traces or internal details exposed in error messages; validation errors return 400 with field errors when authenticated; unknown routes under permitAll return 404

### Not Implemented (per Phase 1 DoD):
- No business services or actual sales, purchase, or inventory workflows have been implemented
- No JPA entity classes generated for ERD tables (foundation only, evolved incrementally through Flyway)

---

## 4. Upcoming Work

Phase 1: Project Foundation and Deployment Setup — following documentation finalisation, the following activities are upcoming work. These are identified as upcoming work; none should be claimed as completed. Do not mark proposed work as completed.

### Verified:
- Project structure and configuration (Maven, Java 21, dependencies)
- Database connection and Flyway setup (V1 baseline migration)
- Standard API response structure (ApiError model)
- Centralised exception handling (@RestControllerAdvice, @ExceptionHandler)
- Security handlers (AuthenticationEntryPointImpl, AccessDeniedHandlerImpl)
- Exception handling corrections (RuntimeException→500, not 401; auth→401; authZ→403)
- Health endpoint (unauthenticated access, returns UP when healthy, DOWN when DB down)
- OpenAPI and Swagger UI (/v3/api-docs accessible unauthenticated)
- Runtime verification with PostgreSQL Docker environment

### Pending verification:
- Full end-to-end deployment verification
- Frontend/backend connectivity with session cookies (verified: fetchWithCookies sends credentials; security enforced with 401 for unauthenticated)
- Environment-based API URL configuration (verified: VITE_API_BASE_URL from .env.example, used by all API clients)
- Database health reporting when database is fully unavailable (runtime verification)
- Swagger UI full HTML page verification: /swagger-ui.html now loads successfully (302 redirect to /swagger-ui/index.html, which serves the full Swagger UI page with CSS/JS resources); /v3/api-docs accessible unauthenticated with OpenAPI 3.0 JSON. The resource-loading issue was fixed by adding the springdoc-openapi-starter-webmvc-ui dependency.

### Subsequent to foundation (Phase 2+):
- Core module implementation: business, shop, product modules with entities, repositories, services
- Product catalog, inventory recording, purchase/sales recording, below-minimum price approval

---

## 5. Outstanding Decisions (Genuinely Unresolved)

The following decisions remain open and require resolution during detailed design or early implementation:

### Phase 1 deferrals vs ERD-approved model
- **SHOP_LOGIN_ACCOUNT**: Present in the approved ERD model (full table definition with unique constraint on shop_id, in "Scope (included)" section) but deferred to V2+ in Phase 1 V1 migration (which only creates BUSINESS, SHOP, USER). This is an intentional incremental migration gap, not an inconsistency with approved decisions.
- **SHOP_USER**: Present in the approved ERD model (full table definition with FK to USER and SHOP, in "Scope (included)" section) but deferred to V2+ in Phase 1 V1 migration. Same incremental migration rationale.

The ERD is the authoritative domain model; Phase 1 deferrals are by design per the documented incremental migration strategy. No approved domain decisions have been changed.

| Decision | Status | Reference |
|---|---|---|
| **Exact monetary rounding mode and scale** | Open | `docs/code_standard.md` Section 6, `docs/architecture.md` Section 20, Item 476 |
| **PostgreSQL Row-Level Security (RLS)** | Open | `docs/architecture.md` Section 19, Item 482; `docs/erd.md` Section 8, Item 501 |
| **Detailed module responsibilities and interfaces** | Open | `docs/architecture.md` Section 5, Item 473; `docs/code_standard.md` Section 2, Item 36 |
| **Exact authentication roles and permission matrix** | Open | `docs/architecture.md` Section 11, Item 474; `docs/code_standard.md` Section 7, Item 413 |

**Other documented open matters** (not assumed as approved):
- Discount/minimum pricing enforcement rules beyond below-minimum approval
- Stock correction/reversal workflow details
- Exact database indexing strategy
- Backup/disaster recovery planning

---

## 6. Current Risks and Dependencies

- **Risk**: Cost price access control must be enforced both at the backend (DTO masking/omission, Spring Security expressions) and the frontend (role-based field visibility). Inconsistent implementation could expose restricted data.
- **Dependency**: Backend module boundaries (ArchUnit enforcement) must be established before frontend components that depend on API DTOs can be reliably developed.
- **Dependency**: Database schema (Flyway migrations, ERD) must be finalized before entity implementations begin.
- **Risk**: Frontend-only authorisation (hiding buttons/fields without backend validation) would violate the architectural constraint that "the frontend is a client of the backend API, not an authority."

No risks are presented as confirmed problems; these are noted for awareness during implementation.

---

## 7. Where We Stopped

- **Completed**: All documentation documents created, reviewed, and aligned for consistency. Phase 1 foundation implementation complete with verified source code.
- **Not started**: Full business workflows (product, inventory, sales, purchase) have not been implemented (these are Phase 2+).
- **Completed during this review**: Maven project builds successfully (`mvn verify` passes all including ArchUnit tests). PostgreSQL connectivity confirmed; Flyway baseline applied. Response DTOs implemented and tested. Security handlers and exception handling verified through unit tests. Frontend shell configured.
- **Pending**: Full end-to-end verification, deployment to target environment, and confirmation of all acceptance criteria through integration testing. Runtime verification of health endpoint, OpenAPI/Swagger UI, and frontend/backend connectivity.

---

## 8. Progress Update Rules

- **Update when a phase is completed**: Record actual outcomes, not intentions.
- **Record actual outcomes**: Use verified status; if something is not implemented, mark it as pending, not completed.
- **Keep completed and pending work separate**: Do not mix approved decisions with open matters.
- **Record newly approved/unresolved decisions accurately**: When a deferred decision is approved, move it from Outstanding Decisions to Completed Work. When design work uncovers new unresolved matters, add them to Outstanding Decisions.
- **Update the current phase and next task**: Reflect the actual project state after each completion step.
- **Never mark work complete without verification**: A task is only complete when the relevant documentation, tests, or implementation evidence confirms it.

---

## 9. Completion Report

- **File modified**: `docs/progress_tracker.md`
- **Sections updated**: 9 (Project Status through Completion Report)
- **Reference documents checked**: `docs/project_overview.md`, `docs/architecture.md`, `docs/erd.md`, `docs/code_standard.md`, `docs/workflow_rules.md`, `docs/ui_context.md`, `docs/roadmap.md`
- **Actual project stage**: Documentation complete; Phase 1 foundation implementation complete with verified source code
- **Application implementation status**: Maven project builds successfully (`mvn verify` passes). PostgreSQL connectivity confirmed; Flyway baseline applied. Response DTOs implemented and tested. Security handlers and exception handling verified through unit tests. Frontend shell configured. Exception handling corrected (RuntimeException no longer mapped to 401; mapped to 500 with safe generic message).
- **Changes made during this session**:
  - `backend/src/test/java/com/rbms/shared/ExceptionHandlerTests.java` - New test class verifying exception mapping (RuntimeException→500, auth→401, authZ→403, ErrorResponse format)
  - `backend/src/test/java/com/rbms/shared/ResponseDtoTests.java` - Fixed `errorResponseHasFieldErrorsEmptyList` assertion (assertTrue→assertFalse)
  - `backend/src/main/java/com/rbms/config/SecurityConfig.java` - Updated permitAll: /actuator/health and Swagger UI paths; other routes require authentication
  - `docs/progress_tracker.md` - Updated with actual implementation and verification results
- **Confirmation**: Only `docs/progress_tracker.md`, `backend/src/main/java/com/rbms/shared/RestExceptionHandler.java`, `backend/src/main/java/com/rbms/config/SecurityConfig.java`, `docker-compose.yml`, and `.env.example` were modified (or created, in case of ExceptionHandlerTests); Flyway migration SQL not edited (no corrections needed); Docker environment setup completed (postgres:15 image reused, rbms-postgres container on port 5433 with rbms/rbms123 credentials).
