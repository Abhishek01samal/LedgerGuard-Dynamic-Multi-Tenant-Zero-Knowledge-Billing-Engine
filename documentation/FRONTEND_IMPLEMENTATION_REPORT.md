# LedgerGuard – Frontend Implementation Report

**Author:** Shraddha Mahendra Wagh  
**Role:** Associate L1 Intern (Web Development)  
**Company:** Infotact Solutions  
**Project:** LedgerGuard – Dynamic Multi-Tenant Zero-Knowledge Billing Engine  
**Branch:** `shraddha`  

---

## 1. Architecture Overview

The LedgerGuard frontend is built as an enterprise-grade financial management platform featuring dynamic multi-tenancy, clean financial UI design, and cryptographic Zero-Knowledge (ZK) integrity verification.

The application follows modular component-driven development:
- **Presentation Layer:** Reusable, accessible UI primitives styled with Tailwind CSS avoiding generic AI designs.
- **Layout Layer:** Modular application shell (`DashboardLayout.tsx`) managing top navigation, collapsible sidebar, responsive mobile drawer, and breadcrumbs navigation.
- **Authentication & Security Layer:** Tenant-aware authentication workflows (`LoginPage.tsx`, `RegisterPage.tsx`, `ForgotPasswordModal.tsx`) with session persistence and dynamic tenant database context switching.
- **Public & Marketing Layer:** High-converting, educational Landing Page (`LandingPage.tsx`) showcasing the mathematical principles of Zero-Knowledge billing and multi-tenant database partitioning.
- **Service Layer:** Modular TypeScript service adapters with simulated cryptographic hashing and asynchronous delays, structured for 1-to-1 replacement with live backend REST endpoints.
- **State Architecture:** Tenant-isolated local and reactive state, ensuring no cross-tenant data leakage in the UI layer.

---

## 2. Daily Implementations

### Day 1 (2026-11-12)
- Initialized Vite + React 19 + TypeScript frontend.
- Created `shraddha` branch tracking `origin/shraddha`.
- Established custom Tailwind CSS financial design tokens (deep slate `#0f172a`, background `#f8fafc`, emerald indicators, subtle borders `#e2e8f0`).
- Built baseline UI primitives: `Button`, `Card`, `Badge`.
- Built application layout shell: `Navbar`, `Sidebar`.
- Authored initial documentation: `SHRADDHA_FRONTEND_PLAN.md`, `SHRADDHA_COMMIT_TRACKER.md`, `FRONTEND_BACKEND_INTEGRATION.md`.

### Day 2 (2026-11-13)
- **Financial Form Primitives:**
  - `Input.tsx`: Label, helper text, error indicator, left/right icon slots, clean focus rings.
  - `Select.tsx`: Typed options, custom chevron, accessible error states.
- **Accessible Modal Dialog:**
  - `Modal.tsx`: Background blur/backdrop dismiss, Escape keyboard listener, body scroll-lock, customizable actions footer.
- **Empty State Component:**
  - `EmptyState.tsx`: Dashed container, contextual iconography, and action triggers for blank tables and zero-result search queries.
- **Service & Mock Data Layer:**
  - `mockData.ts`: Realistic financial records for 3 isolated organizations, itemized invoices, customers, and ZK-verified transactions.
  - `invoice.service.ts`: Asynchronous methods for filtering, searching, and creating invoices with simulated ZK-proof generation.
  - `tenant.service.ts`: Context management for multi-tenant switching.
- **Interactive Console Workflows in `App.tsx`:**
  - Real-time client-side search by invoice ID or customer name.
  - Dynamic status filtering (`All`, `Paid`, `Pending`, `Overdue`).
  - Interactive modal dialog to create new invoices with client-side form validation and instant ZK proof registration.
  - Interactive multi-tenant organization selector in the top navigation bar.

### Day 3 (2026-11-14)
- **Reusable Pagination Component:**
  - `Pagination.tsx`: Multi-page navigation controls with previous/next triggers, smart page ellipsis (`1 ... 4 5 6 ... 10`), entries summary range (`Showing 1 to 5 of 12 results`), and configurable page size selector (`5`, `10`, `25`, `50`).
- **Financial Tooltip Component:**
  - `Tooltip.tsx`: Accessible hover and focus tooltip with slate-900 background, micro-typography, pointer arrow, and position configurations (`top`, `bottom`, `left`, `right`).
