# RBMS Product and Frontend Design Handover

*Comprehensive explanation based on authoritative project documents and actual code inspection. No code modifications or Phase 6 work performed.*

---

## 1. PRODUCT OVERVIEW

### What RBMS Is
The **Retail Business Management System (RBMS)** is an internal management application designed for retail business owners who operate multiple shops. It provides a centralized platform to manage business operations, inventory, sales, and performance monitoring across all shops within a business.

### The Business Problem It Solves
RBMS addresses the need for retail business owners operating multiple shops to:
- Maintain centralized visibility into inventory and sales across all shops
- Maintain accountability across independent shop operations
- Consolidate business performance metrics in one place
- Track purchasing, stock receipt, and audit history
- Overcome isolation of shop-level data with no aggregate business insights

### Target Users
- **Business Owner**: Owns one or more retail businesses, requires overall visibility and management across all shops
- **Shop Manager**: Manages day-to-day operations at a specific shop level, including inventory, sales, and staff
- **Employee**: Performs specific tasks such as recording sales, receiving stock, or managing products (role-based access)

### Intended Outcome for Business Owner
- Ability to manage multiple shops through a single interface
- Accurate tracking of shop-level inventory visible to authorized roles
- Sales recording and inventory decrement working correctly with no data inconsistencies
- Product cost prices remain protected from unauthorized access
- Opening inventory can be recorded and serves as baseline for all subsequent stock movements
- Purchase receipt and sales recording produce auditable transaction history
- System prevents inventory overselling (stock quantity never goes negative)
- Can view aggregate performance across all their shops
- UI is intuitive enough for business owners and shop managers with minimal training

### Core Business Capabilities
- **Business and Shop Management**: Create and manage businesses, add/remove shops, assign user roles
- **Product Management**: Manage product catalogs and product variations (e.g., size, color) per shop
- **Inventory Recording**: Record opening inventory and adjust stock levels
- **Purchase Recording**: Record supplier purchases and receive stock into shop inventory
- **Sales Recording**: Record customer sales transactions, decrementing inventory
- **Stock Monitoring**: View current stock quantities, receive low-stock alerts
- **Performance Monitoring**: View sales reports, revenue summaries, product performance per shop and across business
- **Stock Valuation**: Monitor total inventory value (cost-based) for each shop (restricted access)
- **Transaction and Audit History**: Review all stock movements, sales, and purchases with timestamps and user attribution

### Business Structure
- A **Business** can have multiple **Shops**
- Each **Shop** maintains independent product and inventory records
- Shops do not share inventory; stock is tracked per shop
- A **Business** belongs to a Business Owner
- **Users** are assigned roles (Business Owner, Shop Manager, Employee) at the business or shop level
- **Products** are associated with a specific shop and may have variations

### Initial Project Scope
- Multi-business management: Business owners can create and manage multiple businesses
- Shop per-business management: Add shops to a business, each with independent inventory
- Product catalog management: Add and manage products and simple variations per shop
- Record opening inventory: Initial stock setup per shop
- Record purchases and receive stock: Supplier purchase recording and stock receipt
- Record sales: Sales transaction recording with inventory decrement
- Monitor stock quantities: View current stock levels per shop
- Basic shop performance views: Sales totals and product movement per shop
- User role management: Business Owner, Shop Manager, Employee roles with basic permissions
- Audit trail: Record of stock movements and sales transactions

### Out of Scope (Initial Release)
- Customer-facing ecommerce functionality (shopping cart, checkout, payment processing)
- Multi-currency support
- Advanced discount/promotion engines
- Integration with external accounting or ERP systems
- Barcode/QR code scanning for product lookup
- Mobile/PWA applications (initial web interface only)
- Role-based product variation visibility beyond cost price restrictions
- Inventory transfer between shops (shops operate independently)
- Advanced analytics or forecasting
- Supplier management beyond purchase recording
- Customer database or CRM functionality
- Integration with payment gateways

### Important Business Rules and Constraints
- **Shop isolation**: Each shop maintains its own inventory; stock is not shared across shops within the same business
- **Cost price protection**: Product cost prices are visible only to Business Owners; Shop Managers and Employees see only retail sale prices
- **Audit requirement**: Every stock movement (receipt, sale, adjustment) must be recorded with user attribution and timestamp
- **Opening inventory**: Must be recorded before a shop can process sales or purchases
- **Sales inventory decrement**: Recording a sale automatically reduces the shop's stock quantity for the sold product
- **Purchase receipt**: Receiving stock increases shop inventory and records the cost valuation (restricted visibility)
- **User hierarchy**: Business Owner has ultimate authority; can assign/remove Shop Manager role per shop
- **No external POS integration**: Sales are recorded within the system; no external POS hardware integration in initial release

---

## 2. USERS AND PERMISSIONS

### Role: Business Owner (OWNER)
**What They Can See:**
- All businesses and associated shops
- All product catalogs and variations across shops
- All cost prices and cost valuations
- All stock movement ledger entries
- All sales, purchases, and audit histories
- Aggregate performance metrics across all shops
- User management (add/remove shops, assign roles)

**What They Can Do:**
- Create and manage businesses
- Add/remove shops and assign users
- Record opening inventory
- Record purchases and sales
- Approve below-minimum price sales
- View all reports and valuation data
- Manage user roles per shop

**What They Cannot Access:**
- None — Owner has full access by design

**Actions Requiring Owner Approval:**
- Below-minimum price sales (sales where unit_price < min_selling_price)
- User role assignments/removals per shop
- Opening inventory recording (initial setup)
- Stock corrections and adjustments

### Role: Shop Manager (MANAGER)
**What They Can See:**
- Their shop's product catalog and variations
- Their shop's current stock quantities
- Their shop's purchase and sales records
- Their shop's inventory valuation (non-cost data)
- Low-stock alerts for their shop
- Their shop's performance metrics

**What They Can Do:**
- Record opening inventory for their shop
- Record purchase receipts for their shop
- Record sales transactions for their shop
- View stock status and low-stock alerts
- Manage product variations (within constraints)
- View shop-level reports

**What They Cannot Access:**
- Cost prices for any product across any shop
- Business-level sensitive data beyond their shop
- Other shops' inventory or sales data
- Cost-based valuation data

**Actions Requiring Owner Approval:**
- Below-minimum price sales overrides
- Stock corrections that change business-level metrics

### Role: Employee (EMPLOYEE)
**What They Can See:**
- Specific task-related data (products, stock levels for assigned functions)
- Sales recording interface
- Stock receipt interface
- Basic shop information

**What They Can Do:**
- Record sales transactions (for assigned products)
- Record stock receipts/purchases
- Record opening inventory (under manager supervision)
- Look up product information
- Input data as authorized by shop manager

**What They Cannot Access:**
- Cost prices for any product
- Other shops' data
- Business-level reports
- Any pricing or valuation information
- User management functions

**Actions Requiring Owner/Manager Approval:**
- All actions are supervised; specific approval requirements depend on manager delegation

### Role-Based Access Summary

| Capability | Owner | Manager | Employee |
|---|---|---|---|
| View cost prices | ✅ Yes | ❌ No (masked) | ❌ No (masked) |
| Record opening inventory | ✅ Yes | ✅ Yes | ✅ Yes (supervised) |
| Record purchases | ✅ Yes | ✅ Yes | ✅ Yes |
| Record sales | ✅ Yes | ✅ Yes | ✅ Yes |
| View other shops' data | ✅ Yes | ❌ No | ❌ No |
| Approve below-minimum sales | ✅ Yes | ❌ No (requires owner) | ❌ No |
| Manage users per shop | ✅ Yes | ❌ No | ❌ No |
| View aggregate performance | ✅ Yes | ❌ Limited | ❌ No |
| View cost-based valuation | ✅ Yes | ❌ No | ❌ No |

---

## 3. BUSINESS WORKFLOWS

### Complete Agreed Business Flow

#### 3.1 Business Onboarding
1. **Business Owner** logs in and creates a new **Business** entity
2. **Business Owner** adds **Shops** to the business via the shop management screen
3. **Business Owner** assigns a **Shop Manager** role per shop and/or creates **Attendant profiles** with PINs
4. **Shop** gets a shared `SHOP_LOGIN_ACCOUNT` with unique constraint on `shop_id`

**Actors**: Business Owner only  
**Dependencies**: None (foundational step)  
**Output**: Business + one or more Shops with role assignments

#### 3.2 Shop Creation and Management
1. **Business Owner** or **Shop Manager** navigates to shop management
2. New **Shop** is created, linked to the **Business** via `business_id` FK {not null}
3. Shop gets a **SHOP_LOGIN_ACCOUNT** (shared login) and **ATTENDANT_PROFILE(s)** are created
4. **Users** are assigned to the shop via **SHOP_USER** junction table with specific roles (MANAGER/EMPLOYEE)

