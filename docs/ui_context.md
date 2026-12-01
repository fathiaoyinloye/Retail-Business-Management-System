# RBMS UI Context

## 1. Design Principles

- **Clean, modern, professional**: The interface should reflect a business-management application, prioritising clarity and functionality over decorative flourishes.
- **Simple and easy to understand**: Every screen should be self-explanatory. Avoid jargon and complex workflows without guidance.
- **Prioritise usability over decoration**: Visual elements should serve a purpose — guiding the user, conveying status, or grouping related information.
- **Consistent layouts and interactions**: Modals, forms, tables, and buttons should behave predictably across the application. Consistent patterns reduce the learning curve for new users.
- **Responsive design**: The interface must be usable on desktop (shop administrator), tablet (shop floor), and mobile (quick checks). No feature should be exclusive to one screen size.

> **Do not invent new business requirements** to justify interface complexity. If a requirement is not documented, report it as unresolved rather than designing for it.

## 2. Colour System

Use a consistent colour palette with defined tokens. All colours should be referenced by their token name, not arbitrary hex values.

| Token | Usage |
|---|---|
| `color-primary` | Primary action buttons, active states, focus indicators. |
| `color-secondary` | Secondary actions, less prominent buttons, section dividers. |
| `color-background` | Page background. |
| `color-surface` | Card, panel, and modal backgrounds; separates content from background. |
| `color-main-text` | Primary text colour for headings and body. |
| `color-muted-text` | Secondary text, hints, placeholders, disabled states. |
| `color-border` | Input borders, table cell separators, component boundaries. |
| `color-success` | Successful operations, stock receipt, green indicators. |
| `color-warning` | Cautionary states, low stock warnings, validation warnings. |
| `color-error` | Errors, out-of-stock, failed operations, danger indicators. |
| `color-informational` | Informational banners, system status, neutral highlights. |

> **Apply colour tokens consistently** across all components. Do not mix hardcoded hex values with token names within the same screen.

## 3. Typography

| Token | Family | Sizing | Weight | Usage |
|---|---|---|---|---|
| `font-family` | System font stack, sans-serif | — | — | Applied to all text. |
| `text-heading-1` | — | 2rem | 600 | Page titles, section headers. |
| `text-heading-2` | — | 1.75rem | 600 | Feature headers, card titles. |
| `text-heading-3` | — | 1.5rem | 600 | Sub-sections, section titles. |
| `text-body` | — | 1rem | 400 | Body text, descriptions. |
| `text-label` | — | 0.875rem | 500 | Form labels, table column headers. |
| `text-caption` | — | 0.75rem | 400 | Placeholders, meta information, small notes. |
| `text-mono` | — | 1rem | 400 | Code snippets, numeric values alignment. |

- **Font weight**: 400 (normal), 500 (medium), 600 (semibold). Do not use weights above 600 in UI text.
- **Line height**: 1.5 for body text, 1.25 for headings.
- **Letter spacing**: None for body text; -0.02em for headings if needed.

## 4. Spacing and Layout