- **Global Toast Notification System:**
  - `ToastContext.tsx`: React Context and Provider supporting `showToast(message, type, duration)` for non-blocking feedback (`success`, `error`, `warning`, `info`). Features smooth entrance/exit animations and auto-dismissal.
- **Customer Management Service & Module:**
  - `customer.service.ts`: Tenant-scoped client querying, search filtering, and record creation.
  - Dedicated Customer Management view within the engineering console with customer table, total billed calculations, and an "Add Customer" modal dialog with validation.
- **Table Column Sorting:**
  - Implemented sortable table headers on Invoice Ledger (`Invoice Number`, `Customer`, `Amount`, `Due Date`) with directional visual indicators (`ArrowUp`, `ArrowDown`, `ArrowUpDown`).
- **Interactive Enhancements in `App.tsx`:**
  - Integrated `Pagination` on both the Invoice Ledger and the Customer Directory.
  - Wrapped ZK proof hashes in `Tooltip` explaining zero-knowledge blind commitments to external reviewers.
  - Replaced inline message banners with floating global toasts.

### Day 4 (2026-11-15)
- **Modular Layout Container:**
  - `DashboardLayout.tsx`: Centralized application shell wrapping top navigation, responsive sidebar, breadcrumbs, and page headers.
- **Breadcrumbs Navigation Component:**
  - `Breadcrumbs.tsx`: Multi-tier path trail (`Overview > Financial Operations > Invoices & Billing`) with Home icon and accessible ARIA attributes.
- **Responsive Mobile Drawer & Collapsible Sidebar:**
  - Added slide-over mobile drawer for viewports under 1024px with backdrop dimming and hamburger toggle in `Navbar.tsx`.
  - Added collapsible desktop sidebar toggle (`w-64` expanded to `w-16` icon-only mode) with hover tooltips and categorized module groups (Financial Operations vs Platform & Privacy).
- **Expanded Subscription & Transaction Modules:**
  - `subscription.service.ts`: Subscription plans model (`Starter`, `Professional`, `Enterprise`) with feature lists and ZK proof quotas.
  - `transaction.service.ts`: Immutable ZK ledger transactions with payment methods (ACH, Card, Wire) and timestamps.
  - Dynamic routed content in `App.tsx` for Subscriptions, Transactions, Multi-Tenant partition status, Security verification console, and Settings.

### Day 5 (2026-11-17)
- **Product Landing Page:**
  - `LandingPage.tsx`: Developed clean, human-designed SaaS product landing page with sticky public navbar, interactive hero section, and responsive footer.
- **Architecture Comparison Matrix:**
  - Side-by-side comparison of conventional billing SaaS (shared tables, exposed financial rates, manual reconciliation) versus LedgerGuard ZK-Engine (partitioned schemas, blinded commitments, instant cryptographic verification).
- **Interactive Pricing Calculator:**
  - Dynamic monthly vs annual billing toggle offering automatic 20% annual discount calculations across Starter, Professional, and Enterprise tiers.
- **Interactive Technical Security FAQ:**
  - Accordion interface addressing zero-knowledge proofs, dynamic multi-tenant partitioning, ERP integration, and service layer architecture.
- **Seamless Public/Console Toggle:**
  - Added "Public Site" toggle in console `Navbar.tsx` and "Launch Console" CTAs across the Landing Page, allowing reviewers to evaluate both customer-facing marketing and authenticated admin consoles.

### Day 6 (2026-11-18)
- **Authentication Service Architecture:**
  - `auth.service.ts`: Implemented tenant-aware authentication layer conforming to `POST /api/v1/auth/login` specifications, session token storage, tenant organization onboarding, and blind password recovery request handling.
- **Tenant-Aware Login Interface:**
  - `LoginPage.tsx`: Clean financial login view featuring work email validation, password visibility toggles, tenant organization selector (binding session to dynamic MongoDB partition), and single-click demo admin fast-fill credentials for evaluator testing.
- **Organization Onboarding Registration Interface:**
  - `RegisterPage.tsx`: Multi-step organization onboarding form with administrator contact details, organization legal name, subscription tier selection, live database partition name preview (`ledgerguard_tenant_<slug>`), and terms verification.
- **Zero-Knowledge Password Recovery Modal:**
  - `ForgotPasswordModal.tsx`: Accessible dialog requesting verified organization email and dispatching a cryptographic recovery token confirmation state.
