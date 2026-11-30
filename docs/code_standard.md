# RBMS Coding Standards

## 1. General Coding Principles

- **Readability and simplicity**: Code should be easy to read and understand. Prioritize clear, straightforward implementations over complex abstractions.
- **Single responsibility**: Each class, method, and module should have one well-defined purpose. A module should not try to solve problems outside its responsibility.
- **Avoid unnecessary abstraction**: Do not create layers of indirection or generic patterns just for the sake of flexibility. YAGNI — you aren't going to need it.
- **Avoid duplicated logic**: Centralise repeated logic in a single location. If similar code appears in multiple places, refactor it into a shared utility or service.
- **Meaningful names**: Use clear, descriptive names for classes, methods, variables, and packages. Avoid abbreviations that are not widely understood.
- **Explicit over implicit**: Favor explicit code and configuration over implicit magic. When in doubt, make the behavior clear and discoverable.
- **Keep it simple**: Complexity should be added only when business requirements genuinely require it. For the MVP, keep implementations focused and minimal.

> **Do not invent new business requirements** to justify complexity. If a requirement is not documented, document it as unresolved rather than designing for it.

## 2. Backend Standards (Java and Spring Boot)

### Package and Class Organisation

The backend is a **modular monolith** organized into Maven modules with clear responsibilities. The module structure is:

| Module | Responsibility |
|---|---|
| `shared` | Cross-cutting utilities used by multiple modules: constants, exceptions, base DTOs, pagination support. Does not depend on any other business module. |
| `identity` | User authentication and authorization, role management, password handling, session management. Owns the user entity and credentials. |
| `business` | Business entity management, business-level settings, user assignment to businesses. Coordinates the relationship between businesses and their shops. |
| `shop` | Shop entity management, shop settings, per-shop user roles. Acts as the boundary for inventory and sales data isolation. |
| `product` | Product catalog management, product variations (e.g., size, color), product categorization. Products are scoped to a business and shared across shops. |
| `inventory` | Stock level tracking, stock movement recording, inventory adjustments, low-stock alert logic. Maintains the current-stock balance and the stock movement ledger. |
| `purchase` | Supplier purchase recording, purchase order receipt, cost valuation tracking. Links to inventory when stock is received. |
| `sales` | Sales transaction recording, sale validation, revenue tracking. Triggers inventory decrement and ledger entry. |
| `audit` | Audit trail management, transaction history records, user action logging. Separate from the domain transaction ledger (inventory module). |
| `reporting` | Query generation for business reports, sales summaries, stock valuation reports, performance metrics. Reads from the shared schema but organizes data for business-user consumption. |

- **Dependency flow**: Dependencies flow downward toward the `shared` module. The `identity` module is depended on by all other modules. The `business` module is the top-level container; `shop` depends on `business`.
- **Module boundaries**: Each module owns its domain logic, repository layer, and service layer concerns. Modules must not share internal implementation details; they communicate only through well-defined interfaces (Spring beans, DTOs, or database contracts).
- **ArchUnit enforcement**: All module boundaries are enforced using ArchUnit tests. These tests verify, for example, that the `purchase` module cannot directly call the `sales` module's repository, and that the `inventory` module cannot directly access the `product` module's entities without going through the `product` module's service layer.

### Naming Conventions