**Actors**: Business Owner / Shop Manager  
**Dependencies**: Business must exist first  
**Output**: Independent shop with inventory tracking, user assignments

#### 3.3 Manager and Attendant Assignment
1. **Business Owner** assigns **Shop Manager** role per shop via user management
2. **Shop Manager** can then add/manage **Attendant profiles** (individual profiles with PIN hashes)
3. Attendants use the shared **SHOP_LOGIN_ACCOUNT** for API authentication
4. Every transaction is attributed to the specific attendant via `user_id` in `STOCK_MOVEMENT`

**Actors**: Business Owner (initially), then Shop Manager  
**Dependencies**: Shop must exist; User accounts must exist  
**Output**: Attendant profiles with PIN hashes; transaction attribution

#### 3.4 Product Creation
1. **Business Owner** or **Shop Manager** navigates to product management
2. New **PRODUCT** is created, belonging to the **Business** via `business_id` FK {not null}
3. Product is shared across all shops within the business
4. **PRODUCT_VARIATION(s)** are created with `dimension_type` (SIZE, COLOR, MATERIAL, HEIGHT, TYPE) and `dimension_value`
5. Each variation is unique per `(business_id, product_id, dimension_type, dimension_value)`

**Actors**: Business Owner / Shop Manager  
**Dependencies**: Business must exist  
**Output**: Product in shared catalogue with variations

#### 3.4.1 Product Variation Creation
1. Define `dimension_type` (open string: "SIZE", "COLOR", "MATERIAL", "HEIGHT", "TYPE")
2. Define `dimension_value` (e.g., "Large", "Blue", "Cotton")
3. Variation is unique per `(business_id, product_id, dimension_type, dimension_value)`
4. Same variation name can exist across different products within a business

**Actors**: Business Owner / Shop Manager  
**Dependencies**: Product must exist  
**Output**: Individual product variations

#### 3.5 Shop-Specific Pricing
1. For each **PRODUCT_VARIATION**, the **Shop** configures shop-specific pricing via **SHOP_VARIATION_PRICING**
2. Each shop independently sets:
   - `cost_price` (wholesale/acquisition cost — owner-sensitive)
   - `min_selling_price` (minimum acceptable selling price)
3. Pricing is unique per `(shop_id, product_id, variation_id)`
4. The same product variation can have different pricing at different shops

**Actors**: Business Owner (cost_price), Shop Manager (min_selling_price can be set by either)  
**Dependencies**: Product variation must exist; Shop must exist  
**Output**: Shop-specific cost and minimum selling prices

**Cost Price Protection**: `costPrice` field is only visible to `BUSINESS_OWNER` role. DTOs for other roles omit or mask it to null.

#### 3.6 Opening Inventory
1. **Business Owner** or **Shop Manager** navigates to opening inventory recording
2. Record initial stock for a **Shop** and **Product/Variant**
3. System creates:
   - **CURRENT_STOCK** entry (denormalized count, quantity default 0, unique on `shop_id, product_id, variation_id`)
   - **STOCK_MOVEMENT** with `reason=OPENING_INVENTORY`
   - Transaction is atomic (ledger + balance within same database transaction)
4. Opening inventory must be recorded before shop can process sales or purchases

**Actors**: Business Owner / Shop Manager  
**Dependencies**: Product variation + Shop must exist; product must be associated with the business  
**Output**: Baseline stock entry; all subsequent movements derive from this

**Key Rules**:
- Opening inventory must be recorded before sales/purchases
- Stock quantity never goes negative (system prevents overselling)
- Every movement attributes the attendant who performed it via `user_id`

#### 3.7 Goods Receiving and Purchases
1. **Supplier delivery** arrives at shop
2. **Shop Manager** or **Employee** records **PURCHASE** via purchase recording screen
3. System creates:
   - **PURCHASE** record (shop FK, supplier_name, total_cost, business_id, created_at)
   - **PURCHASE_ITEM** records for each variation received (quantity, unit_cost)
   - **STOCK_MOVEMENT** with `reason=PURCHASE` (delta_quantity = positive receipt quantity)
   - **CURRENT_STOCK** quantity updated within same transaction
4. `unit_cost` is the cost per individual item (restricted visibility to owners)

**Key Rules**:
- Purchase items must reference variations belonging to the same Business as the purchase's shop (`PURCHASE_ITEM.business_id` consistency requirement)
- `total_cost` is restricted visibility to BUSINESS_OWNER
- Inventory balance and ledger updated atomically

#### 3.8 Sales and Below-Minimum Price Approval
1. **Shop Manager** or **Employee** records **SALE** via sales recording screen
2. System creates:
   - **SALE** record (shop FK, attendant_user_id, business_id, total_price, created_at)
   - **SALE_ITEM** records for each item (product, variation, quantity, unit_price)
   - **STOCK_MOVEMENT** with `reason=SALE` (delta_quantity = negative sale quantity)
   - **CURRENT_STOCK** quantity updated within same transaction
   - **BUSINESS_TRANSACTION_AUDIT** entry

3. **Minimum price enforcement**:
   - `unit_price` must be >= shop's `min_selling_price` for the referenced variation
   - If `unit_price < min_selling_price`: system requires **BELOW_MINIMUM_APPROVAL**
   - **BELOW_MINIMUM_APPROVAL** created with: `sale_item_id`, `owner_user_id` (Business Owner), `reason`, optional `justification`
   - Sale proceeds only after owner approval is recorded

**Key Rules**:
- Sale below minimum selling price permitted only with owner authorisation
- BELOW_MINIMUM_APPROVAL links to specific sale_item, not entire sale
- Owner who approved is recorded (`owner_user_id`)
- Reason and optional justification documented
- Audit trail: both BUSINESS_TRANSACTION_AUDIT and SECURITY_AUDIT_LOG entries

#### 3.9 Stock Movements and Corrections
1. **Any stock change** (receipt, sale, adjustment) creates **STOCK_MOVEMENT** record
2. Movement codes: `PURCHASE`, `SALE`, `OPENING_INVENTORY`, `ADJUSTMENT`, `REVERSAL`
3. `delta_quantity`: positive=receipt, negative=sale/adjustment
4. `user_id` (attendant who performed action) is mandatory
5. `created_at` stores UTC instants
6. Related IDs reference the source item (`purchase_item_id`, `sale_item_id`, `opening_stock_entry_id`)

**Corrections**:
- **ADJUSTMENT**: Record stock adjustment (e.g., count discrepancy, damage, theft)
- **REVERSAL**: Record reversal of a previous sale/movement (preserve historical record)
- Both ADJUSTMENT and REVERSAL update `CURRENT_STOCK` within same transaction
- Historical record is preserved; corrections add new ledger entries

**Key Rules**:
- Every movement updates both `STOCK_MOVEMENT` ledger and `CURRENT_STOCK` balance atomically
- Two concurrent sales must not both successfully sell the same remaining stock (concurrency control)
- Stock must never go negative (system prevents overselling)
- All corrections preserve the historical record

#### 3.10 Audit History
Two distinct audit concerns:

**Business Transaction History (BUSINESS_TRANSACTION_AUDIT)**:
- `action_type`: SALE, PURCHASE, RECEIVING, STOCK_MOVEMENT, CORRECTION, REVERSAL
- `related_id`: movement_id, sale_item_id, purchase_item_id, opening_stock_entry_id
- `user_id`: who performed the action
- `before_values`: JSON, nullable (state before action)
- `after_values`: JSON, nullable (state after action)
- `created_at`: UTC instant
- `description`: not null (human-readable description)

**Security/Administrative Audit History (SECURITY_AUDIT_LOG)**:
- `action_type`: LOGIN, LOGOUT, PERMISSION_DENIED, ROLE_CHANGE
- `user_id`: who performed the action
- `target_resource`: what resource was affected
- `before_values`: JSON, nullable
- `after_values`: JSON, nullable
- `created_at`: UTC instant
- `description`: not null

#### 3.11 Reporting and Stock Valuation
1. **Business Owner** views reports
2. System queries across modules (read-only) to generate:
   - Shop-level summaries: total products, total inventory value, this-month sales, low-stock alerts, open approvals, cash flow
   - Business-level aggregates: across all shops owned by a business
   - Stock valuation: total inventory value (cost-based) for each shop — restricted to BUSINESS_OWNER access
   - Revenue summaries and product performance per shop and across business

**Key Rules**:
- Cost price restricted to BUSINESS_OWNER access
- NUMERIC for monetary values
- UTC timestamps for all reporting periods
- Reporting is query-only (no data entry workflows)

---