- **Session Lifecycle & Route Protection Integration:**
  - Integrated full multi-view state machine in `App.tsx` supporting seamless transitions between `landing`, `login`, `register`, and `console`.
  - Added active session termination via Logout button in `Navbar.tsx` which cleans session state and returns to the authenticated login view with toast feedback.

### Day 7 (2026-11-19)
- **Executive Dashboard Architecture & Modular Grid:**
  - `DashboardOverview.tsx`: Engineered responsive financial SaaS executive overview separating the high-level operational cockpit from individual module pages.
  - Implemented an executive welcome banner displaying active tenant organization, isolated MongoDB database instance (`ledgerguard_tenant_<slug>`), and fast data synchronization controls.
- **Dynamic Financial KPI Metric Cards:**
  - `MetricCard.tsx`: Reusable financial KPI card supporting positive/negative delta trend indicators, icon background theming, secondary status badges, and loading skeleton states.
  - Visualized Gross Invoiced Volume (+14.8% growth), Settled Revenue (87.2% collection rate), Total Invoices status split, and Zero-Knowledge Proof Integrity (100% blinded data coverage).
- **Interactive SVG Revenue & Settlement Chart Widget:**
  - `RevenueChartWidget.tsx`: Clean, human-designed financial bar chart (pure SVG/CSS with zero bloated chart dependencies) comparing invoiced vs settled amounts with period efficiency calculations.
  - Interactive timeframe switcher (`Last 6 Months` vs `Year to Date (2026)`) and floating hover tooltips providing granular month-by-month financial breakdowns and generated ZK proof totals.
- **Real-Time Cryptographic Activity Feed:**
  - `ActivityFeedWidget.tsx`: Live audit trail visualizing on-chain ZK-SNARK verifications, payment settlements, encrypted invoices, and tenant partition sync events with filter tabs (`All`, `Proofs`, `Settled`) and one-click proof hash copy.
- **Tenant Partition Health & Compute Quota Monitor:**
  - `TenantHealthWidget.tsx`: Real-time operational widget displaying dedicated MongoDB schema isolation, average SNARK proof verification latency (124ms), connection pool sockets, and monthly ZK compute quota progress bar.
- **Console Quick Actions Grid:**
  - `QuickActionsWidget.tsx`: Fast keyboard-friendly shortcut cards for primary tasks: New Invoice, Add Customer, ZK Proof Audit, Export Ledger (CSV/JSON), and Tenant Partition Switching.
- **Aggregated Dashboard Service Layer:**
  - `dashboard.service.ts`: Centralized service calculating multi-tenant revenue metrics, historical distribution, ledger activity stream, and database partition health.

### Day 8 (2026-11-20)
- **Interactive Time Window & Period Filter Engine:**
  - `DateRangeSelector.tsx`: Created customizable time window picker with presets (`Last 7 Days`, `Last 30 Days`, `Q4 2026`, `Year to Date (2026)`, and `Custom Range`) paired with period comparison toggles (`vs Previous Period` and `vs Previous Year (YoY)`).
- **Cashflow & Status Breakdown Distribution:**
  - `RevenueBreakdownWidget.tsx`: Multi-segment cashflow progress bar breaking down total invoicing into Settled & Verified (87.2%), Awaiting Settlement (9.9%), Past Due Date (2.8%), and Unposted Drafts (0%).
  - Integrated interactive calculation switcher allowing instantaneous toggling between **Gross Billed Volume** and **Net Realized Revenue** (accounting for standard 8.5% blended corporate tax and platform settlement fees).
  - Built an integrated **Receivables Aging Analysis matrix** breaking down current vs delinquent accounts across standard enterprise credit windows (`0-30 Days`, `31-60 Days`, `61-90 Days`, and `>90 Days Default Risk`).
- **Settlement Rails & Channel Volume Distribution:**
  - `PaymentMethodsDistribution.tsx`: Dedicated payment channels widget breaking down settlement volumes across Corporate ACH ($82.8k, 58%), Fedwire/SWIFT ($34.3k, 24%), and Commercial Cards ($25.7k, 18%) with zero-knowledge verified rails indicator.
- **Zero-Knowledge Circuit & Prover Performance Metrics:**
  - `ZkProofStatsWidget.tsx`: Advanced cryptographic statistics widget visualizing total SNARK proofs generated (348), average proving circuit latency (142ms via Groth16), verification success rate (99.98%), blinded Poseidon commitments, active prover cluster nodes (6 nodes), and SOC2 audit readiness.