Use a consistent 4-point spacing scale: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`.

| Token | Value | Usage |
|---|---|---|
| `space-1` | 4px | Minimal gaps, icon spacing. |
| `space-2` | 8px | Component internal padding, small gaps. |
| `space-3` | 12px | Section spacing, form grouping. |
| `space-4` | 16px | Card margins, button spacing, form spacing. |
| `space-5` | 24px | Page section spacing, dashboard card gaps. |
| `space-6` | 32px | Page margins, major section divides. |

### Layout Conventions

- **Page margins**: `space-6` (32px) on desktop, `space-4` (16px) on tablet, `space-2` (8px) on mobile.
- **Card spacing**: `space-4` (16px) between cards and within card content.
- **Form spacing**: `space-3` (12px) between form groups, `space-4` (16px) between label and input.
- **Responsive behaviour**: 
  - **Desktop**: Full-width cards, 2-column layouts where appropriate.
  - **Tablet**: Single-column cards, reduced spacing (`space-3`).
  - **Mobile**: Compact layout, `space-2` (8px) gaps, collapsible sidebars.

## 5. UI Components

### Buttons

| Variant | Background | Text | Border | Usage |
|---|---|---|---|---|
| `primary` | `color-primary` | `color-background` | None | Main actions (e.g., Save, Create, Process). |
| `secondary` | `color-background` | `color-main-text` | `color-border` | Secondary actions (e.g., Cancel, Reset). |
| `success` | `color-success` | `color-background` | None | Positive actions (e.g., Receive Stock, Approve). |
| `warning` | `color-warning` | `color-background` | None | Cautionary actions (e.g., Discard, Override). |
| `error` | `color-error` | `color-background` | None | Destructive actions (e.g., Delete, Remove). |
| `outline` | `color-background` | `color-main-text` | `color-primary` | Subtle actions, secondary pages. |

- **Size**: `small` (height 32px), `medium` (height 40px, default).
- **Disabled state**: `opacity: 0.5`, `cursor: not-allowed`, `color: color-muted-text`.
- **Focus state**: `box-shadow: 0 0 0 2px color-primary` (or appropriate token).

### Inputs

- **Height**: 40px (default), 32px (small).
- **Border**: 1px solid `color-border`; focused state: `box-shadow: 0 0 0 2px color-primary`; invalid state: `box-shadow: 0 0 0 2px color-error` with `border-color: color-error`.
- **Padding**: `space-2` (8px) vertical, `space-3` (12px) horizontal.
- **Placeholder colour**: `color-muted-text`.
- **Label placement**: Top-aligned (default) or inline (compact form layout). Inline: label floats above input on focus or validation error.
- **Size**: Same sizes as buttons (small/medium).

### Selects and Dropdowns

- **Height**: 40px (default).
- **Border**: 1px solid `color-border`; focused state with focus ring.
- **Dropdown arrow**: Small downward arrow on the right.
- **No-search**: Do not include search/filter capability in dropdowns; use a dedicated search component instead.
- **Disabled state**: `pointer-events: none`; `opacity: 0.5`; background `color-surface`.

### Checkboxes and Radio Buttons

- **Size**: 20px × 20px hit area for the square/circle; label text adjacent.
- **Checked state**: Filled with `color-primary`; border `color-border`.
- **Disabled state**: `opacity: 0.5`; `pointer-events: none`.
- **Group spacing**: `space-3` (12px) between radio buttons or checkboxes in a group.

### Tables

- **Header**: `color-main-text` text on `color-surface` background; bottom border `color-border`.
- **Row**: `color-background` alternating with `color-surface` (zebra striping optional but consistent).
- **Cell**: `color-main-text` text, `space-2` (8px) vertical padding, `space-3` (12px) horizontal padding.
- **Hover state**: `background-color: rgba(var(--color-surface-rgb), 0.1)` or `color-primary` lighten.
- **Action columns**: Buttons or icons with `space-2` padding; hover state with `color-primary` lighten.
- **Responsive**: Horizontal scrolling on mobile; column priority (name, key info visible; tertiary details hidden behind scroll or detail row).

### Cards

- **Background**: `color-surface`.
- **Border**: 1px solid `color-border` (optional, for panels without a header separator).
- **Header**: `color-main-text` title, `space-2` (8px) padding right for actions.
- **Content**: `color-main-text` body text, `color-muted-text` meta information.
- **Footer (optional)**: Actions or status, `color-muted-text` smaller text.
- **Corner radius**: 4px (optional, subtle).

### Modals and Dialogs

- **Background**: `rgba(0, 0, 0, 0.5)` backdrop; modal `color-surface` with `max-width: 90vw` and `max-height: 90vh`.
- **Header**: `color-main-text` title, `space-2` close button (cross icon).
- **Content**: Full-width form or information; `space-4` (16px) padding.
- **Footer**: Actions (primary/secondary buttons); `space-3` (12px) button grouping.
- **Focus trap**: Focus should remain within the modal; `Esc` key closes.

### Badges and Status Indicators

- **Badge**: Small (`height: 20px`, `padding: 2px 6px`), rounded corner (2px).
- **Status pill**: Slightly larger (`height: 24px`, `padding: 4px 8px`).
- **Color mapping**: Same as `color-success`, `color-warning`, `color-error`, `color-informational`.
- **Text**: `color-main-text` or `color-background` depending on contrast.

### Navigation and Sidebars

- **Sidebar**: Fixed on desktop, collapsible (icon-only) on tablet/mobile.
- **Current item**: `color-primary` background or `color-primary` text on `color-surface`.
- **Hover state**: `color-primary` lighten on `color-surface`.
- **Top navigation**: On tablet/mobile, collapsed into a hamburger menu; `color-primary` active item.

### Pagination

- **Items per page**: 10, 20, 50 (selectable).
- **Current page**: `color-primary` background on the page number button.
- **Disabled state**: `opacity: 0.5`, `pointer-events: none`.
- **Total count**: Displayed as “Showing X–Y of Z items”.

### Notifications and Alerts

- **Toast/top-bar notification**: `color-success`, `color-warning`, or `color-error` background with `color-main-text` text; auto-dismiss after 4 seconds; manual dismiss option.
- **Inline alert**: `color-success`, `color-warning`, or `color-error` background with `color-main-text` text; `space-3` (12px) padding; `margin-top: space-3`.
- **Confirmation dialog**: Before destructive actions; `color-warning` background with icon; primary “Delete” and secondary “Cancel” buttons.

## 6. Forms and Validation

### Label Placement

- **Top-aligned**: Standard form layout; label above input with `space-4` (16px) bottom margin; input `space-3` (12px) horizontal padding.
- **Inline/Compact**: Label left of input; on focus or validation error, label floats above input with `space-4` bottom margin.

### Required-Field Indicators

- **Asterisk (`*`)**: `color-error` or `color-primary` text after the label.
- **Do not** rely on colour alone; include descriptive text (e.g., "Required") in the label for accessibility.

### Inline Validation Messages

- **Placement**: Below the input field, `space-2` (8px) gap.
- **Colour**: `color-error` for failures; `color-success` for success (e.g., valid email).
- **Animation**: Subtle fade-in; do not animate out (keep visible for user reference).

### Error States

- **Border**: `1px solid color-error`.
- **Message**: Below input, `color-error` text, `space-2` (8px) gap.
- **Optional inline message**: If the field has both a validation error and a helper text, display both; error message takes precedence in colour.

### Loading and Disabled States

- **Loading state**: Spinner (20px diameter) centered within input; input `pointer-events: none`; `background-color: rgba(var(--color-surface-rgb), 0.1)`.
- **Disabled state**: `opacity: 0.5`; `cursor: not-allowed`; `background-color: color-surface`; border `color-border`.

### Form Submission Feedback

- **Submit button**: Loading spinner centered; text changes to “Saving…” or “Processing…”.
- **Success state**: Toast notification; form fields cleared or data retained based on config; button text reverts.
- **Error state**: Toast notification with `color-error`; form fields retain validation errors; scroll to first error.

## 7. Data Presentation

### Product and Variation Listings

- **Columns**: Name, SKU/Code, Variations (e.g., Size × Color), Stock Qty, Cost Price **(restricted)**, Action buttons.
- **Restricted display**: Cost price and other restricted business information must only be displayed to users with `BUSINESS_OWNER` role. For other roles, show “—” or “N/A” and apply `color-muted-text`.
- **Sorting**: Clickable column headers; `color-primary` active state.
- **Filtering**: Search by name/SKU; colour-coded status badges.

### Inventory Quantities

- **In-stock**: `color-success` text.
- **Low stock**: `color-warning` text (configured threshold in project settings).
- **Out of stock**: `color-error` text.
- **Format**: Integer with thousands separator (e.g., 1,250) or scientific notation for very large quantities.

### Purchase and Sales Records

- **Columns**: Date, Type (Purchase/Sale), Product, Variations, Quantity, Unit Price, Total, Status.
- **Monetary values**: `color-main-text`; total row with `color-primary` highlight.
- **Status badges**: `color-success` (received/completed), `color-warning` (pending), `color-error` (failed/cancelled).

### Monetary Values

- **Format**: `NUMERIC` with 2 decimal places; `color-main-text`.
- **Thousands separator**: Space or period based on locale convention (for RBMS, use space: “1 250.00”).
- **Restricted display**: As above — only `BUSINESS_OWNER` sees cost price; others see “—” or filtered fields.

### Stock Status

- **Visual indicator**: Small badge with `color-success`/`color-warning`/`color-error` and text (In Stock, Low Stock, Out of Stock).
- **Numeric supplement**: Below the badge, `color-muted-text` quantity.

### Empty States

- **Illustration**: Simple, line-art illustration (200×200px) illustrating the empty state concept.
- **Title**: Clear H3 heading stating “No items found” or “No stock recorded”.
- **Description**: Brief explanatory text (1–2 sentences).
- **Action primary**: “Add [first item]” call-to-action button (primary variant).
- **Spacing**: `space-6` (32px) title above illustration, `space-4` (16px) illustration above description, `space-4` description above action button.

### Large Tables and Responsive Data Presentation

- **Horizontal scrolling**: On screens < 768px; fixed header; scrollable tbody.
- **Column priority**: On mobile, show only critical columns (name, key quantity/value); tertiary columns accessible via “Columns” toggle menu.
- **Column toggle**: Modal checkbox list of all columns; user selection persisted in `localStorage`.
- **Fixed header**: `position: sticky; top: 0; background: color-background`.

## 8. Dashboard and Navigation

### Business-Level Dashboard

- **Summary cards**: 4–6 key metrics (total products, total inventory value, this-month sales, low-stock alerts, open approvals, cash flow).
- **Card layout**: 2-column on desktop, 1-column on tablet/mobile; `space-4` (16px) between cards.
- **Activity summary**: Recent transactions (last 7/30 days) with `color-success`/`color-warning`/`color-error` status badges; `space-3` (12px) row height; scrollable if > 10 entries.
- **Refresh control**: Manual “Refresh” button and auto-refresh toggle (interval: 5/15/30 min).

### Shop Selection and Context

- **Top sidebar**: Business name and logo; shop selector dropdown (populated from active shops); user profile menu (Logout, My Profile).
- **Breadcrumb**: “Home > Business Name > Shop Name”.
- **Context banner**: Top bar showing “Currently viewing: Shop Name — Business Name” with `color-muted-text`.

### Sidebar/Navigation

- **Desktop**: Fixed left sidebar; collapsed on mobile.
- **Items**: Business Management, Shops, Products, Inventory, Purchases, Sales, Reports, Settings.
- **Active item**: `color-primary` background or text; `space-3` (12px) indentation for sub-items.
- **Search**: Top of sidebar; filters items by name.

### Summary Cards

- **Metric card**: Title, value (large `text-heading-2`), subtitle/description (`text-caption`), icon (optional).
- **KPI card**: Same as metric card but with sparkline mini-graph (last 7/30 days) and trend arrow (`color-success`/color-warning/`color-error`).

### Tables and Activity Summaries

- **Activity table**: Similar to purchase/sales records (Section 7); sticky header; alternating row colours.
- **Summary stats**: Above or below table — total count, average, min/max with `color-success`/`color-warning`/`color-error` arrows.

## 9. Responsive Behaviour
-
- **Desktop**: Full‑width cards, 2‑column layouts where appropriate.

- **Tablet**: Single‑column cards, reduced spacing (`space-3`).

- **Mobile**: Compact layout, `space-2` (8px) gaps, collapsible sidebars.

The interface must remain usable for shop attendants using smaller screens.
## 10. Accessibility and Interaction

### Readable Contrast

- **Minimum contrast ratio**: 4.5:1 for normal text, 3:1 for large text (WCAG AA).
- **Tool**: Use Stark or Axe contrast checker during development.

### Keyboard Navigation

- **Tab order**: Logical flow through form fields, buttons, links, and interactive table cells.
- **Tab index**: Do not `tabindex="1"` unless necessary; use default document flow.
- **Skip link**: “Skip to main content” at top of page, `color-muted-text`, focusable.

### Visible Focus States

- **Focus ring**: `box-shadow: 0 0 0 2px color-primary` (or `color-secondary` on dark backgrounds) — 3px width, 8px offset.
- **Do not** remove default focus styles with `outline: none` without providing an alternative.

### Clear Interactive Feedback

- **Hover state**: `background-color: rgba(var(--color-primary-rgb), 0.1)` or `color-primary` lighten.
- **Active state**: `background-color: rgba(var(--color-primary-rgb), 0.2)` or button `padding` reduction of 2px.
- **Disabled state**: `cursor: not-available`; `opacity: 0.5`.

### Confirmation for Destructive or Sensitive Actions

- **Model dialog**: `color-warning` background with icon; primary “Delete” and secondary “Cancel” buttons.
- **Inline confirmation**: “Are you sure you want to delete this item?” text above the primary action.
- **Action logging**: All destructive actions logged with user, timestamp, and reason; visible in audit logs.

### Accessible Labels

- **Associate `<label>` elements** with form inputs via `for`/`id` pairing.
- **Use `aria-label`** or `aria-labelledby` when visible text is not present (e.g., icon-only buttons).
- **`aria-describedby`** to link input with validation/error messages.

## 11. Frontend Implementation Guidance

### Reuse Shared Components

- **Shared components** live in `src/components/` and are feature-agnostic.
- **Import from** `@/components` (path alias configured in Vite/TSConfig).
- **Do not duplicate** styling or layout logic; extract shared patterns into reusable components.

### Apply Design Tokens

- **Import design tokens** from `~/styles/tokens.css` (or equivalent — configure per project).
- **Never hardcode** hex values, spacing units, or font sizes directly — use the defined tokens.
- **CSS variables** example:
  ```css
  :root {
    --color-primary: #2563eb;
    --space-4: 16px;
    --font-family: system-ui, sans-serif;
  }
  ```

### Maintain Consistent Layouts

- **Follow the layout conventions** in Section 4 (spacing and layout).
- **Use the same component patterns** across all pages — e.g., same card header format, same form label placement.
- **Page template**: Sidebar / Topbar > Main content > Footer (if applicable).

### Avoid Duplicated Styling

- **If the same style appears in 3+ places**, extract it into a shared component or global CSS rule.
- **Use `@apply` (Tailwind) or CSS custom properties** to avoid repetition; do not duplicate inline styles.

### Keep Components Focused

- **One component, one responsibility** — a button should only handle clicking; a table should only display data.
- **Extract sub-components** for repeated patterns (e.g., TableRow, TableCell, TableActionButton).
- **Prop types/interfaces** should be strict but not over-engineered; match the `code_standard.md` TypeScript guidelines.

> **Do not introduce an unapproved UI library or styling framework** as an approved decision. The approved stack is React + TypeScript + Vite with custom design tokens. If a library is needed, propose it as a deferred decision in `docs/architecture.md` Section 20.