### Workflow Connections
```
Business Onboarding → Shop Creation → Manager/Attendant Assignment → Product Creation → Product Variations → Shop-Specific Pricing → Opening Inventory → Goods Receiving (Purchases) → Sales (with below-minimum approval) → Stock Movements/Corrections → Audit History → Reporting & Valuation
```

Each workflow feeds into the next, forming a complete lifecycle from business setup through daily operations to reporting and audit.

---

## 4. FRONTEND INFORMATION ARCHITECTURE

### Recommended Application Navigation Structure

#### Main Sidebar/Navigation (Desktop)
- **Fixed left sidebar** with the following items (per `docs/ui_context.md` Section 8):
  - Business Management
  - Shops
  - Products
  - Inventory
  - Purchases
  - Sales
  - Reports
  - Settings
- **Active item**: `color-primary` background or text
- **Hover state**: `color-primary` lighten on `color-surface`
- **Search**: Top of sidebar; filters items by name
- **Collapsible**: On tablet/mobile, collapses to icon-only sidebar

#### Main Sidebar/Navigation (Tablet/Mobile)
- **Collapsible** sidebar (icon-only)
- **Top navigation**: Hamburger menu
- **Top bar**: Business name and logo; shop selector dropdown; user profile menu (Logout, My Profile)
- **Breadcrumb**: "Home > Business Name > Shop Name"
- **Context banner**: "Currently viewing: Shop Name — Business Name" with `color-muted-text`

#### Pages and Subpages

| Page | Route | Role-Dependent | Description |
|---|---|---|---|
| Business Dashboard | `/business` | Owner | Summary cards, activity across all shops |
| Shop Dashboard | `/shop/:id` | Owner, Manager, Employee | Shop-specific metrics, stock levels, recent transactions |
| Product List | `/products` | Owner, Manager, Employee | Product catalogue with variation columns; cost price restricted |
| Product Detail | `/products/:id` | Owner, Manager, Owner-only cost | Product details, variations, pricing |
| Shop Inventory | `/shop/:id/inventory` | Owner, Manager, Employee | Current stock levels, low-stock alerts, stock status badges |
| Purchase Recording | `/shop/:id/purchases/new` | Owner, Manager, Employee | Purchase form, supplier, items |
| Sale Recording | `/shop/:id/sales/new` | Owner, Manager, Employee | Sale form, validation, below-minimum approval |
| Sale Detail | `/sales/:id` | Owner | Sale details, items, audit |
| Reports | `/reports` | Owner | Business summaries, stock valuation, performance metrics |
| User Management | `/business/:id/users` | Owner only | Assign roles per shop, manage attendants |
| Login | `/login` | Public | Authentication, session cookie |

#### Dashboards
- **Business Dashboard**: 4-6 summary cards (total products, total inventory value, this-month sales, low-stock alerts, open approvals, cash flow); 2-column on desktop, 1-column on tablet/mobile
- **Shop Dashboard**: Metric cards for shop-specific KPIs; activity summary with recent transactions and status badges; shop selection context banner

#### Forms
- **Product Form**: Name, variations (dimension_type + dimension_value), owner-cost price field (owner-only), min selling price
- **Purchase Form**: Supplier name, purchase items (product, variation, quantity, unit_cost), business ID filtering
- **Sale Form**: Product selection, variation, quantity, unit_price (with below-minimum validation), attendant attribution
- **Opening Stock Form**: Shop, product/variant, quantity, cost price (owner only), min selling price
- **User Management Form**: Role assignment per shop, attendant profile creation with PIN hashing

#### Tables
- **Product Table**: Name, SKU/Code, Variations (Size × Color), Stock Qty, Cost Price (restricted), Action buttons
- **Inventory Table**: Product, Variation, Qty, Stock Status (badge), Actions
- **Purchase Table**: Date, Supplier, Items, Unit Cost, Total, Status badge
- **Sales Table**: Date, Type, Product, Variations, Quantity, Unit Price, Total, Status badge
- **Audit Table**: Action type, Related item, User, Timestamp, Description
- All tables feature: sticky header, alternating row colours (`color-background`/`color-surface`), hover states, responsive scrolling on mobile

#### Detail Views
- **Product Detail**: Product name, variations table, pricing (owner-cost restricted), stock status, audit history
- **Sale Detail**: Sale items, unit prices, total, attendant attribution, below-minimum approval status, audit entries
- **Inventory Detail**: Current stock entry, movement ledger, balance history, correction/reversal options

#### Modals and Confirmation Flows
- **Purchase/Sale confirmation**: Before submitting, validate below-minimum price; show warning if under min selling price with "Request owner approval" CTA
- **Destructive actions** (delete product, revert stock): Model dialog with `color-warning` background, icon; primary "Delete/Revert" and secondary "Cancel" buttons; action logged with user, timestamp, and reason
- **Below-minimum approval**: Modal with reason/justification fields; primary "Approve" and secondary "Cancel"; owner user selected from business users
- **Opening stock confirmation**: Show current stock baseline; confirm quantity and pricing before recording

#### Role-Dependent Pages
| Page | Owner | Manager | Employee |
|---|---|---|---|
| Business Dashboard | ✅ | ❌ | ❌ |
| Shop Dashboard | ✅ | ✅ | ✅ (limited) |
| Product List | ✅ | ✅ | ✅ (cost restricted) |
| Product Detail | ✅ | ✅ | ✅ (cost masked) |
| Shop Inventory | ✅ | ✅ | ✅ (read-only stock status) |
| Purchase Recording | ✅ | ✅ | ✅ |
| Sale Recording | ✅ | ✅ | ✅ |
| Reports | ✅ | ❌ | ❌ |
| User Management | ✅ | ❌ | ❌ |
| Below-minimum approval | ✅ | ❌ | ❌ |

---

## 5. SCREEN-BY-SCREEN DESIGN REQUIREMENTS

### 5.1 Business Dashboard
- **Purpose**: Overview of business performance across all shops
- **Intended user**: Business Owner
- **Information displayed**:
  - Summary cards: total products, total inventory value, this-month sales, low-stock alerts, open approvals, cash flow
  - Activity summary: recent transactions (last 7/30 days) with status badges
  - Shop selector for navigating between shops
- **Actions available**: Navigate to shop detail, refresh data, toggle auto-refresh
- **Required form fields**: None (read-only dashboard)
- **Validation rules**: None
- **Loading state**: Spinner on summary cards during data fetch
- **Empty state**: "No businesses found" if owner has no businesses
- **Error state**: Toast "Unable to load business data. Please try again."
- **Permission restrictions**: Owner only

### 5.2 Shop Dashboard
- **Purpose**: Shop-level operational overview
- **Intended user**: Owner, Manager, Employee (limited)
- **Information displayed**:
  - Current stock levels with status badges (In Stock/Low Stock/Out of Stock)
  - Recent transactions (last 7/30 days)
  - Low-stock alerts
  - Shop context banner ("Currently viewing: Shop Name — Business Name")
- **Actions available**: Navigate to product list, record opening stock, record purchase, record sale, view reports
- **Required form fields**: None (read-only dashboard)
- **Validation rules**: None
- **Loading state**: Spinner on cards and activity table during data fetch
- **Empty state**: "No stock recorded" or "No transactions yet"
- **Error state**: Toast "Unable to load shop data. Please try again."
- **Permission restrictions**: All roles can view; cost price restricted to Owner

### 5.3 Product List
- **Purpose**: Browse product catalogue with variations and stock levels
- **Intended user**: Owner, Manager, Employee
- **Information displayed**:
  - Product name, variation details (e.g., "Size × Color")
  - Current stock quantity per shop
  - Cost price (Owner only; others see "—" or "N/A" in `color-muted-text`)
  - Min selling price (visible to all, or restricted)
  - Action buttons (view detail, record stock, etc.)
- **Actions available**: View product detail, record opening stock, record purchase, record sale
- **Required form fields**: None (listing screen)
- **Validation rules**: None
- **Loading state**: Skeleton table or spinner during fetch
- **Empty state**: "No products found"
- **Error state**: Toast "Unable to load products. Please try again."
- **Permission restrictions**: Cost price visible to Owner only; others see masked value
- **Responsive**: Horizontal scrolling on mobile < 768px; fixed header; column priority (name, key qty/value visible; tertiary details hidden)

### 5.4 Product Detail
- **Purpose**: View product details and manage variations/pricing
- **Intended user**: Owner (full), Manager/Employee (view only, cost masked)
- **Information displayed**:
  - Product name
  - Variations table (dimension_type + dimension_value)
  - Shop-specific pricing table (cost price Owner-only, min selling price)
  - Current stock levels per shop
  - Audit history for this product