- **Executive Financial Audit Statement Modal:**
  - `FinancialSummaryModal.tsx`: Comprehensive printable modal displaying audited accounting ledger, reconciliation metadata, Merkle state root commitment hashes, and one-click CSV statement download.
- **Service Layer Expansion:**
  - Expanded `dashboard.service.ts` with `getFinancialSummaryDetail()`, `getPaymentChannels()`, and `getZkComputationStats()`.

### Day 9 (2026-11-21)
- **Dedicated Invoice Management Page & Cockpit:**
  - `InvoicesPage.tsx`: Extracted and engineered standalone, enterprise-grade invoice management explorer with dedicated KPI metrics summary strip (Total Invoiced, Settled Collections, Pending Receivables, and Overdue at Risk).
  - Built advanced multi-attribute filtering supporting real-time text search (invoice number, customer name, customer email), status filter pills (`All`, `Paid`, `Pending`, `Overdue`, `Draft`), and multi-currency dropdown filtering (`All`, `USD`, `EUR`, `GBP`).
  - Added multi-column table sorting (`invoiceNumber`, `customerName`, `total`, `status`, `dueDate`) and paginated table navigation with configurable page size (8 per page).
- **Itemized Invoice Statement & Cryptographic Detail Modal:**
  - `InvoiceDetailModal.tsx`: Comprehensive slide-over preview modal rendering full invoice breakdown including customer identity, originating tenant partition, line items table (description, quantity, unit price, line amount), financial subtotal, tax calculation, and total.
  - Zero-Knowledge cryptographic verification section with copyable proof hash, Groth16 / BN254 verification verification status, print statement trigger, and direct "Mark as Paid" action.
- **Floating Batch Operations Bar:**
  - `InvoiceBatchActionBar.tsx`: Floating action toolbar triggered upon row checkbox selection allowing bulk "Mark as Paid", batch CSV invoice export, and batch archival/deletion.
- **Invoice Service Enhancements:**
  - Expanded `invoice.service.ts` with `updateInvoiceStatus()`, `batchUpdateStatus()`, `getInvoiceById()`, `deleteInvoice()`, and `batchDelete()`.

### Day 10 (2026-11-22)
- **Multi-Line-Item Invoice Creation Engine & Dialog:**
  - `CreateInvoiceModal.tsx`: Built enterprise multi-line invoice builder supporting dynamic item row additions and removals, with live client-side validation ensuring at least one valid line item.
  - Real-time arithmetic engine computing line total (`quantity × unit price`), invoice subtotal, customizable sales tax rates (`0% Exempt`, `5%`, `8.5% Standard`, `10%`, `18% VAT/GST`), and percentage discounts.
- **Automated Directory Auto-Fill & Terms Calculation:**
  - Integrated tenant customer directory auto-fill: Selecting an active customer automatically populates the company name, billing email, and tenant customer ID with manual fallback for new clients.
  - Automated payment terms calculator: Selecting presets (`Net 15`, `Net 30`, `Net 60`, `Due on Receipt`, `Custom`) automatically computes and validates the due date relative to the invoice issue date.
- **Cryptographic ZK Proof Commitment Preview:**
  - Integrated zero-knowledge privacy commitment preview under the Groth16 / BN254 schema demonstrating to reviewers that underlying service line item rates are mathematically blinded prior to state commitment.
- **Service & DTO Modernization:**
  - Updated `CreateInvoiceDTO` in `invoice.service.ts` to support nested `items` array, tax, discount, notes, and currency with backward compatibility for single-item payloads.

### Day 11 (2026-11-23)
- **Dedicated Enterprise Customer Management Page:**
  - `CustomersPage.tsx`: Built standalone customer directory and accounts management view with tenant isolation indicators, real-time client search (company, contact, email, phone), active/inactive status filter tabs, and multi-column sorting (company, contact name, total invoiced, status).
  - Top KPI Metrics Strip: Displays Total Clients, Active Accounts, Inactive Accounts, and Cumulative Lifetime Volume with clean financial styling.
  - CSV Export: Built client-side CSV directory export utility generating RFC-4180 compliant CSV files with organization-specific filename and complete client records.
