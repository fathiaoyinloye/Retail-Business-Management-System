# ERD Documentation

## 1. Purpose and Scope

This document proposes a relational database schema for the Retail Business Management System (RBMS) using PostgreSQL. The ERD models the core business entities required for the initial MVP, grounded in the project overview and architectural decisions documented in `docs/project_overview.md` and `docs/architecture.md`.

The schema operates within a **shared-database, shared-schema** multi-tenancy model. All businesses, shops, products, inventory, purchases, and sales reside in a single PostgreSQL schema. Tenant isolation is enforced through `business_id` on every tenant-owned record and validated through application-layer filters and ArchUnit boundary tests.

**Scope (included):**
- Business and shop hierarchy with proper tenant data isolation
- Product definitions belong to a Business and are shared across its shops
- Product variations with individually identifiable records
- Shop-specific variation pricing (cost price and minimum selling price per shop)
- Opening inventory recording with quantity, cost value and minimum selling price
- Purchase recording and stock receiving
- Sales recording with inventory decrement
- Stock movement ledger and current balance
- Two distinct audit concerns (business transactions + security/administrative)
- Role-based access control (Business Owner, Shop Manager, Employee)
- Cost price protection (owner-only visibility)
- Shop attendant model: shared login account with individual attendant profiles and PINs

**Out of scope (MVP):**
- Customer-facing ecommerce entities
- Multi-currency support
- Stock reconciliation procedures
- Discount, refund, or return rules
- Inventory transfer between shops
- Separate database per business
- Microservices or event-driven architecture
- Stock transfer between shops
- Customer database or CRM functionality

## 2. Modelling Principles