- **Actions available**: Edit product, add variation, edit pricing (Owner), record opening stock, record purchase, record sale
- **Required form fields**: Product name; variation dimension_type + dimension_value
- **Validation rules**: Variation must be unique per (business_id, product_id, dimension_type, dimension_value)
- **Loading state**: Spinner during data fetch
- **Empty state**: "No variations found for this product"
- **Error state**: Toast "Unable to load product details. Please try again."
- **Permission restrictions**: Cost price visible to Owner only; others see masked/—

### 5.4.1 Product Variation Sub-screen
- **Purpose**: Add or edit a product variation
- **Intended user**: Owner (full), Manager/Employee (add variations within constraints)
- **Information displayed**: dimension_type selector, dimension_value input
- **Required form fields**: dimension_type (from: SIZE, COLOR, MATERIAL, HEIGHT, TYPE or open string), dimension_value (not null)
- **Validation rules**: Combination of (business_id, product_id, dimension_type, dimension_value) must be unique
- **Loading state**: Spinner during save
- **Empty state**: N/A
- **Error state**: "Variation already exists for this product" or "Required fields missing"
- **Permission restrictions**: Owner can edit all; Manager/Employee can add but not modify cost price

### 5.5 Shop Inventory
- **Purpose**: View and manage current stock levels at a shop
- **Intended user**: Owner, Manager, Employee
- **Information displayed**:
  - Product list with variation details
  - Current quantity per product-variant combination
  - Stock status badge (In Stock: `color-success`; Low Stock: `color-warning`; Out of Stock: `color-error`)
  - Low-stock threshold configuration
  - Stock movement ledger (recent entries)
- **Actions available**: Record stock adjustment, view movement details, initiate correction/reversal
- **Required form fields**: Product, variation (if applicable), quantity delta, reason (ADJUSTMENT/REVERSAL)
- **Validation rules**: Stock must not go negative; reason must be valid code (PURCHASE/SALE/OPENING_INVENTORY/ADJUSTMENT/REVERSAL)
- **Loading state**: Spinner during fetch/save
- **Empty state**: "No stock recorded for this shop"
- **Error state**: "Unable to load inventory. Please try again. Stock would go below zero."
- **Permission restrictions**: All roles can view; only Owner/Manager can record adjustments/reversals

### 5.6 Purchase Recording
- **Purpose**: Record supplier delivery and update inventory
- **Intended user**: Owner, Manager, Employee
- **Information displayed**:
  - Supplier name
  - Purchase items: product, variation, quantity, unit_cost
  - Total cost (restricted visibility)
  - Validation warnings (below checks, stock level impacts)
- **Required form fields**: Supplier name; at least one purchase item (product + variation + quantity)
- **Validation rules**: 
  - Purchase items must reference variations belonging to the same Business as the purchase's shop
  - unit_cost restricted visibility (Owner only)
  - Quantity must be > 0
- **Loading state**: Spinner during API calls (fetch products/variations, save purchase)
- **Empty state**: N/A
- **Error state**: 
  - "Variation does not belong to the same business as this shop"
  - "Unable to save purchase. Please try again."
  - "Insufficient stock if this is a receiving adjustment"
- **Permission restrictions**: All roles can record purchases; cost visibility restricted to Owner

### 5.7 Sale Recording
- **Purpose**: Record customer sale and decrement inventory
- **Intended user**: Owner, Manager, Employee
- **Information displayed**:
  - Product selection with variation picker
  - Quantity to sell
  - Unit price (with below-minimum validation)
  - Attendant attribution (selector or current user)
  - Below-minimum price warning and approval CTA
- **Required form fields**: Product, variation, quantity (> 0), unit_price
- **Validation rules**:
  - unit_price >= min_selling_price for the referenced variation
  - If unit_price < min_selling_price: show warning + "Request owner approval" CTA
  - Quantity must not exceed available stock
  - Attendant must be assigned
- **Loading state**: Spinner during validation and API calls
- **Empty state**: N/A
- **Error state**:
  - "Quantity exceeds available stock"
  - "Price must be at or above the minimum selling price"
  - "Owner approval required for below-minimum price" (with approval modal)
  - "Unable to save sale. Please try again."
- **Permission restrictions**: All roles can record sales; below-minimum approval requires Owner

### 5.8 Below-Minimum Price Approval
- **Purpose**: Owner approval for sales below minimum selling price
- **Intended user**: Business Owner (approver), Manager/Employee (initiator)
- **Information displayed**:
  - Sale item details (product, variation, quantity, unit_price, min_selling_price)
  - Current unit_price vs. min_selling_price comparison
  - Reason field (required, free text)
  - Justification field (optional, free text)
  - Approve/Cancel buttons
- **Required form fields**: Reason (required), Approve/Cancel decision
- **Validation rules**: Reason must not be empty; unit_price must be < min_selling_price
- **Loading state**: Spinner during approval API call
- **Empty state**: N/A
- **Error state**: "Reason is required", "Only Business Owners can approve"
- **Permission restrictions**: Only Business Owner can approve; Manager/Employee can initiate but not approve

### 5.9 Reports
- **Purpose**: Business and shop summaries, stock valuation, performance metrics
- **Intended user**: Business Owner (full), Manager/Employee (limited/read-only)
- **Information displayed**:
  - Shop-level summaries: total products, total inventory value, this-month sales, low-stock alerts, open approvals, cash flow
  - Business-level aggregates: across all shops owned by a business
  - Stock valuation: total inventory value (cost-based) for each shop — restricted to BUSINESS_OWNER
  - Revenue summaries and product performance per shop and across business
  - Time period selector (last 7/30 days, custom range)
- **Actions available**: Export data, change time period, drill down to shop detail
- **Required form fields**: Time period (last 7/30 days or custom)
- **Validation rules**: Time period must be valid date range
- **Loading state**: Spinner during cross-module data fetch
- **Empty state**: "No data available for the selected period"
- **Error state**: "Unable to load reports. Please try again."
- **Permission restrictions**: Cost price and stock valuation restricted to BUSINESS_OWNER; others see masked values or "—"

### 5.10 User Management
- **Purpose**: Assign roles per shop, manage attendant profiles
- **Intended user**: Business Owner only
- **Information displayed**:
  - List of shops in the business
  - Per-shop: role assignments (Owner/Manager/Employee), attendant profiles, PIN management
  - User list with role badges
- **Required form fields**: Shop selection, role assignment, user selection
- **Validation rules**: Owner cannot be removed from a shop; at least one Owner must exist per business
- **Loading state**: Spinner during user role updates
- **Empty state**: "No users found for this business"
- **Error state**: "Unable to update user roles. Please try again."
- **Permission restrictions**: Owner only

---

## 6. UI/UX DIRECTION

### Visual Direction (from `docs/ui_context.md` Section 1)
- **Clean, modern, professional**: Interface reflects a business-management application
- **Simple and easy to understand**: Every screen self-explanatory; avoid jargon
- **Prioritise usability over decoration**: Visual elements serve a purpose (guiding user, conveying status, grouping information)
- **Consistent layouts and interactions**: Modals, forms, tables, buttons behave predictably across application

### Layout and Spacing
- **4-point spacing scale**: `4px` (`space-1`), `8px` (`space-2`), `12px` (`space-3`), `16px` (`space-4`), `24px` (`space-5`), `32px` (`space-6`)
- **Page margins**: `space-6` (32px) on desktop, `space-4` (16px) on tablet, `space-2` (8px) on mobile
- **Card spacing**: `space-4` (16px) between cards and within card content
- **Form spacing**: `space-3` (12px) between form groups; `space-4` (16px) between label and input
- **Responsive behaviour**:
  - Desktop: Full-width cards, 2-column layouts where appropriate
  - Tablet: Single-column cards, reduced spacing (`space-3`)
  - Mobile: Compact layout, `space-2` (8px) gaps, collapsible sidebars

### Typography (from `docs/ui_context.md` Section 3)
- **Font family**: System font stack, sans-serif
- **Text-heading-1**: 2rem, 600 weight — page titles, section headers
- **Text-heading-2**: 1.75rem, 600 weight — feature headers, card titles
- **Text-heading-3**: 1.5rem, 600 weight — sub-sections, section titles
- **Text-body**: 1rem, 400 weight — body text, descriptions
- **Text-label**: 0.875rem, 500 weight — form labels, table column headers
- **Text-caption**: 0.75rem, 400 weight — placeholders, meta information, small notes
- **Text-mono**: 1rem, 400 weight — code snippets, numeric values alignment
- **Font weight**: 400 (normal), 500 (medium), 600 (semibold); do not use weights above 600 in UI text
- **Line height**: 1.5 for body text, 1.25 for headings