- **Customer Profile Slide-Over Drawer:**
  - `CustomerDetailDrawer.tsx`: Created slide-over client profile dialog displaying enterprise client identity, partitioned tenant ID, registration date, cumulative billed amount, payment status breakdown (paid, pending, ZK sealed proofs), primary contact card, and itemized invoice history table with live status badges.
  - Provides quick action buttons to issue a new invoice to this specific client and toggle account status between active and inactive with optimistic UI toast feedback.
- **Dedicated Add Customer Dialog Modal:**
  - `AddCustomerModal.tsx`: Extracted and modernized customer creation modal with complete client-side validation (company, contact person name, email regex, optional phone and jurisdiction address), isolated under the active tenant's MongoDB partition.
- **Customer Service & Data Model Enhancements:**
  - Expanded `customer.service.ts` with `getCustomerById()`, `getCustomerInvoices()`, `updateCustomerStatus()`, and `deleteCustomer()`.
  - Enriched `Customer` type in `types/index.ts` with `address` and `notes`.

### Day 12 (2026-11-24)
- **Immutable Zero-Knowledge Ledger & Settlement Explorer:**
  - `TransactionsPage.tsx`: Built standalone immutable ledger console displaying cryptographically verified settlement transactions with dynamic database partition indicators (`ledgerguard_tenant_<id>`).
  - **KPI Metrics Strip:** Displays Gross Settled Volume with % success rate clearance, Total Transactions sequenced on-chain, In Clearing Transit volume, and ZK-SNARK Sealed Proofs count (Groth16/BN254).
  - **Multi-Rail Filter & Status System:** Integrated settlement rail filtering (`Wire / Fedwire`, `ACH Network`, `Corporate Card`, `SEPA Instant`, `USDC Settlement`) with custom rail icons, status pills (`All`, `Succeeded`, `Pending`, `Failed`), and search by TX ID, Invoice Ref, Customer Name, or Proof Hash.
  - **Real-Time Verification Action:** Re-runs simulated cryptographic on-curve pairing verification with live spinner, benchmark latency feedback (120-160ms), and toast alerts.
  - **CSV Ledger Export:** Client-side CSV export generating detailed immutable ledger dumps with complete proof hashes, circuit names, block sequence numbers, and fees.
- **Cryptographic Settlement Receipt Dialog:**
  - `TransactionDetailModal.tsx`: Itemized transaction receipt modal with printable layout, net settlement calculations, ledger block heights, tenant storage partition IDs, and Groth16 / BN254 Zero-Knowledge proof commitment inspector.
  - Provides one-click copy for the full 256-bit cryptographic proof commitment hash and interactive on-curve proof verification.
- **Transaction Service & Model Modernization:**
  - Enriched `Transaction` type in `types/index.ts` with `settlementRail`, `proofHash`, `circuitName`, `blockNumber`, `fee`, and `notes`.
  - Upgraded `transaction.service.ts` with typed `TransactionFilterOptions`, `verifyTransactionProof()` with simulated cryptographic latency, `recordTransaction()`, and RFC-4180 `exportTransactionsCSV()`.

### Day 13 (2026-11-25)
- **Dedicated Subscription Management & Proof Quotas Page:**
  - `SubscriptionsPage.tsx`: Built standalone subscription dashboard featuring interactive monthly vs annual billing cycle switcher with automatic 20% annual discount calculations, current plan status badge, and next renewal timestamps.
  - **Proof Quota Metering Progress Bar:** Real-time visual progress gauge displaying monthly Zero-Knowledge proof quota utilization (`proofsUsed / proofsQuota`) with responsive color-coded health states (emerald, amber, rose).
  - **Comprehensive Tier Capability Matrix:** Detailed technical side-by-side comparison across Starter, Professional, and Enterprise tiers covering ZK proof quotas, isolated MongoDB database partitions, cryptographic pairing circuits (Groth16, PLONK, Halo2), audit retention horizons, and SLA commitments.
- **Plan Upgrade & Proration Dialog:**
  - `PlanUpgradeModal.tsx`: Interactive plan transition dialog comparing current tier vs target tier capabilities, real-time immediate settlement amounts based on selected billing frequency, payment instrument preview, and automated tenant plan update callbacks.
- **Subscription Service & Tenant Partition Modernization:**
  - `subscription.service.ts`: Expanded `SubscriptionPlan` model with annual pricing tiers, SLA specifications, circuit support, and dedicated partition quotas. Implemented `getTenantSubscription()`, `upgradeOrDowngradePlan()`, and `toggleAutoRenew()`.
  - `tenant.service.ts`: Implemented `updateTenant()` to persist updated plan states across the application console.

