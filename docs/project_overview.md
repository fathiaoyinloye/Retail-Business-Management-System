# Project Overview

## Project Overview

The **Retail Business Management System** is an internal management application designed for retail business owners who operate multiple shops. It provides a centralized platform to manage business operations, inventory, sales, and performance monitoring across all shops within a business.

The system addresses the need for retail business owners to maintain accountability and oversight across multiple shop locations, each of which independently manages its own products and inventory records.

## Problem Statement

Retail business owners operating multiple shops struggle with:
- Lack of centralized visibility into inventory and sales across all shops
- Difficulty maintaining accountability across independent shop operations
- Inability to consolidate business performance metrics in one place
- No structured way to track purchasing, stock receipt, and audit history
- Isolation of shop-level data with no aggregate business insights

## Project Objectives

- Enable business owners to manage their businesses and associated shops
- Provide product and product variation management across shops
- Allow recording of opening inventory for each shop
- Enable recording of purchases and stock receipt processes
- Support recording of sales transactions
- Allow monitoring of stock quantities at the shop level
- Provide business and shop performance analytics
- Monitor stock valuation and business activity metrics
- Maintain transaction and audit history for accountability
- Protect sensitive business information (cost prices, valuations) from unauthorized access

## Target Users

- **Business Owner**: Owns one or more retail businesses, requires overall visibility and management across all shops
- **Shop Manager**: Manages day-to-day operations at a specific shop level, including inventory, sales, and staff
- **Employee**: performs specific tasks such as recording sales, receiving stock, or managing products (role-based access)

## User Roles and Responsibilities

| Role | Responsibilities |
|---|---|
| Business Owner | - Owns and manages one or more businesses<br>- Can view aggregate performance across all shops<br>- Can add/remove shops and assign users<br>- Has access to all sensitive business data including cost prices and valuations|
| Shop Manager | - Manages product inventory for their shop<br>- Records opening inventory and stock receipts<br>- Records and oversees sales transactions<br>- Views shop-level performance reports<br>- Cannot access cost prices or business-level sensitive data beyond their shop|
| Employee | - Executes specific operational tasks (sell, receive stock)<br>- Inputs data as authorized by shop manager<br>- Limited data visibility based on role permissions|

## How the System Will Be Used

- Business owners log in to view their portfolio of businesses and associated shops
- Navigate to a specific shop to manage its products, inventory, and sales
- Record opening inventory at shop startup or after stocktake
- Process purchase receipts when new stock arrives
- Record sales transactions at point of sale
- View real-time stock quantities and alerts for low stock
- Generate performance reports for their shop or business
- Review transaction history and audit logs

## Core Business Capabilities

- **Business and Shop Management**: Create and manage businesses, add/remove shops, assign user roles
- **Product Management**: Manage product catalogs and product variations (e.g., size, color) per shop
- **Inventory Recording**: Record opening inventory and adjust stock levels
- **Purchase Recording**: Record supplier purchases and receive stock into shop inventory
- **Sales Recording**: Record customer sales transactions, decrementing inventory
- **Stock Monitoring**: View current stock quantities, receive low-stock alerts
- **Performance Monitoring**: View sales reports, revenue summaries, product performance per shop and across business
- **Stock Valuation**: Monitor total inventory value (cost-based) for each shop (restricted access)
- **Transaction and Audit History**: Review all stock movements, sales, and purchases with timestamps and user attribution

## High-Level Business Structure

- A **Business** can have multiple **Shops**
- Each **Shop** maintains independent product and inventory records
- Shops do not share inventory; stock is tracked per shop
- A **Business** belongs to a Business Owner
- **Users** are assigned roles (Business Owner, Shop Manager, Employee) at the business or shop level
- **Products** are associated with a specific shop and may have variations

## Initial Project Scope

The initial release will include the following capabilities:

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

**Sensitive data protection**: Product cost prices and cost valuations are restricted from Shop Manager and Employee roles; only Business Owners can access this information.

## Out of Scope (Initial Release)

The following are explicitly outside the initial release scope:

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

## Important Business Rules and Constraints

- **Shop isolation**: Each shop maintains its own inventory; stock is not shared across shops within the same business
- **Cost price protection**: Product cost prices are visible only to Business Owners; Shop Managers and Employees see only retail sale prices
- **Audit requirement**: Every stock movement (receipt, sale, adjustment) must be recorded with user attribution and timestamp
- **Opening inventory**: Must be recorded before a shop can process sales or purchases
- **Sales inventory decrement**: Recording a sale automatically reduces the shop's stock quantity for the sold product
- **Purchase receipt**: Receiving stock increases shop inventory and records the cost valuation (restricted visibility)
- **User hierarchy**: Business Owner has ultimate authority; can assign/remove Shop Manager role per shop
- **No external POS integration**: Sales are recorded within the system; no external POS hardware integration in initial release

## Future Direction

Long-term roadmap considerations (beyond initial release):

- Integration with external accounting/ERP systems for financial reconciliation
- Multi-currency support for businesses operating in different regions
- Inventory transfer between shops within the same business
- Customer-facing ecommerce storefront
- Advanced analytics: sales forecasting, trend analysis, cohort reporting
- Barcode/QR code scanning for faster product lookup and inventory management
- Mobile application for shop floor inventory management
- Role-based product catalog visibility (different products per shop/role)
- Supplier portal for purchase order management
- Customer relationship management (loyalty programs, customer history)
- Integration with popular POS hardware (barcode scanners, receipt printers)
- Advanced permission granularity per resource (products, customers, settings)

## Project Success Criteria

The project will be considered successful when:

- Business owners can successfully manage multiple shops through a single interface
- Shop-level inventory is accurately tracked and visible to authorized roles
- Sales recording and inventory decrement work correctly with no data inconsistencies
- Product cost prices remain protected from unauthorized (Shop Manager/Employee) access
- Opening inventory can be recorded and serves as the baseline for all subsequent stock movements
- Purchase receipt and sales recording produce auditable transaction history
- The system prevents inventory overselling (stock quantity never goes negative)
- Business owners can view aggregate performance across all their shops
- The application handles the expected workload for a typical small-to-medium retail business (e.g., 1-5 shops, 50-500 products per shop)
- UI is intuitive enough for business owners and shop managers with minimal training
- Audit trail captures all critical business transactions with sufficient detail for compliance