### Colours (from `docs/ui_context.md` Section 2)
| Token | Usage |
|---|---|
| `color-primary` | Primary action buttons, active states, focus indicators |
| `color-secondary` | Secondary actions, less prominent buttons, section dividers |
| `color-background` | Page background |
| `color-surface` | Card, panel, and modal backgrounds |
| `color-main-text` | Primary text colour for headings and body |
| `color-muted-text` | Secondary text, hints, placeholders, disabled states |
| `color-border` | Input borders, table cell separators, component boundaries |
| `color-success` | Successful operations, stock receipt, green indicators |
| `color-warning` | Cautionary states, low stock warnings, validation warnings |
| `color-error` | Errors, out-of-stock, failed operations, danger indicators |
| `color-informational` | Informational banners, system status, neutral highlights |

### Components (from `docs/ui_context.md` Sections 5-9)
- **Buttons**: 5 variants (primary, secondary, success, warning, outline); small/medium sizes; disabled/focus states
- **Inputs**: 40px height (default), 1px border `color-border`, focused with focus ring, invalid with `color-error`; placeholder `color-muted-text`; label top-aligned or inline
- **Selects/Dropdowns**: 40px height; no-search capability; disabled state
- **Checkboxes/Radio Buttons**: 20×20px hit area; checked state filled with `color-primary`; disabled state
- **Tables**: Header `color-main-text` on `color-surface`; zebra striping; hover state; action columns; responsive horizontal scroll on mobile
- **Cards**: `color-surface` background, optional border, header with title, content, optional footer
- **Modals/Dialogs**: `rgba(0,0,0,0.5)` backdrop; modal `color-surface` with `max-width: 90vw`/`max-height: 90vh`; focus trap; `Esc` to close
- **Badges/Status Indicators**: Small (20px height) or status pill (24px height); color map to success/warning/error/informational
- **Navigation/Sidebar**: Fixed on desktop, collapsible on tablet/mobile; active item `color-primary`; top bar with business/shop context
- **Pagination**: 10/20/50 items per page; current page `color-primary`; total count displayed
- **Notifications/Alerts**: Toast top-bar (auto-dismiss 4s, manual dismiss); inline alert; confirmation dialog with `color-warning`

### Responsive Behaviour
- **Desktop**: Full-width cards, 2-column layouts
- **Tablet**: Single-column cards, reduced spacing (`space-3`)
- **Mobile**: Compact layout, `space-2` (8px) gaps, collapsible sidebars
- Interface must remain usable for shop attendants using smaller screens

### Accessibility (from `docs/ui_context.md` Section 10)
- **Minimum contrast ratio**: 4.5:1 for normal text, 3:1 for large text (WCAG AA)
- **Tool**: Use Stark or Axe contrast checker during development
- **Keyboard navigation**: Logical tab through form fields, buttons, links, interactive table cells; skip link "Skip to main content"
- **Visible focus states**: `box-shadow: 0 0 0 2px color-primary` (3px width, 8px offset); do not remove default focus styles without alternative
- **Clear interactive feedback**: Hover `background-color: rgba(var(--color-primary-rgb), 0.1)`; active state; disabled `cursor: not-available`; `opacity: 0.5`
- **Confirmation for destructive actions**: Model dialog with `color-warning` background + icon; primary "Delete" + secondary "Cancel"; action logged with user, timestamp, reason
- **Accessible labels**: `<label>` elements paired with `for`/`id`; `aria-label`/`aria-labelledby` for icon-only buttons; `aria-describedby` to link input with validation/error messages

### Data-Heavy Interface Patterns
- **Large tables**: Horizontal scrolling on < 768px; fixed header (`position: sticky; top: 0; background: color-background`); column priority on mobile (show only critical columns; "Columns" toggle menu via `localStorage`)
- **Pagination**: 10/20/50 items per page; "Showing X–Y of Z items"
- **Dashboard summary cards**: 2-column on desktop, 1-column on tablet/mobile; `space-4` between cards
- **Activity summaries**: Sticky header; alternating row colours; summary stats above/below table
- **Monetary values**: NUMERIC with 2 decimal places; thousands separator as space (e.g., "1 250.00"); restricted display (Owner sees cost price; others see "—" or filtered fields)
- **Stock status**: Small badge with `color-success`/`color-warning`/`color-error` + text (In Stock/Low Stock/Out of Stock); numeric supplement in `color-muted-text` below badge

### Design System Confirmation
- **Do not invent a new design system** — the documented token system, spacing scale, colour palette, and component patterns are already established in `docs/ui_context.md`
- **Reuse existing patterns** — extract shared styling into `src/components/` shared components
- **Apply design tokens** from `~/styles/tokens.css` (or project equivalent); never hardcode hex values, spacing units, or font sizes directly
- **Import from `@/components`** (path alias configured in Vite/TSConfig)

---

## 7. FRONTEND/BACKEND COMMUNICATION

### API Structure and Endpoints
The React frontend communicates with Spring Boot via REST APIs, versioned at `/api/v1/...`:

| Module | Key Endpoints |
|---|---|
| **Business** | `GET /api/v1/business`, `POST /api/v1/business`, `GET /api/v1/business/{id}` |
| **Shop** | `GET /api/v1/shops`, `POST /api/v1/shops`, `GET /api/v1/shops/{id}` |
| **Product** | `GET /api/v1/products`, `POST /api/v1/products`, `GET /api/v1/products/{id}` |
| **Product Variation** | `GET /api/v1/product-variations`, `POST /api/v1/product-variations` |
| **Shop Variation Pricing** | `GET /api/v1/shop-variation-pricing`, `POST /api/v1/shop-variation-pricing` |
| **Current Stock** | `GET /api/v1/current-stock`, `POST /api/v1/current-stock` |
| **Stock Movement** | `GET /api/v1/stock-movements`, `POST /api/v1/stock-movements` |
| **Purchase** | `GET /api/v1/purchases`, `POST /api/v1/purchases` |
| **Sale** | `GET /api/v1/sales`, `POST /api/v1/sales` |
| **Below-Minimum Approval** | `POST /api/v1/below-minimum-approvals` |
| **Reports** | `GET /api/v1/reports` |
| **User/Role** | `GET /api/v1/users`, `POST /api/v1/users`, role assignments |

### Request and Response DTOs
- **All API requests/responses use JSON**
- **Request DTOs** validated using Jakarta Bean Validation (`@NotNull`, `@Size`, `@DecimalMin`, etc.) on the backend
- **Response DTOs** shape data for frontend, controlling field visibility and naming
- **Response DTOs do not expose** internal entity references or sensitive fields (e.g., `cost_price`)
- **Example Product Response** (Owner vs. Manager):
  - Owner: includes `costPrice` field
  - Manager: `costPrice` omitted or masked to `null`, shown as "—"

### Authentication and Session Cookies
- **Session-based authentication** using HTTP-only, Secure, SameSite=Lax cookies
- **Backend creates session** upon successful login; session ID transmitted to client via cookie
- **Cookie attributes**: `HttpOnly` (inaccessible to JavaScript), `Secure` (HTTPS only), `SameSite=Lax` (prevents CSRF from other sites)
- **Frontend includes cookie** automatically via `fetchWithCookies` utility (all API calls)
- **Session timeout**: Configured appropriate duration; inactive users logged out

### CSRF Protection
- **Spring Security CSRF protection enabled** for all state-changing endpoints
- **CSRF tokens managed automatically** for HTML form submissions
- **API endpoints using JSON over POST/PUT/DELETE**: either include CSRF token in request body/header OR be exempt (configured via Spring Security for API usage)
- **Frontend**: `fetchWithCookies` utility handles cookie inclusion; for non-form endpoints, CSRF exemption or token header approach

### Error Handling
- **All API error responses** follow the `ApiError` model (timestamp, status, code, message, path, fieldErrors)
- **401 Unauthorized**: Missing/invalid authentication; handled by `AuthenticationEntryPoint`
- **403 Forbidden**: Authenticated user lacking permission; handled by `AccessDeniedHandler`
- **400 Bad Request**: Validation failures
- **404 Not Found**: Entity does not exist
- **409 Conflict**: Business rule violations (e.g., selling product with zero stock)
- **422 Unprocessable Entity**: Business rule violations
- **500 Internal Server Error**: Unexpected exceptions (never expose stack traces)
- **Error response format**: Consistent across all endpoints; `message` user-friendly, safe to expose; `fieldErrors` for form redisplay

### Role-Based Access
- **Backend enforces all authorization** — frontend is a client, not an authority
- **Every repository method and service operation** filters by `business_id` and `shop_id` context
- **`costPrice` field**: Only visible to `BUSINESS_OWNER`; DTOs for other roles omit/mask it
- **Example Spring Security expression**: `@PreAuthorize("hasRole('BUSINESS_OWNER') or #shop.business.id == authentication.principal.business.id")`
- **Never trust `business_id`/`shop_id` values supplied by client** — always verify authenticated user owns the business/shop