### Day 14 (2026-11-26)
- **Universal Command Palette (`CommandPalette.tsx`):**
  - Designed and implemented a keyboard-first command palette triggered globally via `Ctrl+K` / `Cmd+K` and from the top navigation search trigger.
  - Supports category filtering (All, Invoices, Customers, Transactions, Quick Actions), keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`), recent searches, and instant routing to specific tabs and modals.
- **Cross-Module Search Indexer (`search.service.ts`):**
  - Architected asynchronous federated search service performing parallel entity lookups across invoices, customers, and immutable transactions with tenant isolation.
  - Provides instant structured search results complete with metadata badges, status chips, formatted amounts, and actionable payload routing.
- **Reusable Universal Date Range Filter (`DateRangeFilter.tsx`):**
  - Created standardized date range preset selector dropdown supporting All Time, Today, Last 7 Days, Last 30 Days, Q4, and Year to Date.
  - Integrated into top navigation bar and cross-tab views for consistent temporal scoping.
- **Navigation Shell & Global Shortcut Integration:**
  - Enhanced `Navbar.tsx` and `DashboardLayout.tsx` with dedicated command search bar with macOS/Windows badge indicator (`⌘K`), mobile search action button, and search result selection handler in `App.tsx`.

### Day 15 (2026-12-02)
- **Dedicated Multi-Tenant Control Plane (`TenantsPage.tsx`):**
  - Built standalone organization management page featuring KPI metrics (provisioned tenants, dedicated partition count, 100% isolation integrity, and allocated storage), search & tier/status filters, active isolation topology indicator, and partition storage bars.
  - Supports instant context switching across organizations, partition status toggles (`active`/`inactive`), and synchronized Navbar updates.
- **Tenant Partition Provisioning & Isolation Inspection Modals:**
  - `CreateTenantModal.tsx`: Interactive organization provisioning workflow with live MongoDB namespace preview (`ledgerguard_tenant_<slug>`), data residency selection, isolation topology (`Schema Partition`, `Dedicated Database`, `Dedicated Cluster`), and ZK-SNARK circuit choice.
  - `TenantDetailModal.tsx`: Deep partition inspector displaying KMS encryption key fingerprint (one-click copy), socket pool metrics, live cryptographic isolation boundary verification runner (`verifyIsolation`), and editable tenant metadata settings.
- **Tenant Model & Service Expansion:**
  - Enriched `Tenant` type in `types/index.ts` and `INITIAL_TENANTS` in `mockData.ts` with `region`, `isolationMode`, `zkCircuit`, `encryptionKeyId`, `storageUsedMb`, `storageQuotaMb`, `activeConnections`, and `primaryEmail`.
  - Extended `tenant.service.ts` with `createTenant()`, `toggleTenantStatus()`, and `verifyIsolation()`.

### Day 16 (2026-12-03)
- **Central API Service Layer (`api.client.ts`):**
  - Implemented unified HTTP client (`ApiClient`) supporting seamless switching between **Mock Adapter** and **Live REST API** (`VITE_API_BASE_URL` / `http://localhost:4000/api/v1`) persisted in local storage.
  - Built request interceptors automatically injecting `Authorization: Bearer <jwt>`, `X-Tenant-ID`, and `X-Request-ID` headers, alongside normalized `ApiClientError` handling, global error interceptor hooks, AbortController request timeouts, telemetry logging, and `/health` probing.
- **React Error Boundary (`ErrorBoundary.tsx`):**
  - Created global runtime UI error boundary in `components/common/ErrorBoundary.tsx` and wrapped the application root in `main.tsx` for resilient session recovery.
- **Service Adapter Integration & Live Sync Controls:**
  - Routed core operations in `tenant.service.ts` and `invoice.service.ts` through `apiClient` and added runtime transport mode toggling + `/health` check controls directly in `App.tsx`.

---

## 3. Component Reference Guide