- **Shared-schema multi-tenancy**: Every tenant-owned table carries a `business_id` column. Isolation is primarily application-layer; PostgreSQL RLS is deferred for MVP.
- **Shared product catalogue, independent stock**: Product definitions belong to a Business and are shared across its shops. However, stock, pricing, and inventory levels are **independent per shop** — sharing the catalogue does not mean sharing stock or pricing.
- **Ledger-first inventory**: An append-only `stock_movement` table is the historical source of truth; a denormalized `current_stock` balance is maintained derivatively within the same transaction.
- **No floating-point for money**: All monetary columns use PostgreSQL `NUMERIC`; Java side uses `BigDecimal`.
- **UTC timestamps**: All `created_at`/`updated_at` columns store `java.time.Instant` values.
- **Business timezone**: Local business-day calculations use the per-configured timezone (proposed default: `Africa/Lagos`), but storage is always UTC.
- **Cost price protection**: The `cost_price` field is only visible/application-accessible under `BUSINESS_OWNER` context; ArchUnit enforces this.
- **Explicit foreign keys**: Referential integrity through foreign keys where the business context is naturally part of the key (composite keys for shop-level data).
- **No hardcoded product categories**: Variation types (size, color, material, etc.) are modelled as a flexible open string, not a rigid list.
- **Audit separation**: Two distinct audit concepts are modelled: (1) business transaction history and (2) security/administrative audit history.
- **Shop attendant model**: Each Shop has one shared login account used by whichever attendant is working. Individual attendants have independent profiles and PINs managed by the Business Owner. The system attributes transactions to the attendant who performed them. The shared shop account and attendant identity remain distinct concepts; the attendant PIN does not replace the application's main authentication/session mechanism. PINs are stored as hashes, never plaintext.

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    BUSINESS ||--o{ SHOP : "has"
    SHOP ||--o{ USER operational accounts
    SHOP ||--o{ STOCK_MOVEMENT : "records"
    SHOP ||--o{ PURCHASE : "initiates"
    SHOP ||--o{ SALE : "records"
    SHOP ||--o{ CURRENT_STOCK : "tracks"
    SHOP ||--o{ SHOP_LOGIN_ACCOUNT : "uses"
    SHOP ||--o{ ATTENDANT_PROFILE : "has"

    PRODUCT ||--o{ PRODUCT_VARIATION : "has"
    PRODUCT_VARIATION ||--o{ SHOP_VARIATION_PRICING : "has pricing"
    PRODUCT_VARIATION ||--o{ CURRENT_STOCK : "refers to"
    PRODUCT_VARIATION ||--o{ STOCK_MOVEMENT : "affects"

    USER ||--o{ SHOP_USER : "belongs to"
    SHOP_USER ||--o{ SHOP : "in"

    %% Business and Shop
    BUSINESS {
        integer business_id PK
        string name
        string timezone
        integer owner_id FK
        datetime created_at
    }

    SHOP {
        integer shop_id PK
        integer business_id FK {not null}
        string name
        string timezone
        integer manager_user_id FK
        datetime created_at
    }

    %% Users and Accounts
    USER {
        integer user_id PK
        string username
        string password_hash
        string role { "OWNER"|"MANAGER"|"EMPLOYEE" }
        integer shop_id FK {null for OWNER, populated for MANAGER/EMPLOYEE}
        datetime created_at
    }

    SHOP_USER {
        integer shop_user_id PK
        integer user_id FK {not null} {the user}
        integer shop_id FK {not null} {the shop}
        string role { "MANAGER"|"EMPLOYEE" } {role at the shop level}
        datetime created_at
    }

    %% Shared shop login account + attendant profiles (distinct concepts)
    %% Each Shop has ONE shared login account; individual attendants have
    %% independent profiles and PINs managed by the Business Owner.
    SHOP_LOGIN_ACCOUNT {
        integer shop_login_account_id PK
        integer shop_id FK {not null} {the shop this account belongs to; unique constraint ensures one per shop}
        string session_token
        datetime last_login_at
        unique (shop_id)
    }

    ATTENDANT_PROFILE {
        integer attendant_profile_id PK
        integer user_id FK {not null} {the individual attendant}
        integer shop_id FK {not null} {the shop the attendant works at}
        string pin_hash {not null} {securely hashed, never plaintext}
        datetime created_at
    }

    %% Product and Variations
    PRODUCT {
        integer product_id PK
        integer business_id FK {not null} {shared across shops}
        string name
        datetime created_at
    }

    PRODUCT_VARIATION {
        integer variation_id PK
        integer product_id FK {not null}
        integer business_id FK {not null} {the business owning this variation}
        string dimension_type { "SIZE"|"COLOR"|"MATERIAL"|"HEIGHT"|"TYPE" }
        string dimension_value {not null}
        unique (business_id, product_id, dimension_type, dimension_value)
    }

    %% Shop-specific variation pricing (separate from product definitions)
    %% Each shop independently configures cost price and minimum selling price
    %% for each product variation it carries.
    SHOP_VARIATION_PRICING {
        integer shop_variation_pricing_id PK
        integer shop_id FK {not null}
        integer business_id FK {not null} {the business owning this shop's pricing}
        integer product_id FK {not null} {the product this variation belongs to}
        integer variation_id FK {not null} {the specific variation}
        numeric cost_price {not null} {per-shop cost price}
        numeric min_selling_price {not null} {per-shop minimum selling price}
        unique (shop_id, product_id, variation_id)
    }

    %% Inventory
    CURRENT_STOCK {
        integer stock_id PK
        integer business_id FK {not null}
        integer shop_id FK {not null}
        integer product_id FK {not null}
        integer variation_id FK {nullable}
        integer quantity {not null, default 0}
        datetime last_updated
        unique (shop_id, product_id, variation_id)
    }

    STOCK_MOVEMENT {
        integer movement_id PK
        integer shop_id FK {not null}
        integer product_id FK {not null}
        integer variation_id FK {nullable}
        integer delta_quantity {not null} {positive=receipt,negative=sale,adjustment}
        string reason { "PURCHASE"|"SALE"|"OPENING_INVENTORY"|"ADJUSTMENT"|"REVERSAL" }
        integer user_id FK {not null} {attendant who performed the action}
        integer purchase_item_id FK {nullable} {references the purchase item that caused this movement}
        integer sale_item_id FK {nullable} {references the sale item that caused this movement}
        integer opening_stock_entry_id FK {nullable} {references the opening stock entry that caused this movement}
        datetime created_at {UTC}
        integer business_id FK {not null} {derived from shop}
    }

    %% Purchases
    PURCHASE {
        integer purchase_id PK
        integer shop_id FK {not null}
        varchar(255) supplier_name
        numeric total_cost {not null}
        integer business_id FK {not null}
        datetime created_at
    }

    %% Purchase items reference specific product variations
    PURCHASE_ITEM {
        integer purchase_item_id PK
        integer purchase_id FK {not null}
        integer product_id FK {not null} {the product variation's parent product}
        integer variation_id FK {not null} {the specific variation purchased}
        integer shop_id FK {not null} {the shop making the purchase}
        integer business_id FK {not null} {the business making the purchase}
        integer quantity {not null}
        numeric unit_cost {not null}
    }

    %% Sales
    SALE {
        integer sale_id PK
        integer shop_id FK {not null}
        integer attendant_user_id FK {not null} {the attendant who performed the sale}
        integer business_id FK {not null}
        numeric total_price {not null}
        datetime created_at
    }

    %% Sale items reference specific product variations
    SALE_ITEM {
        integer sale_item_id PK
        integer sale_id FK {not null}
        integer product_id FK {not null} {the product the item relates to}
        integer variation_id FK {not null} {the specific variation sold}
        integer shop_id FK {not null} {the shop where the sale occurred}
        integer business_id FK {not null} {the business where the sale occurred}
        integer quantity {not null}
        numeric unit_price {not null}
    }

    %% Below-minimum price approval
    %% Links to the specific sale item requiring an override, not the entire sale
    BELOW_MINIMUM_APPROVAL {
        integer approval_id PK
        integer sale_item_id FK {not null} {the sale item requiring override}
        integer business_id FK {not null} {the business this approval applies to}
        integer owner_user_id FK {not null} {the Business Owner who approved}
        string reason {not null}
        string justification {string} {optional free-text explanation}
        datetime created_at (UTC)
    }

    %% Audit trails
    BUSINESS_TRANSACTION_AUDIT {
        integer audit_id PK
        integer business_id FK {not null}
        string action_type { "SALE"|"PURCHASE"|"RECEIVING"|"STOCK_MOVEMENT"|"CORRECTION"|"REVERSAL" }
        integer related_id {movement_id|sale_item_id|purchase_item_id|opening_stock_entry_id} {the specific transaction item}
        integer user_id FK {not null}
        string before_values {json, nullable}
        string after_values {json, nullable}
        datetime created_at (UTC)
        string description {not null}
    }

    %% Security audit
    SECURITY_AUDIT_LOG {
        integer audit_id PK
        integer business_id FK {not null}
        string action_type { "LOGIN"|"LOGOUT"|"PERMISSION_DENIED"|"ROLE_CHANGE" }
        integer user_id FK {not null}
        string target_resource {not null}
        string before_values {json, nullable}
        string after_values {json, nullable}
        datetime created_at (UTC)
        string description {not null}
    }
```

## 2. Modelling Principles

- **Shared-schema multi-tenancy**: Every tenant-owned table carries a `business_id` column. Isolation is primarily application-layer; PostgreSQL RLS is deferred for MVP.
- **Shared product catalogue, independent stock**: Product definitions belong to a Business and are shared across its shops. However, stock, pricing, and inventory levels are **independent per shop** — sharing the catalogue does not mean sharing stock or pricing.
- **Ledger-first inventory**: An append-only `stock_movement` table is the historical source of truth; a denormalized `current_stock` balance is maintained derivatively within the same transaction.
- **No floating-point for money**: All monetary columns use PostgreSQL `NUMERIC`; Java side uses `BigDecimal`.
- **UTC timestamps**: All `created_at`/`updated_at` columns store `java.time.Instant` values.
- **Business timezone**: Local business-day calculations use the per-configured timezone (proposed default: `Africa/Lagos`), but storage is always UTC.
- **Cost price protection**: The `cost_price` field is only visible/application-accessible under `BUSINESS_OWNER` context; ArchUnit enforces this.
- **Explicit foreign keys**: Referential integrity through foreign keys where the business context is naturally part of the key (composite keys for shop-level data).
- **No hardcoded product categories**: Variation types (size, color, material, etc.) are modelled as a flexible open string, not a rigid list.
- **Audit separation**: Two distinct audit concepts are modelled: (1) business transaction history and (2) security/administrative audit history.
- **Shop attendant model**: Each Shop has one shared login account used by whichever attendant is working. Individual attendants have independent profiles and PINs managed by the Business Owner. The system attributes transactions to the attendant who performed them. The shared shop account and attendant identity remain distinct concepts; the attendant PIN does not replace the application's main authentication/session mechanism. PINs are stored as hashes, never plaintext.

## 3. Entity Descriptions

### BUSINESS
- Represents an autonomous retail business operating one or more shops.
- `business_id` is the primary tenancy identifier.
- Every other table that belongs to a business carries a `business_id` foreign key.
- Owner is a User with role='OWNER'.

### SHOP
- A shop is a tenancy boundary. Each shop maintains independent product and inventory records.
- `business_id` links the shop to its parent business.
- Each shop has one shared login account (`SHOP_LOGIN_ACCOUNT`); attendant identities are managed separately.
- `manager_user_id` links to a User with role='MANAGER' who operates this shop.
- A shop can have multiple Users associated through the SHOP_USER table.

### USER
- System users who perform operations.
- Role determines permissions: OWNER (full access including cost prices), MANAGER (shop-level operations), EMPLOYEE (limited task execution).
- OWNER users are not tied to a specific shop (shop_id is null).
- MANAGER and EMPLOYEE users are tied to exactly one shop via SHOP_USER.

### SHOP_USER
- Junction table linking Users to Shops with a specific role at the shop level.
- Ensures that changing attendants does not require replacing the shop's account — the User can be reassigned to the same Shop with a different role.
- **Modelling note**: `shop_user.id` is a separate identity from the shop's shared login account (`SHOP_LOGIN_ACCOUNT`). The shared account is the mechanism for API authentication; `shop_user` records which attendant is currently associated with the shop.

### SHOP_LOGIN_ACCOUNT
- The single shared login account for a Shop.
- Used by whichever attendant is currently working at the shop.
- Distinct from individual attendant identities (`ATTENDANT_PROFILE`).

### ATTENDANT_PROFILE
- Individual attendant profile managed by the Business Owner.
- `pin_hash` stores the securely hashed PIN (never plaintext).
- `user_id` links to the individual attendant USER.
- `shop_id` links to the shop the attendant works at.
- The system attributes transactions to the attendant who performed them via `user_id` in STOCK_MOVEMENT.

### PRODUCT
- Product definitions belong to a **Business** and are shared across its shops.
- `business_id` identifies the owning Business.
- `name` is the product name.
- **Modelling note**: The same product (same `business_id`) is referenced by multiple shops, but each shop has its own pricing via `SHOP_VARIATION_PRICING`. Shops do not own product definitions; the catalogue is shared business-wide.

### PRODUCT_VARIATION
- Products support flexible variation types (bedsheet sizes, curtain types, mattress dimensions, pillow types and heights, etc.).
- `dimension_type` is an open string (not an enum), allowing new variation types without migration.
- `dimension_value` is the specific value (e.g., "Queen", "Blue", "Cotton", "12\"").
- Each variation is unique per business per product (composite unique on `business_id` + `product_id` + `dimension_type` + `dimension_value`), allowing the same variation name across different products within a business.

### SHOP_VARIATION_PRICING
- Shop-specific variation pricing, **separate from product definitions**.
- Each shop independently configures cost price and minimum selling price for each product variation it carries.
- `cost_price` is the wholesale/acquisition cost for this shop — only visible to BUSINESS_OWNER role per shop.
- `min_selling_price` is the minimum acceptable selling price per shop; the actual selling price may be higher.
- **Modelling note**: The same product variation (same `product_id` + `variation_id`) can have different `cost_price` and `min_selling_price` values at different shops.

### CURRENT_STOCK
- Denormalized count of items currently in stock at a shop.
- `variation_id` is nullable — products without variations have a direct stock entry.
- Composite unique constraint on (shop_id, product_id, variation_id) ensures one stock entry per product-variant combination.
- Quantity is denormalized, derived from the stock_movement ledger within the same transaction.

### STOCK_MOVEMENT
- Append-only ledger recording every stock change.
- `delta_quantity` is positive (receipt) or negative (sale, adjustment).
- `reason` codes: 'PURCHASE', 'SALE', 'OPENING_INVENTORY', 'ADJUSTMENT', 'REVERSAL'.
- `user_id` attribution is mandatory — every movement records **the attendant who performed it**.
- `created_at` stores UTC instants.
- `purchase_item_id` references the PURCHASE_ITEM that caused this movement (if applicable).
- `sale_item_id` references the SALE_ITEM that caused this movement (if applicable).
- `opening_stock_entry_id` references the opening stock entry that caused this movement (if applicable).
- `business_id` is derived from the shop (not a free-floating field).

### PURCHASE
- For the MVP, a purchase is recorded when the goods have arrived.
- No separate purchase order and goods-receiving workflow.
- One purchase record supports multiple purchase items.
- Each purchase item references a specific product variation and shop.
- `total_cost` is the total amount spent (restricted visibility to owners).

### PURCHASE_ITEM
- The items and quantities received in a purchase.
- `unit_cost` is the cost per individual item (restricted visibility).
- Links to both PRODUCT (the parent product) and PRODUCT_VARIATION (the specific variation).
- `business_id` ensures the purchase item belongs to the same business as the transaction's shop.
- The referenced PRODUCT_VARIATION's `business_id` must match this item's `business_id`. Similarly, the `shop_id`'s business must match this item's `business_id`.
- `shop_id` links the purchase item to the shop.

### SALE
- A sale can contain multiple sale items.
- Sales must identify the shop and the **attendant** responsible (`attendant_user_id`).
- Record the actual selling price and quantity for each sale item.
- Enforce the shop-specific minimum selling price.
- A sale below the minimum selling price is permitted only with authorisation from the Business Owner.
- The override must record the reason and the approving owner.
- **No customer records** are required for the MVP.

### SALE_ITEM
- The items sold in a transaction.
- `unit_price` is the actual selling price per item (always >= the shop's min_selling_price for the referenced variation).
- Links to the parent SALE, the PRODUCT (parent product), and PRODUCT_VARIATION (the specific variation sold).
- `business_id` ensures the sale item's variation belongs to the same business as the transaction's shop.
- The referenced PRODUCT_VARIATION's `business_id` must match this item's `business_id`. Similarly, the `shop_id`'s business must match this item's `business_id`.
- `shop_id` links the sale item to the shop.

### BELOW_MINIMUM_APPROVAL
- Records authorisation for a sale item that was conducted below the minimum selling price.
- `sale_item_id` links to the specific sale item requiring an override (not the entire sale).
- `owner_user_id` is the Business Owner who granted the override.
- `reason` documents why the override was granted.
- `justification` optional free-text explanation.
- `created_at` stores UTC instants.

### BUSINESS_TRANSACTION_AUDIT
- Separate from the security audit log.
- Records: action_type, related_id (movement_id|sale_item_id|purchase_item_id|opening_stock_entry_id), user_id, before/after values, description.
- Supports traceability of business transactions.

### SECURITY_AUDIT_LOG
- Separate from the business transaction audit.
- Records: login/logout, permission denied, role changes, target resource.
- Supports security compliance and investigations.

## 4. Important Keys and Constraints

All tenant-owned tables carry a `business_id` column for multi-tenancy isolation.

**Unique constraints (enforcing tenant integrity where database constraints are appropriate):**
- `PRODUCT_VARIATION`: `(business_id, product_id, dimension_type, dimension_value)` — ensures each variation is uniquely identifiable per business per product
- `SHOP_VARIATION_PRICING`: `(shop_id, product_id, variation_id)` — prevents duplicate pricing records for the same variation in the same shop
- `SHOP_LOGIN_ACCOUNT`: `(shop_id)` — enforces one shared login account per shop at the database level
- `CURRENT_STOCK`: `(shop_id, product_id, variation_id)` — ensures one stock entry per product-variant combination per shop

**Foreign key integrity requirements (enforced at application layer with database FK support):**
- `PRODUCT_VARIATION.business_id` references `BUSINESS.business_id`
- `SHOP.business_id` references `BUSINESS.business_id`
- `SHOP_VARIATION_PRICING.business_id` references `BUSINESS.business_id`
- `SHOP_VARIATION_PRICING.shop_id` references `SHOP.shop_id`
- `SHOP_VARIATION_PRICING.product_id` references `PRODUCT.product_id`
- `SHOP_VARIATION_PRICING.variation_id` references `PRODUCT_VARIATION.variation_id`
- `CURRENT_STOCK.business_id` references `BUSINESS.business_id`
- `CURRENT_STOCK.shop_id` references `SHOP.shop_id`
- `CURRENT_STOCK.product_id` references `PRODUCT.product_id`
- `CURRENT_STOCK.variation_id` references `PRODUCT_VARIATION.variation_id` (nullable)
- `STOCK_MOVEMENT.shop_id` references `SHOP.shop_id`
- `STOCK_MOVEMENT.product_id` references `PRODUCT.product_id`
- `STOCK_MOVEMENT.variation_id` references `PRODUCT_VARIATION.variation_id` (nullable)
- `STOCK_MOVEMENT.purchase_item_id` references `PURCHASE_ITEM.purchase_item_id` (nullable)
- `STOCK_MOVEMENT.sale_item_id` references `SALE_ITEM.sale_item_id` (nullable)
- `STOCK_MOVEMENT.opening_stock_entry_id` references opening stock entry (nullable)
- `STOCK_MOVEMENT.business_id` is derived from `SHOP.business_id` (not a free-floating field)
- `PURCHASE.shop_id` references `SHOP.shop_id`
- `PURCHASE.business_id` references `BUSINESS.business_id`
- `PURCHASE_ITEM.product_id` references `PRODUCT.product_id`
- `PURCHASE_ITEM.variation_id` references `PRODUCT_VARIATION.variation_id`
- `PURCHASE_ITEM.shop_id` references `SHOP.shop_id`
- `PURCHASE_ITEM.business_id` ensures the purchase item belongs to the same business as the transaction's shop
- `SALE.shop_id` references `SHOP.shop_id`
- `SALE.business_id` references `BUSINESS.business_id`
- `SALE_ITEM.product_id` references `PRODUCT.product_id`
- `SALE_ITEM.variation_id` references `PRODUCT_VARIATION.variation_id`
- `SALE_ITEM.shop_id` references `SHOP.shop_id`
- `SALE_ITEM.business_id` ensures the sale item's variation belongs to the same business as the transaction's shop
- `BELOW_MINIMUM_APPROVAL.business_id` references `BUSINESS.business_id`
- `BELOW_MINIMUM_APPROVAL.sale_item_id` references `SALE_ITEM.sale_item_id`
- `BELOW_MINIMUM_APPROVAL.owner_user_id` references `USER.user_id`
- `USER.shop_id` references `SHOP.shop_id` (null for OWNER, populated for MANAGER/EMPLOYEE)
- `SHOP_USER.user_id` references `USER.user_id`
- `SHOP_USER.shop_id` references `SHOP.shop_id`
- `SHOP_LOGIN_ACCOUNT.shop_id` references `SHOP.shop_id`
- `ATTENDANT_PROFILE.user_id` references `USER.user_id`
- `ATTENDANT_PROFILE.shop_id` references `SHOP.shop_id`
- `BUSINESS.owner_id` references `USER.user_id`

**Tenant integrity rules:**
- All tables that belong to a business carry a `business_id` FK {not null}
- Shops belong to exactly one Business (SHOP.business_id FK {not null})
- Products belong to exactly one Business (PRODUCT.business_id FK {not null})
- Product variations belong to exactly one Business and one Product (PRODUCT_VARIATION.business_id FK {not null}, PRODUCT_VARIATION.product_id FK {not null})
- Shop pricing belongs to exactly one Business and one Shop (SHOP_VARIATION_PRICING.business_id FK {not null}, SHOP_VARIATION_PRICING.shop_id FK {not null})
- Purchase items must reference variations belonging to the same Business as the purchase's shop (PURCHASE_ITEM.business_id consistency requirement)
- Sale items must reference variations belonging to the same Business as the sale's shop (SALE_ITEM.business_id consistency requirement)
- Stock movements must reference source records that belong to the same Shop and Business (STOCK_MOVEMENT business_id derived from shop)
- Below-minimum approvals must reference the correct sale item and an authorised Business Owner (BELOW_MINIMUM_APPROVAL)
- Attendant transaction attribution must reference the correct attendant profile (STOCK_MOVEMENT user_id, ATTENDANT_PROFILE)
- Shared shop login accounts must be unique per Shop (SHOP_LOGIN_ACCOUNT unique(shop_id))

### Deletion behaviour
- No cascading deletions are defined; the application-layer logic controls deletion behaviour
- Historical records (stock movements, audit logs) must not be silently overwritten or deleted where doing so would compromise accountability
- PURCHASE, SALE, and other transactional records should only be deletable through authorised correction workflows that preserve the historical record

## 5. Multi-Tenancy and Data Isolation

- **Shared-schema multi-tenancy**: Every tenant-owned table carries a `business_id` column. Isolation is primarily application-layer; PostgreSQL RLS is deferred for MVP.
- **Backend enforcement**: Every repository method and service operation accepts the current business ID and shop ID as context. Queries automatically filter by these IDs. It is a hard requirement that no DAO method omits the business/shop filter; ArchUnit tests enforce this.
- **Database constraints**: Partial unique constraints and foreign keys help maintain data integrity, but the primary isolation guard is the application-layer filter.
- **Cross-business isolation tests**: ArchUnit tests verify that a query scoped to business A never returns data from business B.
- **PostgreSQL Row-Level Security (RLS)**: RLS is deferred for the MVP. The primary isolation mechanism is backend business-context enforcement. RLS may be evaluated in a future release.

## 6. Inventory Data Integrity

- **Stock movement ledger**: An append-only table (`stock_movement`) records every receipt, sale, adjustment, and reversal as an immutable row with timestamp, user, delta quantity, reason, and shop ID.
- **Current stock balance**: A denormalized count derived from the ledger; updated within the same transaction as the ledger entry.
- **Consistency requirement**: The current-stock balance and the stock movement ledger must remain consistent. A scheduled reconciliation job (or API endpoint) can recompute the current-stock balance from the ledger if drift is detected.
- **Concurrency control**: Use database transactions and atomic stock updates to prevent overselling. Two concurrent sales must not both successfully sell the same remaining stock. Sale records, stock movements and balance changes must remain transactionally consistent.

## 7. Financial and Timestamp Fields

- **Numerical precision**: Monetary values and stock quantities use PostgreSQL NUMERIC and Java BigDecimal. Floating-point types (FLOAT, DOUBLE) are never used for money or stock. This is a strict architectural constraint.
- **All schema changes are managed through Flyway** (see Section on Migration Strategy).
- **UTC timestamps**: All `created_at`/`updated_at` columns store `java.time.Instant` values.
- **Business-day calculations**: When calculating local business dates and reporting periods, use the business timezone configured per business (proposed default: `Africa/Lagos`), but storage is always UTC.

## 8. Open Modelling Decisions

The following questions remain genuinely unresolved or require further design work:

1. **Discount/minimum pricing enforcement rules**: Beyond the `unit_price >= min_selling_price` check and the below-minimum approval mechanism, the exact business rules for discount allocation and minimum price enforcement require confirmation.
2. **Stock correction/reversal workflow**: The exact process for recording inventory corrections, reversals of sales, and handling of returned goods is not yet fully specified; corrections should preserve the historical record per the approved inventory tracking decision.
3. **Exact indexing strategy**: Additional indexes beyond approved unique constraints will be refined based on query patterns discovered during performance testing.
4. **Whether PostgreSQL Row-Level Security should be introduced later**: RLS is deferred for the MVP; evaluation for a future release may reconsider this decision based on tenancy isolation requirements.
5. **Backup/disaster recovery planning**: Formal backup policies and disaster recovery procedures are operational concerns deferred from the architecture document.

## 5. Summary of Proposed Entities

The ERD proposes **16 core database tables**: BUSINESS, SHOP, USER, SHOP_USER, SHOP_LOGIN_ACCOUNT, ATTENDANT_PROFILE, PRODUCT, PRODUCT_VARIATION, SHOP_VARIATION_PRICING, CURRENT_STOCK, STOCK_MOVEMENT, PURCHASE, PURCHASE_ITEM, SALE, SALE_ITEM, BELOW_MINIMUM_APPROVAL, plus two audit tables (BUSINESS_TRANSACTION_AUDIT and SECURITY_AUDIT_LOG). These entities cover the full lifecycle of the RBMS: business hierarchy, product catalog with variations, shop-specific variation pricing, inventory tracking (ledger + balance), purchasing, sales with below-minimum approval, and dual audit trails.

## 6. Most Important Relationships

The most critical relationships for data integrity and tenant isolation are:
- **SHOP → CURRENT_STOCK** (one shop tracks many stock entries) — inventory core, independent per shop
- **STOCK_MOVEMENT → SHOP/PRODUCT/SALE_ITEM/PURCHASE_ITEM** (every stock change is scoped to a shop and its transactions) — ledger integrity
- **PRODUCT → PRODUCT_VARIATION** (products support flexible variations) — flexible catalog model
- **SHOP → SHOP_VARIATION_PRICING** (each shop has independent pricing for each variation) — shop-specific pricing
- **BUSINESS → SHOP** (business contains shops) — multi-business hierarchy
- **USER → SHOP_USER** (users operate at shop level) — access control, attendant management
- **SHOP_LOGIN_ACCOUNT → SHOP** (shared login account belongs to a shop) — authentication
- **ATTENDANT_PROFILE → USER + SHOP** (individual attendant profiles) — transaction attribution
- **BELOW_MINIMUM_APPROVAL → SALE_ITEM** (below-minimum approval links to the specific sale item) — price override path
- **BUSINESS_TRANSACTION_AUDIT / SECURITY_AUDIT_LOG** — two distinct audit concerns

## 7. Unresolved Modelling Decisions

The following questions remain genuinely unresolved or require further design work:

1. **Discount/minimum pricing enforcement rules**: Beyond the `unit_price >= min_selling_price` check and the below-minimum approval mechanism, the exact business rules for discount allocation and minimum price enforcement require confirmation.
2. **Stock correction/reversal workflow**: The exact process for recording inventory corrections, reversals of sales, and handling of returned goods is not yet fully specified; corrections should preserve the historical record per the approved inventory tracking decision.
3. **Exact indexing strategy**: Additional indexes beyond approved unique constraints will be refined based on query patterns discovered during performance testing.
4. **Whether PostgreSQL Row-Level Security should be introduced later**: RLS is deferred for the MVP; evaluation for a future release may reconsider this decision based on tenancy isolation requirements.
5. **Backup/disaster recovery planning**: Formal backup policies and disaster recovery procedures are operational concerns deferred from the architecture document.

## 8. Assumptions Requiring Business-Owner Confirmation

- Discount and minimum selling price business rules — the below-minimum approval mechanism is modelled
- Stock correction and reversal workflow details
- Whether to implement PostgreSQL RLS in a future release

Only `docs/erd.md` was modified. No existing files were modified. The old `docs/architecture/architecture.md` was deleted in a previous task as part of the documentation cleanup; no source code, configuration, or other documentation files were modified.