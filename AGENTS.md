Print the maintenance orders register from its own print-only document, separate from the paginated screen table, so all filtered rows appear in the PDF and repeated A4 page margins remain reliable.
The home notebook lazy-loads personal reminder cards backed by owner-and-organization RLS; scope query caches to both IDs and batch reads so reminders remain private and complete.
Render ledger printing through a body-level print-only portal using the same report as the preview, with fixed proportional columns and named A4 page margins, to isolate application chrome and prevent clipped content.
Stored-secret password resets must authenticate an administrator and target only that caller; verify password sign-in server-side without returning credentials, so account recovery cannot become a public reset bypass.
Custody requests are immutable organization-scoped records numbered by a database insert trigger using their request-date year and a sequence; preview and reprinting reuse the existing custody request document to keep A4 output identical.
Custody request screen previews measure their available width and reserve the scaled A4 height; keep scaling outside the shared document so printing stays full-size.
Employee violation lookups use a fixed Google Sheet only from an authenticated server function restricted to the linked connection owner's account; cache reads briefly and return only exact residence-number matches to prevent cross-organization disclosure.
The standalone employee violations route sits outside AppLayout and uses a dedicated sign-in route returning directly to the lookup; keep the existing in-system HR route available.
Automatic HR journal entry confirmation is a mount-scoped UI gate; mount journal content only after confirmation to defer data reads, and keep existing authenticated server permissions authoritative because a UI code is not authorization.
Store employment metadata on chart-of-accounts records and gate its form and save payload by salary-payable ancestry, so unrelated account forms remain unchanged.
Lazy-load page modules at route boundaries while preserving providers and authentication, so unused feature screens do not delay initial opening.
Open the external payroll program through a lazy-loaded authenticated iframe page and a standalone sidebar link, preserving the current app shell and the external program's independent login.
Journal registers fetch all authorized entries in bounded range batches with deterministic ordering, then apply inclusive date-range filters; never replace full retrieval with a large limit.
Company Drive storage uses authenticated server-only connector calls restricted to the connected company administrator, organization-tagged files, and a dedicated Drive folder; preserve existing archive storage to avoid implicit migration or data loss.
A login restricted to a single module is granted a dedicated permission row and detected in PermissionsContext; enforce that restriction in the route wrapper as well as the side menu, so typed URLs cannot reach other screens.
Accounting subpage headers and the permanent return control share accountingNavigation's fixed destination; preserve page-owned tools, print containers and non-accounting module aliases so navigation changes cannot alter operations or permissions.
Data Documents uses organization-scoped administrator RLS and private storage; render PDF pages locally with PDF.js and share files or expiring signed links so previews never require public buckets.
Data Documents empty cards are unsaved paste targets; persist display order by stable document IDs in organization-and-user-scoped browser storage without changing document permissions or schema.
Automatic bank-statement account matching uses word-to-account rules declared in one testable lib module so they stay covered by tests and cannot drift per screen.
Important Balances bank comparison uses a separate tab with deterministic batched month-only journal reads and a pure date/amount aggregation module; imported statements remain comparison-only and never write journal entries.
Standard and premium load registration validate arrow-marked fields through shared Zod schemas and security-invoker registration RPCs; preserve pricing calculations and RLS while rejecting incomplete registrations on both sides.
The home Group App tab reuses the existing iframe page in embedded mode and lazy-loads it only when selected, preserving all external screens and the legacy standalone route without duplicating navigation.
Transport loads use a separate organization-scoped register with server-enforced loads view/create permissions and no accounting writes, so registration cannot alter existing shipment pricing or invoices.
Transport load contacts use a dedicated organization-scoped directory with the same loads permissions; load documents share one RTL A4 template between measured screen previews and an isolated body-level print portal to keep saved values and pagination identical.
Transport commission rules and load registration reuse TransportLocationSelect and the same organization-scoped location directory/query cache, so additions and choices cannot drift between screens.
Transport commission rules: weight ranges ([min,max)) must not overlap per organization and route; calculator and insert trigger prefer one route-specific match over general rules.
Transport driver reports fetch all organization-authorized loads in deterministic batches and sum stored commission values through a pure aggregation module; date filters use delivery dates and never substitute current rule amounts or unrelated shipment payments.
Load invoices adapt the supplied standalone five-tag QR logic in an isolated tested module, validate and decode the payload before rendering with four-module quiet margins, and reuse stored invoice dates; this keeps other invoice workflows and historical accounting values unchanged.- Site visits are logged once per browser session by the track-visit edge function (IP geolocation via ipwho.is, service-role insert); only admins can read site_visits, so visitor location stays private.

Journal entry previews and printing reuse JournalEntryVoucher with an on-demand body-level print portal; scope print isolation to the active host so other reports cannot hide it.
Shared deletion confirmation and Omar custody UI gates use tested validators in confirmationCodes; keep existing server permissions authoritative because these codes are confirmation, not authorization.
Omar quick-entry creation requires explicit user and active-organization scope and selects accounts within that organization; the register loads its exact reference and organization in deterministic batches, and edits use the security-invoker atomic RPC to preserve ledger and balance synchronization.
Ledger edit actions reuse the existing journal editor through a direct authorized ID lookup independent of register date filters; loads-list return controls share the loads-management destination to avoid divergent navigation.
The home Clients tab lazy-loads CrusherData in clients-only embedded mode and reuses Samman client operations, so the home tab and standalone client screen cannot diverge or change lookup permissions.
Samman pages use sticky SammanNavigation instead of duplicate lookup tabs and share getSammanReturnPath for page and global return controls, preserving restricted users' program home.
Samman approval uses an organization-scoped invoice lookup with explicit duplicate selection and a security-invoker atomic update-and-approve RPC; approved reports batch all stored approvals rather than treating imported shipments as approved.
Samman invoices get server-generated numbers and per-client material price snapshots on insert; a shared ton calculator previews totals, and server triggers recalculate edits without repricing historical shipments from changed directory prices.

Samman screens stay scoped and centered; an insert trigger atomically consumes a serial and generates its replacement.
- Samman vehicles and diesel share one table feeding shipment choices, avoiding drift.
Invoice variants isolate registration from approval fields.

Navigation icons and tabs translate through LanguageContext and the uiLanguage dictionary keyed by the Arabic label; Arabic stays the source of truth and screen content, lookups and printed documents are not translated, so permissions and icon maps keyed by title keep working.