| Component | Path | Description & Props |
|:---|:---|:---|
| `ErrorBoundary` | `src/components/common/ErrorBoundary.tsx` | Global React error boundary with stack trace recovery: `children`, `fallbackTitle`. |
| `TenantsPage` | `src/pages/tenants/TenantsPage.tsx` | Multi-tenant control plane & isolation UI: `tenants`, `currentTenant`, `onTenantChange`, `onTenantsUpdated`. |
| `CreateTenantModal` | `src/components/tenants/CreateTenantModal.tsx` | Tenant partition provisioning modal: `isOpen`, `onClose`, `onTenantCreated`. |
| `TenantDetailModal` | `src/components/tenants/TenantDetailModal.tsx` | Partition inspection & metadata settings: `tenant`, `isOpen`, `onClose`, `isCurrentActive`, `onTenantUpdated`, `onSwitchToTenant`. |
| `CommandPalette` | `src/components/common/CommandPalette.tsx` | Universal keyboard command palette: `isOpen`, `onClose`, `currentTenantId`, `onSelectResult`. |
| `DateRangeFilter` | `src/components/common/DateRangeFilter.tsx` | Standardized date range selector: `value`, `onChange`, `align`. |
| `SubscriptionsPage` | `src/pages/subscriptions/SubscriptionsPage.tsx` | Subscription management & proof quotas: `currentTenant`, `onPlanUpdated`. |
| `PlanUpgradeModal` | `src/components/subscriptions/PlanUpgradeModal.tsx` | Plan switch & upgrade dialog: `isOpen`, `onClose`, `targetPlan`, `currentSubscription`, `currentTenant`, `initialCycle`, `onPlanChanged`. |
| `TransactionsPage` | `src/pages/transactions/TransactionsPage.tsx` | Immutable ledger explorer: `currentTenant`, `transactions`, `isLoading`, `onRefresh`. |
| `TransactionDetailModal` | `src/components/transactions/TransactionDetailModal.tsx` | Settlement receipt & ZK audit dialog: `transaction`, `isOpen`, `onClose`. |
| `CustomersPage` | `src/pages/customers/CustomersPage.tsx` | Dedicated customer management directory: `currentTenant`, `customers`, `isLoading`, `onRefresh`, `onIssueInvoice`. |
| `CustomerDetailDrawer` | `src/components/customers/CustomerDetailDrawer.tsx` | Slide-over client profile drawer: `customer`, `isOpen`, `onClose`, `onIssueInvoice`, `onStatusChanged`. |
| `AddCustomerModal` | `src/components/customers/AddCustomerModal.tsx` | Customer registration dialog: `isOpen`, `onClose`, `currentTenant`, `onCustomerCreated`. |
| `CreateInvoiceModal` | `src/components/invoices/CreateInvoiceModal.tsx` | Multi-line invoice builder dialog: `isOpen`, `onClose`, `currentTenant`, `onInvoiceCreated`. |
| `InvoicesPage` | `src/pages/invoices/InvoicesPage.tsx` | Dedicated invoice management explorer: `currentTenant`, `invoices`, `isLoading`, `onRefresh`, `onCreateInvoice`. |
| `InvoiceDetailModal` | `src/components/invoices/InvoiceDetailModal.tsx` | Detailed invoice slip dialog: `invoice`, `isOpen`, `onClose`, `onMarkAsPaid`. |
| `InvoiceBatchActionBar` | `src/components/invoices/InvoiceBatchActionBar.tsx` | Batch operations bar: `selectedCount`, `onBatchMarkPaid`, `onBatchExport`, `onBatchDelete`, `onDeselectAll`. |
| `DashboardOverview` | `src/pages/dashboard/DashboardOverview.tsx` | Executive dashboard cockpit: `currentTenant`, `invoices`, `isLoadingInvoices`, `onRefreshData`, `onCreateInvoice`, `onAddCustomer`, `onNavigateTab`. |
| `DateRangeSelector` | `src/components/dashboard/DateRangeSelector.tsx` | Time window picker: `currentFilter: DateRangeFilter`, `onFilterChange`. |
| `RevenueBreakdownWidget` | `src/components/dashboard/RevenueBreakdownWidget.tsx` | Cashflow breakdown: `summary: FinancialSummaryDetail`, `isNetMode`, `onToggleMode`, `onViewSummaryModal`, `isLoading`. |
| `PaymentMethodsDistribution` | `src/components/dashboard/PaymentMethodsDistribution.tsx` | Settlement rails: `channels: PaymentChannelMetric[]`, `isLoading`. |
| `ZkProofStatsWidget` | `src/components/dashboard/ZkProofStatsWidget.tsx` | Cryptographic metrics: `stats: ZkComputationStats`, `isLoading`. |
| `FinancialSummaryModal` | `src/components/dashboard/FinancialSummaryModal.tsx` | Audit statement dialog: `isOpen`, `onClose`, `summary`, `tenant`, `periodLabel`. |
| `MetricCard` | `src/components/dashboard/MetricCard.tsx` | Reusable financial metric card: `title`, `value`, `delta`, `icon`, `iconBgColor`, `iconTextColor`, `badge`, `isLoading`. |
| `RevenueChartWidget` | `src/components/dashboard/RevenueChartWidget.tsx` | SVG financial chart: `data: MonthlyRevenueData[]`, `timeframe`, `onTimeframeChange`, `isLoading`. |
| `ActivityFeedWidget` | `src/components/dashboard/ActivityFeedWidget.tsx` | Real-time audit trail: `events: ActivityEvent[]`, `isLoading`. |
| `TenantHealthWidget` | `src/components/dashboard/TenantHealthWidget.tsx` | MongoDB partition & ZK compute monitor: `health: TenantPartitionHealth`, `tenantName`, `isLoading`. |
| `QuickActionsWidget` | `src/components/dashboard/QuickActionsWidget.tsx` | Shortcut matrix: `onCreateInvoice`, `onAddCustomer`, `onNavigateSecurity`, `onNavigateSubscriptions`, `onNavigateTenants`. |
| `LoginPage` | `src/pages/auth/LoginPage.tsx` | Tenant-aware login: `onLoginSuccess`, `onNavigateRegister`, `onNavigateHome`. |
| `RegisterPage` | `src/pages/auth/RegisterPage.tsx` | Organization onboarding: `onRegisterSuccess`, `onNavigateLogin`, `onNavigateHome`. |
| `ForgotPasswordModal` | `src/pages/auth/ForgotPasswordModal.tsx` | Cryptographic recovery modal: `isOpen`, `onClose`. |
| `LandingPage` | `src/pages/LandingPage.tsx` | Public marketing & showcase: `onEnterConsole`, `onNavigateLogin`, `onNavigateRegister`. |
| `DashboardLayout` | `src/layouts/DashboardLayout.tsx` | App shell: `activeTab`, `onTabChange`, `tenants`, `currentTenant`, `breadcrumbs`, `title`, `actions`, `onViewLandingPage`, `onLogout`. |
| `Breadcrumbs` | `src/components/layout/Breadcrumbs.tsx` | Path navigation: `items: BreadcrumbItem[]`, `onHomeClick`. |
| `Navbar` | `src/components/layout/Navbar.tsx` | Top navigation with mobile hamburger trigger, interactive tenant switcher, ZK status, user profile, landing switch, and logout. |
| `Sidebar` | `src/components/layout/Sidebar.tsx` | Responsive sidebar: `isMobileOpen`, `onCloseMobile`, `isCollapsed`, `onToggleCollapse`, notification badges. |
| `Button` | `src/components/common/Button.tsx` | Variants: `primary`, `secondary`, `outline`, `ghost`, `danger`. Sizes: `sm`, `md`, `lg`. Supports `isLoading`. |
| `Input` | `src/components/common/Input.tsx` | Standard input with `label`, `error`, `helperText`, `leftIcon`, `rightIcon`. Focus ring with financial slate tint. |
| `Select` | `src/components/common/Select.tsx` | Accessible dropdown with typed `SelectOption[]`, `label`, and `error`. |
| `Card` | `src/components/common/Card.tsx` | Clean container with optional header `title`, `subtitle`, and `action` slot. |
| `Badge` | `src/components/common/Badge.tsx` | Status pill with variants: `success`, `warning`, `danger`, `info`, `neutral`, `zk`. |
| `Modal` | `src/components/common/Modal.tsx` | Dialog supporting `isOpen`, `onClose`, `title`, `subtitle`, `footer`, `maxWidth`. |
| `EmptyState` | `src/components/common/EmptyState.tsx` | Empty state box with `icon`, `title`, `description`, and `action`. |
| `Pagination` | `src/components/common/Pagination.tsx` | Pagination controls: `currentPage`, `totalItems`, `pageSize`, `onPageChange`, `onPageSizeChange`. |
| `Tooltip` | `src/components/common/Tooltip.tsx` | Lightweight financial tooltip: `content`, `position`, `children`. |
| `ToastProvider` | `src/context/ToastContext.tsx` | Global context providing `showToast(msg, type, duration)`. |