### Complete Journey: User Action → Database → Response

**Example: Recording a Sale**

1. **User action in UI**: Shop Manager navigates to sale recording screen, selects product/variant, enters quantity and unit price, selects attendant, clicks "Record Sale"

2. **Frontend validation**:
   - Check quantity > 0 and ≤ available stock
   - Check unit_price >= min_selling_price for the variation
   - If unit_price < min_selling_price: show warning + "Request owner approval" CTA
   - Disable submit button while pending

3. **API call**: `POST /api/v1/sales` with JSON body:
   ```json
   {
     "shopId": 1,
     "productId": 5,
     "variationId": 2,
     "quantity": 3,
     "unitPrice": 29.99,
     "attendantUserId": 12
   }
   ```
   - Includes session cookie for authentication

4. **Backend validation** (service layer):
   - Verify product belongs to shop's business
   - Check variation belongs to same business as shop
   - Check `unitPrice >= minSellingPrice` for the variation
   - If `unitPrice < minSellingPrice`: check for existing BELOW_MINIMUM_APPROVAL; if none, reject or require new approval
   - Check available stock ≥ quantity
   - If all pass: create SALE record, create SALE_ITEM records, create STOCK_MOVEMENT (reason=SALE, delta_quantity=-quantity), update CURRENT_STOCK quantity, create BUSINESS_TRANSACTION_AUDIT entry

5. **Response**: `201 Created` with sale summary, or `400/422` with validation errors

6. **Frontend response handling**:
   - `201`: Show success toast "Sale recorded"; navigate to sale detail; update inventory display
   - `400/422`: Display field errors; preserve form data; scroll to first error
   - `401`: Redirect to login; clear session
   - `403`: Show "Insufficient permissions" message

7. **Background effects**:
   - **STOCK_MOVEMENT** ledger entry appended atomically with CURRENT_STOCK update (same transaction)
   - **BUSINESS_TRANSACTION_AUDIT** entry created with action_type=SALE, related_id=sale_item_id, user_id=attendant, before/after values, description
   - If unit_price < min_selling_price: **BELOW_MINIMUM_APPROVAL** created with sale_item_id, owner_user_id, reason, justification

**Example: Recording Opening Inventory**

1. **User action**: Shop Manager navigates to opening stock screen, selects product/variant, enters quantity, clicks "Record Opening Stock"

2. **API call**: `POST /api/v1/current-stock/opening` with:
   ```json
   {
     "shopId": 1,
     "productId": 5,
     "variationId": 2,
     "quantity": 50,
     "recordedBy": 12  // attendant user ID
   }
   ```

3. **Backend** (atomic transaction):
   - Create **CURRENT_STOCK** entry (unique on shop_id, product_id, variation_id; quantity = 50)
   - Create **STOCK_MOVEMENT** (reason=OPENING_INVENTORY, delta_quantity=+50, user_id=12, opening_stock_entry_id=new_entry_id)
   - No prior stock exists, so this is the baseline

4. **Response**: `201 Created` with current stock entry details

5. **Background**: All subsequent stock movements (purchases, sales) will reference this opening stock entry via `opening_stock_entry_id`; current balance derives from ledger

**Example: Below-Minimum Price Approval Workflow**

1. **User action**: Sale recorded with unit_price < min_selling_price

2. **Frontend**: Show warning "Price is below minimum selling price. Request owner approval?"

3. **API call**: `POST /api/v1/below-minimum-approvals` with:
   ```json
   {
     "saleItemId": 42,
     "ownerUserId": 1,  // Business Owner
     "reason": "Promotional launch pricing",
     "justification": "Grand opening special"
   }
   ```

4. **Backend**: 
   - Verify ownerUserId has BUSINESS_OWNER role
   - Create BELOW_MINIMUM_APPROVAL record
   - Sale proceeds (was blocked pending approval)
   - Create SECURITY_AUDIT_LOG entry (action=ROLE_CHANGE/PERMISSION_DENIED if relevant)

5. **Response**: `200 OK` with approval confirmation

6. **Background**: Sale now complete; inventory decremented; audit trails updated

### API Client Conventions (from `docs/code_standard.md` and `docs/ui_context.md`)
- **All API calls** go through `api.ts` functions in each feature folder
- **All API calls include session cookie** via `fetchWithCookies` utility
- **Do not hardcode API URLs** — use provided `api.ts` functions
- **API endpoints versioned** at path level (`/api/v1/...`)
- **Response data mapped to TypeScript types** in `types.ts`; shape mismatch triggers compile-time error
- **Error handling centralized in API client**; network errors and 4xx/5xx handled consistently
- **Do not introduce unapproved UI libraries** — approved stack is React + TypeScript + Vite with custom design tokens
- **Import design tokens** from `~/styles/tokens.css`; never hardcode hex values, spacing units, or font sizes

---

## 8. CURRENT FRONTEND ASSESSMENT

### What Screens Genuinely Exist (Inspected)
Based on actual source code inspection:

| Feature | Status | Notes |
|---|---|---|
| **Identity/Login** | ✅ Functional | `IdentityFeature.tsx`, `IdentityFeature.js`, `IdentityFeature.d.ts` exist; `useAuth` hook implemented; `MainLayout`, `Sidebar`, `Topbar` layouts exist |
| **Business** | ⚠️ Scaffold | `BusinessFeature.tsx` exists with basic structure; API calls in `business/api.ts`; minimal UI - no dashboard or management screens fully implemented |
| **Shop** | ⚠️ Scaffold | `ShopFeature.tsx` exists; basic structure; API calls in `shop/api.ts`; no detailed shop management screens |
| **Product** | ⚠️ Scaffold | `ProductFeature.tsx` exists; API calls in `product/api.ts`; product list/detail not fully UI'd |
| **Inventory** | ✅ Partially Functional | `InventoryFeature.tsx` exists with enhanced current stock fetching (per git diff); `InventoryFeature.js` updated to fetch current stock on shop change; types updated |
| **Purchase** | ⚠️ Scaffold | `PurchaseFeature.tsx` exists; basic structure; API calls in `purchase/api.ts`; no full purchase recording UI |
| **Sales** | ⚠️ Scaffold | `SalesFeature.tsx` exists; basic structure; API calls in `sales/api.ts`; no full sales recording UI with below-minimum approval |
| **Reports** | ⚠️ Scaffold | `ReportingFeature.tsx` exists; basic structure; API calls in `reporting/api.ts`; no reporting dashboards |
| **Sidebar/Topbar/MainLayout** | ✅ Implemented | `MainLayout.tsx`, `Sidebar.tsx`, `Topbar.tsx` exist with design token integration |
| **useAuth Hook** | ✅ Functional | Authentication state, session cookie management, role checking |

### What Is Only a Scaffold
- Most feature screens have `.tsx`, `.js`, `.d.ts`, `.api.{ts,js}` files but minimal UI implementation
- Many screens are essentially page containers with API calls defined but no actual form interfaces
- Design tokens integrated into `MainLayout` and `Sidebar` but not consistently across all screens
- `InventoryFeature` has recent enhancements (per git diff) but still scaffold-level in many areas

### What Is Missing
- **Product list/detail screens** with full UX (currently scaffold only)
- **Shop inventory dashboard** with stock status badges and low-stock alerts
- **Purchase recording form** with validation and purchase item management
- **Sale recording form** with below-minimum price validation and approval flow
- **User management** interface for role assignment per shop
- **Reports/dashboard** screens for business/shop summaries and stock valuation
- **Below-minimum price approval modal** with owner selection and reason/justification
- **Confirmation modals** for destructive actions (delete product, revert stock)
- **Empty states**, error states, and loading indicators across screens
- **Responsive design** implementation for tablet/mobile beyond the layout files
- **Design token application** consistently (some screens use hardcoded values)

### What Is Functional
- **Authentication and session management** (via `useAuth` hook and `MainLayout`)
- **Sidebar navigation** with active state highlighting
- **Design token system** partially applied (MainLayout, Sidebar)
- **Inventory feature** recent enhancements (fetch current stock on shop change)
- **API client structure** defined in all feature `api.ts` files
- **TypeScript type definitions** in all feature `types.ts` files
- **Component organization** following the feature-per-module pattern

### What Needs Redesign or Implementation
- **Full product catalogue UI** with variation management and pricing
- **Complete shop inventory management** with status badges and actions
- **Purchase and sale recording forms** with all validation and approval workflows
- **User role management** interface
- **Reporting and valuation dashboards**
- **Comprehensive design token application** across all screens
- **Responsive design** for all pages (currently mostly desktop-focused in layouts)
- **Accessibility implementations** (focus states, ARIA labels, contrast ratios)
- **Error and empty state** handling across all screens