- **Classes**: UpperCamelCase, e.g., `ProductService`, `ShopUserRepository`
- **Methods**: lowerCamelCase, e.g., `findByBusinessIdAndShopId()`, `calculateTotalCost()`
- **Variables**: lowerCamelCase, e.g., `businessId`, `unitPrice`, `currentStock
- **Constants**: UPPER_SNAKE_CASE, e.g., `MAX_RETRY_ATTEMPTS`, `DEFAULT_PAGE_SIZE`
- **Files**: Match the class name, e.g., `ProductService.java`
- **Enum values**: UPPER_SNAKE_CASE for predefined sets, e.g., `ROLE_OWNER`, `ROLE_MANAGER`, `ROLE_EMPLOYEE`
- **Database tables and columns**: snake_case, as defined in the ERD (e.g., `business_id`, `shop_id`, `product_id`, `variation_id`). Do not rename database columns in entity classes to camelCase; keep the mapping explicit via `@Column(name = "business_id")`.

### Controller Responsibilities

- Controllers are **thin adapters** that extract DTOs from the request, call service methods, and return DTOs in the response.
- **Business rules, validation, and state transitions reside in the service layer**, not in controllers.
- Controllers must not contain business logic, loops, or complex conditionals.
- Controllers must not directly access database entities or repositories.
- Controllers must validate incoming DTOs using Jakarta Bean Validation (`@Valid` or `@Validated` on controller method parameters).
- Return appropriate HTTP status codes:
  - `200 OK` for successful read operations
  - `201 Created` for successful create operations
  - `204 No Content` for successful delete operations (when appropriate)
  - `400 Bad Request` for validation failures
  - `401 Unauthorized` for missing/invalid authentication
  - `403 Forbidden` for authenticated users lacking permission
  - `404 Not Found` when a requested entity does not exist
  - `409 Conflict` for business rule violations (e.g., selling a product with zero stock)
  - `422 Unprocessable Entity` for business rule violations
  - `500 Internal Server Error` for unexpected exceptions (never expose stack traces)

### Service and Application-Layer Responsibilities

- **Business rules, validation, and state transitions reside in the service layer**.
- Services must enforce **tenant isolation** by filtering all queries by `business_id` and `shop_id` context.
- Services must not rely on frontend validation for security or correctness.
- Services must perform **business validation** using Jakarta Bean Validation for input constraints and custom validators for business rules.
- Services must handle **transaction boundaries** appropriately (see Database and Persistence Standards).
- Services must **not expose sensitive fields** (e.g., `cost_price`) to unauthorized roles. Use DTOs to control field visibility.
- Services must **not place business rules exclusively inside controllers**.

### Domain and Business Logic

- Domain entities (JPA entities) should be **thin**: they hold data and relationships, but contain little to no business logic.
- **Business logic resides in service methods or dedicated domain services**, not in entity classes or repositories.
- Use **enums** where appropriate (e.g., `role { "OWNER"|"MANAGER"|"EMPLOYEE" }`, `reason { "PURCHASE"|"SALE"|"OPENING_INVENTORY"|"ADJUSTMENT"|"REVERSAL" }`), but allow open strings for flexible variation types (dimension_type in PRODUCT_VARIATION).
- **Do not use floating-point types for monetary calculations**. All monetary values must use Java `BigDecimal` for calculation precision.

### Repository Responsibilities

- Repositories must **always include `business_id` and `shop_id` filters** in their queries. It is a hard requirement that no DAO method omits the business/shop filter; ArchUnit tests enforce this.
- Repositories should use **Spring Data JPA` methods` or custom `@Query` annotations. Avoid writing native SQL queries that bypass the module boundary.
- Repositories must **not contain business logic**. Queries that involve business rules (e.g., "available stock") must be implemented in the service layer.
- Repositories must **not return entities from another business**. If a query could potentially return data from another business, it must be scoped by `business_id`.

### DTOs and Entity Separation

- **Entities** (JPA entities) map database rows. They should not be directly exposed in API responses.
- **DTOs** (Data Transfer Objects) shape the data sent to and received from the frontend. They control field visibility, naming, and validation.
- **Map entities to DTOs** in the service layer using a mapping library (e.g., MapStruct) or manual mapping. Do not expose entity references directly.
- **DTOs for different contexts**: A single entity may have multiple DTOs for different use cases (e.g., a `ProductDto` for shop managers that omits `cost_price`, and a `ProductOwnerDto` for business owners that includes it).
- **Never transfer entities directly** between modules or to the frontend. Always use DTOs.

### Dependency Injection

- Use **constructor injection** for all dependencies. Avoid setter injection or field injection.
- Dependencies should be **program to interfaces, not implementations**.
- The `shared` module should be the foundation; other modules depend on it, but it should not depend on any business module.

### Transaction Management

- Use **`@Transactional`** on service methods that modify database state.
- **Transaction boundaries** should be at the service method level, not at the controller or repository level.
- **All inventory operations** (stock movement, balance update) must happen within the **same transaction**. If the ledger entry fails, the balance change must be rolled back, and vice versa.
- **Read-only transactions** should use `@Transactional(readOnly = true)` to optimize performance.
- **Never mix transactional and non-transactional operations** within the same method without a clear rationale.

### Configuration and Environment Variables

- Use **Spring Boot `application.yml`/`application.properties`** for configuration.
- **Do not hardcode values** that may change per deployment (e.g., timezone defaults, currency preferences, rounding modes).
- **Environment variables** should be used for secrets and deployment-specific settings, not hardcoded in source.
- **Feature flags** should be managed through configuration, not code changes.

### Avoiding Direct Access to Another Module's Internal Implementation

- **No module may directly access another module's internal repositories or implementation details**. All cross-module data access must go through the target module's service layer API.
- **ArchUnit rules** verify that, for example:
  - The `purchase` module cannot directly depend on the `sales` module's entities.
  - The `inventory` module must access `product` entities only through the `product` module's service API.
  - All repository queries must include `business_id` and `shop_id` filters.
  - The `costPrice` field on the `product` entity is only accessible from the `identity` module (where the user's role is checked) and the `reporting` module (which runs under owner context).
- If a module needs data from another module, it must request it through a **well-defined service method or DTO**, not by direct repository access.

## 3. Frontend Standards (React and TypeScript)

### Component Organisation

- The frontend is organized by feature area, mirroring the backend module structure:
  - `src/features/Identity/`, `src/features/Business/`, `src/features/Shop/`, `src/features/Product/`, `src/features/Inventory/`, `src/features/Purchase/`, `src/features/Sales/`, `src/features/Reporting/`
- Each feature folder contains:
  - `api.ts`: API client functions for the corresponding backend endpoints.
  - `types.ts`: TypeScript types specific to the feature, aligned with backend DTOs.
  - `components/`: Sub-components used within that feature.
  - `hooks/`: Custom React hooks for data fetching, form validation, etc.
  - `constants.ts`: Feature-specific constants (e.g., statuses, labels).
- **Shared components** go into `src/components/` (feature-agnostic reusable components like buttons, tables, modals).
- **Page components** go into `src/features/<feature>/components/`.

### Naming Conventions

- **Components**: PascalCase, e.g., `ProductList`, `SaleForm`, `UserProfile`
- **Hooks**: lowerCamelCase with "use" prefix, e.g., `useProductList()`, `useSaleForm()`
- **Constants**: UPPER_SNAKE_CASE, e.g., `STATUS_ACTIVE`, `MAX_QUANTITY`
- **TypeScript types**: PascalCase or lowerCamelCase, exported from `types.ts`
- **API endpoint names**: camelCase, e.g., `fetchProductList()`, `createSale()`

### TypeScript Usage and Type Safety

- **All API request/response shapes must be represented as TypeScript types** in `types.ts`, aligned with backend DTOs.
- **Never use `any`** unless absolutely necessary. If used, annotate with a comment explaining why.
- **Use interfaces for object shapes** and `type` for unions/literals.
- **Strict TypeScript mode** should be enabled (`"strict": true` in `tsconfig.json`).
- **Avoid type assertions** (`as any`); if a type seems wrong, investigate the cause rather than suppressing the type error.

### Component Responsibilities

- **Presentational components** receive data via props and emit events. They know nothing about data fetching, state management, or business rules.
- **Container components** (or hooks) handle data fetching, state management, and business logic. They pass data down to presentational components via props.
- **Components must not directly call backend APIs** except through the provided `api.ts` functions.
- **Components must not contain business logic** such as pricing rules, inventory calculations, or authorization checks. These reside in services or hooks.
- **Keep components small and focused**. If a component becomes too large, split it into smaller sub-components.

### Reusable Components

- reusable components go into `src/components/` and are feature-agnostic.
- reusable components should accept **props with clear types** and **not assume specific business context**.
- **Avoid over-engineering** reusable components for hypothetical future use cases. Build what is needed, when it is needed.
- **Document component props** using JSDoc or TypeScript comments.

### API Communication

- The frontend calls the backend REST APIs via `fetch` or `axios` with JSON bodies.
- **All API calls include the session cookie** (HttpOnly, Secure, SameSite=Lax configured by the backend) for authentication.
- **API response data is mapped to TypeScript types**; any shape mismatch triggers a type error at compile time.
- **Error handling is centralized in the API client**; network errors and 4xx/5xx responses are handled consistently across the application.
- **API endpoints are versioned** at the path level (e.g., `/api/v1/...`) to allow controlled evolution.
- **Do not hardcode API URLs** in component code. Use the provided `api.ts` functions.

### State Management

- **For the MVP, React state (`useState`, `useReducer`) is sufficient**. Global state (e.g., current user, selected shop) is managed via React Context.
- **No Redux or Zustand is introduced initially**; complexity is added only if the state tree becomes unmanageable.
- **Context providers** should be placed at the top-level application component.
- **Context values** should be minimal and focused (e.g., current user, selected shop, business ID), not the entire application state.

### Form Handling and Validation

- Use **Jakarta Bean Validation constraints** on DTOs for request validation, but validate on the frontend as well for UX.
- **Frontend validation improves user experience** but does **not replace** backend validation.
- **Use controlled components** for form inputs in React.
- **Display validation errors** next to the relevant form field.
- **Show a summary error** at the top of the form if multiple fields have errors.
- **Disable submit button** while a request is pending or while validation errors exist.

### Error and Loading States

- Show a **loading indicator** while API requests are in flight.
- Show **clear error messages** when API requests fail. Error messages should be safe to expose to users (no stack traces, SQL details, or secrets).
- **Handle network errors** gracefully (e.g., "Unable to connect to server. Please try again later.").
- **Preserve form data** on error when appropriate, or clear it based on the error type.

> **Do not introduce a frontend framework or library that has not been approved.** The approved stack is React + TypeScript + Vite.

## 4. Input Validation

### Request Validation (Jakarta Bean Validation)

- Use **Jakarta Bean Validation** for basic input constraints on incoming DTOs.
- Validate incoming DTOs using appropriate constraints (`@NotNull`, `@Size`, `@Pattern`, `@DecimalMin`, `@DecimalMax`, `@Positive`, `@NotBlank`, etc.).
- Use `@Valid` or `@Validated` where appropriate on controller method parameters.
- **Reject malformed, missing or structurally invalid input** before business processing.
- Use **custom validators only when standard constraints are insufficient**.

**Examples**:
- A product name cannot be blank.
- A sale price must be a positive decimal value.
- A quantity must be greater than zero.

### Business Validation

- **Enforce business rules in the appropriate application/domain service**.
- **Do not rely on frontend validation for security or correctness**. Frontend validation can be bypassed and is only for UX.
- **Examples**:
  - A sale cannot proceed when available stock is insufficient.
  - A user cannot modify a product belonging to another business.
  - The selling price must be at or above the minimum selling price for the product.
- **Do not place business rules exclusively inside controllers**.

### How Validation Errors Should Be Handled

- Validation errors should result in a `400 Bad Request` or `422 Unprocessable Entity` response.
- Error responses should follow the consistent API error response structure (see Section 5).
- Error messages should be **safe to expose to users** (no stack traces, SQL details, or secrets).
- Field-level errors should be mapped to form fields in the frontend.

### Why Frontend Validation Does Not Replace Backend Validation

- Frontend code runs on the client and can be bypassed or disabled.
- **Backend validation is the source of truth** for data correctness and security.
- **Never trust input from the client**. Always validate on the backend.
- **Frontend validation improves UX** by providing immediate feedback, but **must not be relied upon** for security or business rule enforcement.

### Avoiding Duplicating Business Rules Inconsistently

- **Business rules should live in one place**: the service layer.
- If the same rule appears in both frontend and backend, **the backend rule is authoritative**.
- If the frontend needs to check a rule before sending a request, **extract the rule into a shared utility** or invoke the backend validation endpoint first.
- **Do not duplicate business rules** in multiple places with potentially different behavior. If a rule changes, update it in the service layer only.

## 5. Exception and Error Handling

### Centralised Backend Exception Handling

- Use **`@RestControllerAdvice`** and **`@ExceptionHandler`** for centralised exception handling.
- All exceptions should be handled through the centralised advice, not individually in each controller.

### Spring Security Authentication and Access-Denied Handling

- **`AuthenticationEntryPoint`** for unauthenticated requests (returns 401).
- **`AccessDeniedHandler`** for authenticated users lacking permission (returns 403).
- Their response format should follow the same API error contract as other exceptions, ensuring consistent error responses across all failure types.

### Consistent API Error Response Structure

Every API error response must follow this structure:

| Field | Type | Description |
|---|---|---|
| `timestamp` | `Instant` (ISO-8601) | When the error occurred |
| `status` | `int` | HTTP status code |
| `code` | `string` | Application-specific error code (stable, suitable for frontend handling) |
| `message` | `string` | Human-readable message understandable and safe to expose to API consumers |
| `path` | `string` | The API endpoint path that triggered the error |
| `fieldErrors` | `Map<String, String>` | Map of field names to their corresponding validation messages, for field-level validation failures |

**Purpose of each field**:
- `timestamp`: Enables correlation with server logs for debugging.
- `status`: Provides the HTTP outcome code directly.
- `error`: Gives a standardized category name compatible with HTTP semantics (e.g., "Bad Request", "Not Found", "Unauthorized"). *(Note: this is implicit in the HTTP status; the field may be included for consistency if the frontend expects it.)*
- `code`: Allows the frontend to take specific action based on the application-level error (e.g., display different error messages or retry logic).
- `message`: Explains what went wrong in terms the user or business can understand.
- `path`: Helps identify which request triggered the error, useful for support tickets.
- `fieldErrors`: Enables redisplay of the form with specific field error messages.

### Appropriate Exception Types

- **`ResourceNotFoundException`**: Raised when a requested entity (product, shop, user) does not exist.
- **`BusinessRuleViolationException`**: Raised when a business rule is violated (e.g., selling a product that has zero stock).
- **`InsufficientStockException`**: Raised when a sale would reduce stock below zero.
- **`DuplicateResourceException`**: Raised when attempting to create a resource that already exists (e.g., duplicate product).
- **`UnauthorizedOperationException`**: Raised when a user attempts an operation outside their authorized business or shop context.
- **`ValidationException`**: Raised when input validation fails.

> **Avoid creating unnecessary exception classes for every minor condition**. Only create exceptions for expected application and business failures.

### Avoiding Swallowed Exceptions

- **Never silently catch and discard exceptions**. If an exception is caught, there should be a meaningful handling path (log, rethrow as a more specific type, or return a proper error response).
- **Log exceptions at the appropriate level**: ERROR for unexpected exceptions, WARN for business rule violations, INFO for significant events.

### Never Exposing Sensitive Information to Clients

- **Never expose stack traces, SQL details, secrets, cost prices, or other sensitive business information** to clients.
- **Before logging or returning error responses, mask/redact** fields such as cost prices, credit card numbers, and session IDs.
- **Error response `message` field** should be user-friendly and safe to expose. It should not contain internal technical details.

## 6. Database and Persistence Standards

### Spring Data JPA and Hibernate Usage

- **Hibernate must not automatically modify production database schemas**. Use Spring Data JPA for mapping, but let Flyway manage schema evolution.
- **`spring.jpa.hibernate.ddl-auto` must be set to `none`** in production. Never allow Hibernate to auto-create or modify tables in production.
- **Use explicit `@Entity` and `@Table` annotations** that match the ERD-defined schema.
- **Do not rely on Hibernate's automatic schema generation** in any environment where data loss could occur.

### Flyway Migration Requirements

- **All schema changes are managed through Flyway**.
- **Migration scripts follow naming convention** `V<version>__<description>.sql`.
- **The baseline migration represents the initial shared-schema state**.
- **Subsequent migrations add tables, columns, indexes or constraints** as business requirements evolve.
- **Never edit an applied migration to change existing database history**. If a correction is needed, create a new corrective migration that follows the already-applied migration.
- **Migrations are tested against an in-memory H2 database during CI** and applied to PostgreSQL on deployment.
- **The Flyway `placeHolders` feature** can be used to pass environment-specific configuration (e.g., database URL, schema name) to migration scripts.

### Entity and Relationship Mapping Conventions

- **Every tenant-owned table carries a `business_id` column**. This is not optional; it is a hard requirement.
- **All entities must have `created_at` and updated_at timestamps** (where applicable), stored as UTC instants.
- **Use `NUMERIC` for monetary columns** and `BigDecimal` in Java. Never use `FLOAT` or `DOUBLE` for money.
- **Use `INTEGER` for ID columns**, `VARCHAR(255)` for variable-length strings (e.g., supplier names), and appropriate PostgreSQL types for other data.
- **Composite unique constraints** should be defined where business rules require uniqueness per business/shopic combination (see ERD unique constraints).
- **Foreign keys** should be defined using `@ManyToOne` or `@OneToOne`/`@OneToMany` as appropriate, with `@JoinColumn` specifying the referenced column.

### Transaction Boundaries

- **Use `@Transactional` on service methods that modify database state**.
- **Transaction boundaries should be at the service method level**.
- **All inventory operations** (stock movement, balance update) must happen within the **same transaction**. If the ledger entry fails, the balance change must be rolled back, and vice versa.
- **Read-only transactions** should use `@Transactional(readOnly = true)`.
- **Never mix transactional and non-transactional operations** within the same method without a clear rationale.

### Database Constraints and Referential Integrity

- **Foreign key constraints** help maintain data integrity, but the primary isolation guard is the application-layer filter by `business_id` and `shop_id`.
- **Partial unique constraints** (e.g., `unique (shop_id, product_id, variation_id)` on CURRENT_STOCK) enforce business rules at the database level where possible.
- **Tenant isolation** is enforced through `business_id` on every tenant-owned record, validated through application-layer filters and ArchUnit boundary tests.
- **Do not rely only on application-layer filtering where database constraints can enforce the relationship**.

### Tenant Isolation Using Business Ownership

- **Every table that belongs to a business carries a `business_id` FK {not null}**.
- **Shops belong to exactly one Business** (SHOP.business_id FK {not null}).
- **Products belong to exactly one Business** (PRODUCT.business_id FK {not null}).
- **Product variations belong to exactly one Business and one Product** (PRODUCT_VARIATION.business_id FK {not null}, PRODUCT_VARIATION.product_id FK {not null}).
- **Shop pricing belongs to exactly one Business and one Shop** (SHOP_VARIATION_PRICING.business_id FK {not null}, SHOP_VARIATION_PRICING.shop_id FK {not null}).
- **Purchase items must reference variations belonging to the same Business as the purchase's shop** (PURCHASE_ITEM.business_id consistency requirement).
- **Sale items must reference variations belonging to the same Business as the sale's shop** (SALE_ITEM.business_id consistency requirement).
- **Stock movements must reference source records that belong to the same Shop and Business** (STOCK_MOVEMENT business_id derived from shop).
- **Below-minimum approvals must reference the correct sale item and an authorised Business Owner** (BELOW_MINIMUM_APPROVAL).
- **Attendant transaction attribution must reference the correct attendant profile** (STOCK_MOVEMENT user_id, ATTENDANT_PROFILE).

### BigDecimal for Java Monetary Values and NUMERIC in PostgreSQL

- **All monetary values must use Java `BigDecimal` for calculation precision**.
- **Database columns for monetary values must use PostgreSQL `NUMERIC` type**.
- **Rounding rules**: Until confirmed otherwise, calculations should use `BigDecimal.ROUND_UNNECESSARY` where possible, falling back to `HALF_UP` for cases where the calculation result must be rounded to a specific scale.
- **NGN (Nigerian Naira) is the proposed initial currency**; rounding rules require confirmation before final release.

> **Strict constraint**: No floating-point types (FLOAT, DOUBLE) are permitted for monetary calculations or database storage.

### Avoiding N+1 Queries and Unnecessary Database Access

- **Use `@EntityGraph` or `FetchType.EAGER`** (sparingly) where appropriate to prevent N+1 query problems, but prefer explicit query control.
- **Use Spring Data JPA `Pageable` and projections/interfaces** for efficient data retrieval.
- **Avoid unnecessary database access** in loops. If you need to fetch data for multiple items, use batch fetching or a single query with `IN` clause.
- **Use `@QueryHints`** or native SQL sparingly; prefer JPQL with proper fetch plans.

### Never Modifying Applied Flyway Migration History

- **Never edit an applied migration to change existing database history**. If a correction is needed, create a new corrective migration that follows the already-applied migration.
- **The Flyway `placeHolders` feature** can be used to pass environment-specific configuration to migration scripts.
- **If a migration fails**, follow the Flyway recovery procedures before retrying.

## 7. Security Standards

### Backend Authentication and Authorisation

- **Spring Security** is the approved authentication and authorization framework.
- **Authentication and authorization must be enforced on the backend**. Even if the frontend hides a button or disables a field, the backend must still reject unauthorized requests. The frontend is a client of the backend API, not an authority.
- **Server-managed sessions**: The backend creates a session upon successful login. The session ID is transmitted to the client via a cookie.
- **Cookie attributes**: The cookie is marked `HttpOnly` (inaccessible to JavaScript), `Secure` (transmitted only over HTTPS), and `SameSite=Lax` (prevents CSRF from other sites). These attributes are configured at the Spring Security level.
- **CSRF protection**: Spring Security's CSRF protection is enabled for all state-changing endpoints. CSRF tokens are managed automatically for HTML form submissions.

### Business-Level Tenant Isolation

- **Every repository method and service operation accepts the current business ID and shop ID as context**. Queries automatically filter by these IDs. It is a hard requirement that no DAO method omits the business/shop filter; ArchUnit tests enforce this.
- **Backend operations must enforce business ownership**. Even if the frontend filters data, the backend must still validate ownership.
- **Use appropriate foreign keys, constraints and automated cross-business access tests** (ArchUnit) to help maintain data integrity, but the primary isolation guard is the application-layer filter.
- **Cross-business isolation tests**: ArchUnit tests verify that a query scoped to business A never returns data from business B.

### Protecting Restricted Cost and Pricing Information

- **Product cost prices and cost valuations are marked as owner-sensitive**.
- **The `product` entity has a `costPrice` field that is only visible to users with the `BUSINESS_OWNER` role**.
- **Shop managers and employees see only the retail sale price**; the cost price field is either omitted from their DTOs or masked to `null`.
- **ArchUnit tests enforce that the `costPrice` field is only accessible from the `identity` module** (where the user's role is checked) and the `reporting` module (which runs under owner context).
- **Cost price protection is not just a frontend filter**; it is a backend access control concern.

### Password and PIN Hashing

- **PINs must be stored as hashes, never plaintext**. Use a strong one-way hashing algorithm (e.g., BCrypt, Argon2) for PIN hashing.
- **Passwords** (for user authentication) must also be stored as hashes using BCrypt or Argon2.
- **Never store PINs or passwords in plaintext** under any circumstances.
- **Hashing service** should be a Spring bean, injected where needed, with a consistent algorithm and cost factor.

### Secure Session Handling

- **Server-managed sessions** with Secure, HttpOnly cookies.
- **Cookie attributes**: `HttpOnly`, `Secure`, `SameSite=Lax`.
- **Session timeout**: Configure an appropriate session timeout. Inactive users should be logged out.
- **Concurrent session control**: Optionally limit the number of concurrent sessions per user.

### CSRF Protection

- **Spring Security's CSRF protection is enabled** for all state-changing endpoints.
- **CSRF tokens are managed automatically** for HTML form submissions.
- **API endpoints that use JSON over POST/PUT/DELETE** should either:
  - Include a CSRF token in the request body or header, or
  - Be exempt from CSRF if they are intended for API usage only (configured via Spring Security).
- **Do not disable CSRF protection** without a clear rationale and understanding of the risks.

### Avoiding Sensitive Information in Logs

- **Never log passwords, session identifiers, secrets, cost prices, or other sensitive business information**.
- **Mask/redact sensitive data** before logging. Use JSON log format so that log entries can be parsed and queried effectively, but ensure sensitive fields are masked.
- **Include a unique request correlation ID** in every log entry to trace a request across module boundaries.
- **Use appropriate log levels**:
  - `ERROR`: Unexpected exceptions and system failures.
  - `WARN`: Business rule violations, security failures, unusual conditions.
  - `INFO`: Significant application events (startup, shutdown, major state changes).
  - `DEBUG`: Detailed operational details (request parameters, field values) — enabled in development only.

> **No sensitive information in logs**: Before logging, mask or redact cost prices, credit card numbers, session IDs, PINs, and any other sensitive business data.

### Never Trusting Client-Supplied Business Ownership or Permissions

- **The frontend is a client of the backend API, not an authority**. Even if the frontend shows a button or hides a field, the backend must still validate authorization.
- **Never trust `business_id` or `shop_id` values supplied by the client** without verification. Always validate that the authenticated user owns the business or shop in question.
- **Authorization decisions must be made in the backend** using Spring Security expressions and the authenticated user's role and business context.
- **Example**: `@PreAuthorize("hasRole('BUSINESS_OWNER') or #shop.business.id == authentication.principal.business.id")` ensures a user can only operate within their authorized business.

## 8. Testing Standards

### Approved Testing Stack

- **JUnit 5** for automated tests.
- **Mockito** for isolated unit tests where appropriate.
- **Spring Boot integration tests**.
- **Testcontainers** for realistic database integration tests.
- **ArchUnit** for architecture enforcement.

### Unit Tests

- **JUnit 5 + Mockito** for individual service methods with mocked dependencies.
- Test individual service methods in isolation, mocking external dependencies (repositories, external services, etc.).
- **Cover happy paths and error paths** for each service method.
- **Test business rules** such as stock overselling prevention, cost price access control, tenant isolation, and validation.

### Integration Tests

- **Spring Boot integration tests** with an in-memory H2 database for fast feedback.
- **Testcontainers with PostgreSQL** for realistic database integration tests.
- **Test critical workflows**: opening inventory recording, purchase receipt, sales recording with inventory decrement, below-minimum price approval, stock movement ledger consistency.
- **Verify transactional consistency**: ensure that inventory operations are atomic (ledger + balance within the same transaction).
- **Test tenant isolation**: verify that queries scoped to business A never return data from business B.

### Architecture Tests (ArchUnit)

- **ArchUnit tests** are integrated into the Maven build (`mvn verify`) and fail the build if any rule is violated.
- **Verify module boundaries**: e.g., the `purchase` module cannot directly call the `sales` module's repository.
- **Verify cross-business isolation**: queries scoped to one business should not return data from another.
- **Verify entity access control**: e.g., the `costPrice` field is only accessible under `BUSINESS_OWNER` context.
- **Verify transactional behavior**: inventory operations must be transactional.

### What Tests Must Cover

- **Important business rules**: stock overselling prevention, minimum price enforcement, below-minimum approval workflow, cost price access control.
- **Tenant isolation**: queries and operations must be scoped to the correct business and shop.
- **Authorisation**: users can only perform operations within their authorized role and business context.
- **Inventory consistency**: stock movements, current_stock balances, and the ledger must remain consistent.
- **Validation**: input validation, business rule validation, and error handling.
- **Audit trails**: business transactions and security events are recorded with sufficient detail.
- **No negative stock**: the system must prevent inventory from going below zero.

> **Tests must be written alongside implementation**. Do not write tests after the fact; incorporate them as part of the development cycle.

## 9. API Standards

### REST Conventions

- Use **RESTful API design** principles.
- **Resources are identified by URIs** (e.g., `/api/v1/products`, `/api/v1/shops/{id}`).
- **HTTP methods map to operations**:
  - `GET` / `/api/v1/products` — List products
  - `GET` / `/api/v1/products/{id}` — Get product by ID
  - `POST` / `/api/v1/products` — Create product
  - `PUT` / `/api/v1/products/{id}` — Update product
  - `DELETE` / `/api/v1/products/{id}` — Delete product
  - `GET` / `/api/v1/sales` — List sales
  - `POST` / `/api/v1/sales` — Create sale
  - etc.

### JSON Request and Response Structures

- **All API requests and responses use JSON**.
- **Request DTOs** should be validated using Jakarta Bean Validation.
- **Response DTOs** should shape the data appropriately for the frontend, controlling field visibility and naming.
- **Response DTOs should not expose internal entity references** or sensitive fields (e.g., `cost_price`).

### HTTP Methods and Status Codes

- **Standard HTTP status codes** should be used as defined in Section 5.
- **Successful responses**:
  - `200 OK` for successful read operations
  - `201 Created` for successful create operations (include resource location in `Location` header or response body)
  - `204 No Content` for successful delete operations
- **Error responses**:
  - `400 Bad Request` for validation failures
  - `401 Unauthorized` for missing/invalid authentication
  - `403 Forbidden` for authenticated users lacking permission
  - `404 Not Found` when a requested entity does not exist
  - `409 Conflict` for business rule violations
  - `422 Unprocessable Entity` for business rule violations
  - `500 Internal Server Error` for unexpected exceptions (never expose stack traces)

### Consistent Error Responses

- All API error responses must follow the consistent error response structure defined in Section 5 (timestamp, status, code, message, path, fieldErrors).

### DTO-Based API Contracts

- **API contracts are defined by DTOs**; the frontend maps responses to TypeScript types.
- **Do not change API contracts without coordinating** with the frontend team. API changes may require frontend updates.
- **Version API endpoints** at the path level (e.g., `/api/v1/...`) to allow controlled evolution.

### Authentication and Authorisation Requirements

- **All state-changing endpoints** must require authentication.
- **Authorisation must be enforced** on the backend using Spring Security, regardless of what the frontend displays.
- **Public read-only endpoints** may be accessible without authentication, but this should be explicitly documented.
- **Session-based authentication** using cookies (HttpOnly, Secure, SameSite=Lax).

## 10. Logging and Maintainability

### Structured Logging

- Use **JSON format** for log entries so that log entries can be parsed and queried effectively.
- **Include a unique request correlation ID** in every log entry to trace a request across module boundaries.
- **Log important application events**: startup, shutdown, major state changes, error conditions.

### Request Correlation IDs

- **Every API request should include a correlation ID** (e.g., in the request headers or generated by the backend).
- **The correlation ID should be included in all log entries** associated with that request, enabling end-to-end traceability across modules and services.
- **The correlation ID** can be passed from the frontend via a custom header (e.g., `X-Correlation-Id`) or generated by the backend if not provided.

### Appropriate Log Levels

- `ERROR`: Unexpected exceptions and system failures. Enables correlation with server logs for debugging.
- `WARN`: Business rule violations, security failures, unusual conditions. Enables early detection of potential issues.
- `INFO`: Significant application events (startup, shutdown, major state changes). Enables operational visibility.
- `DEBUG`: Detailed operational details (request parameters, field values). Enabled in development only. **Never enabled in production** unless specifically investigating an issue.

### Never Logging Sensitive Information

- **Never log passwords, PINs, session identifiers, secrets, or sensitive business data** (cost prices, credit card numbers, customer data).
- **Before logging, mask or redact** any fields that could contain sensitive information.
- **Use structured log masking** if using a logging framework that supports it (e.g., Logstash masks, custom MDC mappings).

### Writing Code That Is Easy to Understand, Debug and Maintain

- **Follow the existing project conventions** described in this document.
- **Keep methods small and focused** (one responsibility per method).
- **Keep classes small and focused** (single responsibility per class).
- **Write meaningful comments** where the "why" is not obvious from the code, but avoid stating the obvious.
- **Run relevant tests** before committing changes. If a change breaks a test, fix the change or the test (and document why).
- **Update documentation** if behavior changes significantly.
- **Code reviews** should verify that standards are followed.

## 11. AI Coding Agent Rules

### Practical Rules for Coding Agents

- **Read relevant documentation before implementation**. Review `docs/code_standard.md`, `docs/architecture.md`, `docs/erd.md`, and `docs/project_overview.md` before starting any task.
- **Follow existing project conventions**. The RBMS has established patterns for module structure, naming, entity relationships, and error handling. Adhere to these patterns rather than introducing new ones without a clear reason.
- **Do not invent business requirements**. If a requirement is not documented, document it as unresolved in the appropriate section rather than designing for it.
- **Do not bypass validation, authorisation or tenant isolation**. All validation, authorization checks, and business_id/shop_id filtering must be implemented as documented. Do not skip these for "convenience."
- **Do not introduce unnecessary dependencies**. Only add dependencies that are required to fulfill the requirement and are consistent with the approved technology stack.
- **Write or update tests alongside implementation**. Tests are part of the deliverable. Write unit, integration, or architecture tests as appropriate for the change.
- **Run relevant tests and report results**. Before marking a task as complete, run the relevant test suite (`mvn verify`) and ensure all tests pass. Report test results in the task completion.
- **Do not modify unrelated files**. Only modify files that are directly related to the task at hand. If unrelated files appear to need changes, document the issue and discuss it rather than making changes out of scope.

> **AI coding agents must not claim PASS on ERD or coding standard reviews unless all requirements are genuinely met.** Review thoroughly and report any inconsistencies or unresolved matters.

---

## Document Control

- **Created**: `docs/code_standard.md`
- **Reference documents checked**: `docs/project_overview.md`, `docs/architecture.md`, `docs/erd.md`
- **Alignment verified**: All standards align with the modular monolith architecture, shared-schema multi-tenancy, PostgreSQL NUMERIC for money, UTC timestamps, Spring Security authentication/authorisation, ArchUnit module boundaries, and Flyway migration strategy.

### Unresolved Matters

- **Exact rounding mode and scale** for different value types (total vs. unit price) and how discounts are allocated across line items — these require business rule confirmation.
- **Whether to implement PostgreSQL Row-Level Security (RLS)** in a future release — RLS is deferred for the MVP; evaluation for a future release may reconsider this decision based on tenancy isolation requirements.
- **Detailed module responsibilities and interfaces** — while the high-level module boundaries are approved, the exact responsibilities, method signatures and DTO contracts may shift as detailed design emerges.
- **Exact authentication roles and permission matrix** — the specific roles and their granular permission matrix are under definition; the Spring Security security expressions provide the framework but exact configuration is deferred.

These unresolved matters are documented in the approved documents (`architecture.md` Section 20, `erd.md` Section 7) and should be resolved during detailed design or early implementation. They should not be assumed or pretended as approved.