---

## 9. DESIGN AND IMPLEMENTATION PRIORITIES

### Practical Order for Designing and Building the Frontend

#### Phase 1: Foundation (Already Partially Complete)
1. **Authentication and session management** — Already functional via `useAuth` hook
2. **Main layout and navigation** — `MainLayout`, `Sidebar`, `Topbar` with design tokens
3. **API client structure** — All feature `api.ts` files with `fetchWithCookies` utility
4. **TypeScript type definitions** — All feature `types.ts` files aligned with backend DTOs

#### Phase 2: Core Workflows (High Priority)
5. **Product catalogue** — Product list and detail screens with variation management
   - *Dependency*: Business must exist; product variations ERD constraints
6. **Shop inventory** — Current stock display with status badges, low-stock alerts
   - *Dependency*: Product catalogue; current stock ERD; stock movement ledger
7. **Purchase recording** — Supplier delivery form with validation
   - *Dependency*: Product/variation catalogue; shop-business consistency checks
8. **Sale recording** — Sales form with below-minimum price validation and approval
   - *Dependency*: Product/variation catalogue; min selling price ERD; below-minimum approval mechanism

#### Phase 3: Role-Dependent Screens (Medium Priority)
9. **User management** — Role assignment per shop, attendant profile management
   - *Dependency*: Authentication; role system; business/shop hierarchy
10. **Below-minimum price approval** — Owner approval modal with reason/justification
    - *Dependency*: Sale recording; min selling price enforcement; owner role

#### Phase 4: Reporting and Valuation (Lower Priority)
11. **Reports and stock valuation** — Business/shop summaries, cost-based valuation
    - *Dependency*: All previous workflows; NUMERIC monetary formatting; cost price protection
11. **Audit history** — Business transaction and security audit logs
    - *Dependency*: All transactional workflows; audit ERD; user attribution

#### Phase 5: Polish and Responsive
12. **Responsive design** for all screens (tablet/mobile)
13. **Accessibility implementations** (contrast, focus states, ARIA labels)
14. **Error and empty state** handling across all screens
15. **Design token consistency** review and refinement

### Dependencies Between Screens and Workflows
```
Authentication → Layout/Navigation → Product Catalogue → Inventory → Purchase → Sale → Reports
          ↘ User Management ↘ Below-Minimum Approval 
```
- **Product catalogue** is the foundational dependency — most other workflows depend on product/variation data
- **Inventory** depends on product catalogue (for stock entries) and opening inventory (baseline)
- **Purchase** depends on product/variation catalogue and shop-business consistency
- **Sale** depends on product catalogue, inventory (stock check), and min selling price
- **Below-minimum approval** depends on sale recording
- **User management** depends on authentication and business/shop hierarchy
- **Reports** depend on all previous workflows having functional data

### Existing Functionality vs. Proposed UI Work
| Area | Existing | Needed |
|---|---|---|
| Authentication | ✅ (useAuth hook, layouts) | Full login UI polish |
| Navigation | ✅ (Sidebar, Topbar, MainLayout) | Consistent design token application |
| API structure | ✅ (all feature api.ts files) | Full endpoint implementation |
| Type definitions | ✅ (all feature types.ts) | Type-safe frontend-bridge |
| Product list/detail | ⚠️ Scaffold only | Full UX with variation management |
| Inventory display | ⚠️ Partially functional | Full dashboard with status badges |
| Purchase recording | ⚠️ Scaffold only | Full form with validation |
| Sale recording | ⚠️ Scaffold only | Full form with below-minimum approval |
| User management | ❌ Not implemented | Full role assignment interface |
| Reports/valuation | ❌ Not implemented | Dashboards and summaries |
| Responsive design | ⚠️ Partial (layouts only) | All screens mobile/tablet |
| Accessibility | ❌ Not implemented | Contrast, focus states, ARIA |
| Error/empty states | ❌ Not implemented | Across all screens |

---

## 10. IMPORTANT BUSINESS RULES (UI Must Never Violate)

### Owner-Only Cost Visibility
- **Rule**: Product cost prices and cost valuations are visible only to Business Owners
- **UI must**: 
  - Show `costPrice` field and value to Owner role only
  - Show "—" or "N/A" in `color-muted-text` for Manager/Employee
  - Never display cost price in forms/inputs for non-Owner roles (or disable/hide the field)
  - In any table/list, apply muted text styling for cost column for non-owners
- **Backend already enforces**: DTOs omit/mask costPrice for non-owners
- **UI must not**: Display cost price inputs for Manager/Employee; never bypass the backend mask

### Minimum Selling Price Enforcement
- **Rule**: `unit_price` must be >= shop's `min_selling_price` for the referenced variation
- **UI must**: 
  - Validate unit_price >= min_selling_price before sale submission
  - Show warning when unit_price < min_selling_price
  - Provide "Request owner approval" CTA for below-minimum prices
  - Disable sale submission until issue resolved (or allow with approval pending)
- **Backend already enforces**: Service layer checks; BELOW_MINIMUM_APPROVAL mechanism
- **UI must not**: Allow sale submission with unit_price < min_selling_price without owner approval

### Owner Approval for Below-Minimum Sales
- **Rule**: Sale below minimum selling price permitted only with Business Owner authorisation
- **UI must**: 
  - Require owner approval when price is below minimum
  - Show approval modal with reason (required) and justification (optional) fields
  - Only select Business Owners in the approver selector
  - Log approval with user, timestamp, and reason
  - Display approval status in sale detail view
- **Backend already enforces**: BELOW_MINIMUM_APPROVAL entity; owner_user_id check
- **UI must not**: Allow sale below minimum without owner approval; never bypass the approval mechanism

### Shop-Specific Inventory
- **Rule**: Each shop maintains independent inventory; stock not shared across shops
- **UI must**: 
  - Filter all stock data by shop_id context
  - Never show another shop's inventory levels or movements
  - Shop selector must be present in multi-shop views
  - Purchase/sale recording scoped to selected shop
- **Backend already enforces**: business_id/shop_id filtering in all repository methods
- **UI must not**: Show aggregate data across shops without shop selector; never imply stock sharing

### Product Variations
- **Rule**: Variations unique per (business_id, product_id, dimension_type, dimension_value); open string for dimension_type
- **UI must**: 
  - Validate variation uniqueness before saving
  - Allow open string for dimension_type (not rigid enum)
  - Show variation details in product list and detail views
  - Variation deletion/editing respects the uniqueness constraint
- **Backend already enforces**: DB unique constraint; service layer validation
- **UI must not**: Allow duplicate variations; enforce enum only when ERD permits

### Tenant Isolation
- **Rule**: All tenant-owned records carry `business_id`; queries filter by business/shop context
- **UI must**: 
  - Always operate within selected shop/business context
  - Show shop/business selector in relevant screens
  - Never display data from other businesses/shops without explicit selection
  - Respect ArchUnit module boundary tests (frontend respects backend filtering)
- **Backend already enforces**: All repository queries filter by business_id/shop_id
- **UI must not**: Make API calls without business/shop context; never imply cross-business data access

### Stock Ledger Integrity
- **Rule**: Every stock change creates STOCK_MOVEMENT ledger entry; current_balance updates atomically
- **UI must**: 
  - Show stock movement ledger entries with timestamps, user, reason, delta_quantity
  - Never allow stock to go negative (system prevents)
  - Display current balance derives from ledger (not independent)
  - Corrections/additions preserve historical record
- **Backend already enforces**: Atomic transaction (ledger + balance); append-only ledger; concurrency control
- **UI must not**: Display current stock as independent of ledger; never suggest stock can be modified without a movement entry

---

## 11. OPEN QUESTIONS

### Unresolved Decisions from Documentation

| Question | Status | Notes |
|---|---|---|
| **Discount/minimum pricing enforcement rules** | Open | Beyond `unit_price >= min_selling_price` and below-minimum approval; exact business rules for discount allocation and minimum price enforcement require confirmation from business owner |
| **Stock correction/reversal workflow** | Open | Exact process for recording inventory corrections, reversals of sales, and handling of returned goods not fully specified; should preserve historical record per inventory tracking decision |
| **Exact indexing strategy** | Open | Additional indexes beyond approved unique constraints will be refined based on query patterns discovered during performance testing |
| **PostgreSQL Row-Level Security (RLS)** | Open | Deferred for MVP; evaluation for future release may reconsider based on tenancy isolation requirements |
| **Backup/disaster recovery planning** | Open | Formal backup policies and disaster recovery procedures are operational concerns deferred from architecture document |
| **Rounding mode and scale** | Open | Until confirmed, calculations should use `BigDecimal.ROUND_UNNECESSARY` where possible, falling back to `HALF_UP`; NGN (Nigerian Naira) is proposed initial currency; rounding rules require confirmation before final release |
| **Discount and minimum selling price business rules** | Open | Below-minimum approval mechanism is modelled; exact rules for discount allocation and minimum price enforcement require business owner confirmation |
| **Whether to implement PostgreSQL RLS** | Open | Deferred for MVP; future release may reconsider based on tenancy isolation requirements |

### Confirmed Requirements vs. Assumptions

**Confirmed (from documentation)**:
- Owner-only cost price visibility (architecture, code standard, ERD)
- Minimum selling price enforcement with below-minimum approval (roadmap, ERD, workflow rules)
- Shop isolation (each shop independent inventory) (ERD, architecture, code standard)
- Product variations with open string dimension_type (ERD)
- NUMERIC monetary type, BigDecimal Java (architecture, code standard, financial data handling)
- UTC timestamps for all created_at/updated_at (architecture, ERD, workflow rules)
- ArchUnit module boundary enforcement (architecture, code standard)
- Spring Security with session cookies, HttpOnly/Secure/SameSite (architecture, code standard, workflow rules)
- Two audit concerns: business transaction + security/administrative (ERD, architecture, workflow rules)

**Assumptions (not explicitly confirmed, proceed with caution)**:
- Specific permission matrix details (marked "Proposed" in roadmap Section 276)
- Exact role/permission granularity beyond OWNER/MANAGER/EMPLOYEE (marked "Open" in roadmap Section 277)
- Detailed method signatures and DTO contracts (marked "Proposed" in roadmap Section 277)
- Specific OpenAPI dependency (Springdoc-openapi vs Springfox marked "Proposed" in roadmap Section 89)
- Deployment provider and infrastructure choices (marked "Open" in roadmap Section 89)
- Whether VS Code becomes primary editor (marked optional in roadmap Section 91)
- Detailed stock correction/reversal workflow rules (marked "Open" in ERD Section 499, roadmap Section 224)
- Discount allocation rules beyond minimum price (marked "Open" in ERD Section 498, 534)
- Exact indexing strategy (marked "Open" in ERD Section 500, roadmap Section 548)
- Whether PostgreSQL RLS introduced later (marked "Open" in ERD Section 501, roadmap Section 554)
- Backup/disaster recovery planning (marked "Open" in ERD Section 502, roadmap Section 553)
- Hosting and deployment infrastructure (marked "Open" in architecture Section 552)
- Whether VS Code becomes mandatory (marked optional in code standard Section 617)

### Questions for Business Owner
1. What is the confirmed currency for the initial release? (Proposed: NGN, but needs confirmation)
2. What are the exact rounding rules for monetary calculations? (ROUND_UNNECESSARY vs HALF_UP; scale confirmation needed)
3. What is the low-stock threshold configuration per shop? (Project settings or per-shop configuration?)
4. Are there any business-specific rules for discount allocation that should be documented?
5. What is the expected scale of operation? (1-5 shops, 50-500 products per shop per success criteria)
6. What UI/color preferences exist beyond the documented token system?
7. Are there any role-specific UI requirements not covered by the documented roles?

---

## 12. PHASE 6 READINESS

### What Phase 6 Covers (Per Roadmap)
According to `docs/roadmap.md` Section 176-192, **Phase 6 — Purchases and Receiving** covers:

- **PURCHASE entity**: shop FK {not null}; supplier_name (VARCHAR(255)); total_cost (NUMERIC, not null); business_id FK {not null}; created_at
- **PURCHASE_ITEM entity**: purchase FK {not null}; product FK {not null}; variation FK {not null}; shop FK {not null}; business_id FK {not null}; quantity (not null); unit_cost (NUMERIC, not null)
- **Link purchase items** to variations belonging to the same business as the purchase's shop (business_id consistency requirement)
- **Record received purchase**: create PURCHASE record; create PURCHASE_ITEM records for each variation received; create STOCK_MOVEMENT with reason=PURCHASE; update CURRENT_STOCK quantity within the same transaction
- **No sales or sales-related workflows** implemented in this phase

### What Must Be Understood Before Phase 6 Implementation Begins

1. **Phase 5 must be complete** — Opening inventory, stock movements, and current balances must be verified and functional before purchases can be built on top of the inventory foundation

2. **Business rules from Phase 5 carry forward**:
   - Minimum selling price enforcement carries into purchase cost validation
   - Below-minimum approval mechanism may interact with purchase recording
   - Stock ledger consistency pattern established in Phase 5 applies to Phase 6

3. **Frontend dependencies**:
   - Purchase recording UI must be built (currently scaffold-only)
   - API clients in `purchase/api.ts` need full implementation
   - Type definitions in `purchase/types.ts` need alignment with backend DTOs
   - `PurchaseFeature.tsx` needs full UI implementation

4. **Critical data consistency**:
   - Purchase items must reference variations belonging to the same Business as the purchase's shop
   - CURRENT_STOCK updates must be atomic with STOCK_MOVEMENT ledger entries (same pattern as Phase 5)
   - total_cost restricted visibility to BUSINESS_OWNER (same as cost_price protection)

5. **Unresolved matters carrying forward**:
   - Rounding mode confirmation (ROUND_UNNECESSARY vs HALF_UP)
   - Low-stock threshold configuration
   - Exact indexing strategy for purchase queries
   - RLS evaluation decision
   - Backup/disaster recovery planning

6. **What Phase 6 does NOT cover** (per roadmap Definition of Done):
   - No sales or sales-related workflows
   - No corrections or audit-only workflows (those are Phase 8)
   - No new business workflows introduced — captures corrections and audit of existing workflows

### Phase 6 Readiness Checklist
- [ ] Phase 5 verification passing (37 tests, 0 failures, 0 errors confirmed)
- [ ] Opening inventory functional and tested
- [ ] Stock movement ledger and current balance consistent
- [ ] Cost price protection verified across roles
- [ ] Frontend scaffold for purchase recording exists and types aligned
- [ ] Business owner confirmation on rounding rules and low-stock thresholds
- [ ] No unresolved blocking issues from Phase 5 carry forward
- [ ] `mvn verify` passes all modules including ArchUnit tests
- [ ] Frontend build `npm run build` successful
- [ ] Phase 5 documentation updated and complete

### Phase 6 Does Not Start Until
- Phase 5 Definition of Done satisfied (as per roadmap Section 162-174)
- All outstanding open questions from Section 11 resolved or documented
- Frontend inventory feature at least at scaffold stage for purchase building upon
- No database migration history issues (Flyway checksums verified, no modified applied migrations)

---

## Summary of Handover Document

This comprehensive RBMS Product and Frontend Design Handover document provides:

1. **Product Overview**: Complete business problem, users, outcomes, scope
2. **Users and Permissions**: OWNER/MANAGER/EMPLOYEE capabilities in detail
3. **Business Workflows**: 11 complete workflows from onboarding through reporting, with connections
4. **Frontend Information Architecture**: Navigation, pages, dashboards, forms, tables, detail views, modals; role-dependent pages
5. **Screen-by-Screen Design Requirements**: 10 major screens with purpose, user, information, actions, fields, validation, states, permissions
6. **UI/UX Direction**: Visual direction, layout, typography, colours, components, responsive behaviour, accessibility, data-heavy patterns from documented token system
7. **Frontend/Backend Communication**: API structure, DTOs, authentication, CSRF, error handling, role-based access, complete journey examples
8. **Current Frontend Assessment**: What exists, what's scaffold, what's missing, what's functional, what needs redesign
9. **Design and Implementation Priorities**: Practical order with dependencies; existing vs. needed breakdown
10. **Important Business Rules**: 7 critical rules UI must never violate with specifics
11. **Open Questions**: 7 unresolved decisions from documentation + 7 confirmed requirements vs. assumptions + 7 questions for business owner
12. **Phase 6 Readiness**: What Phase 6 covers, what must be understood, readiness checklist, when Phase 6 starts

The document is based on authoritative project documents (`docs/project_overview.md`, `docs/roadmap.md`, `docs/architecture.md`, `docs/erd.md`, `docs/code_standard.md`, `docs/workflow_rules.md`, `docs/ui_context.md`) plus actual code inspection. No project files were modified and no Phase 6 work was initiated.

**File**: `/home/omotemmy/Documents/git-repositories/Retail-Business-Management-System/docs/RBMS_PRODUCT_AND_FRONTEND_DESIGN_HANDOVER.md`

**Size**: Comprehensive handover covering all 12 specified sections based on documented architecture and actual code state.

**Constraints honored**:
- No project files modified
- No Phase 6 work initiated
- No new requirements invented
- No assumptions silently made
- All information sourced from documented authoritative sources
- Actual code state inspected and reflected