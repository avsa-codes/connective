# Connective — Approved Product Decisions

**Purpose:** The single record of approved product decisions for Connective V1.
**Rule:** Decisions here override any conflicting content in older repository documents. Before making an architectural or product-affecting change, check this file. Do not resolve items in §3 or §4 without explicit product-owner approval.

Sections:

1. [Approved decisions](#1-approved-decisions)
2. [Superseded content in older documents](#2-superseded-content-in-older-documents)
3. [Proposed decisions awaiting confirmation](#3-proposed-decisions-awaiting-confirmation)
4. [Unresolved decisions](#4-unresolved-decisions)
5. [Change log](#5-change-log)

---

## 1. Approved decisions

All entries below were approved on 2026-12-07 as the Connective V1 baseline.

### D-01 Positioning

Connective is an integrated platform for local businesses, connecting discovery → website → enquiries/booking → operations → CRM → retention → marketing. Initial commercial focus is service businesses (salons, spas, beauty, hair, nail, barbershops, skin, wellness). Clothing and product businesses remain supported.

*Rationale:* Booking and operations are the strongest daily-use differentiator for service businesses.

### D-02 Two paid plans, no Free plan

Exactly two plans: **Growth** (paid, 30-day free trial) and **Pro** (paid, no trial). No permanent free tier.

### D-03 Booking entitlement

- **Growth:** appointment enquiry form on the website; submissions create or update enquiries in Leads & CRM; no live availability; no automatic confirmation.
- **Pro:** complete live booking — live availability, automatic slot generation, staff selection, staff calendars, walk-ins, unified appointment management, Complete & Bill.

### D-04 CRM on both plans

Leads & CRM are available on Growth and Pro. The booking module does **not** replace CRM.

### D-05 Staff management (Pro V1)

- Merchants create and manage staff profiles and assign services to staff.
- Individual working hours, breaks, days off and availability.
- Individual staff calendars.
- Customers choose a preferred staff member or "Any Available".
- Merchant can hide staff selection; it is hidden automatically for a single-person business.
- **No staff login accounts** in V1. Only the merchant/owner logs into the merchant app.
- **No roles or role-based permissions** in V1.

*Rationale:* Delivers staff scheduling value without the complexity of multi-user accounts and permissions.

### D-06 Subscription expiry never deletes data

A clear renewal and grace-period process is required. Exact expiry behaviour and published-website access are open (see §4).

### D-07 Nine V1 modules

Website · Catalogue · Booking and Business Operations · Leads & CRM · AI Studio · Integrations & Social Hub · Analytics · Managed Services · Settings and Subscription Management.

### D-08 Website engine

One responsive engine; category master templates; guided customisation (no drag-and-drop); Connective owns layout, typography, spacing and responsiveness; draft, publish, version history, rollback; Connective subdomains in V1; custom domains later via entitlement. Salon sites show the enquiry form on Growth and live booking on Pro.

### D-09 Catalogue scope

- Catalogue is the single source of truth; booking reuses service records.
- Clothing V1: products, images, descriptions, prices, categories, collections, featured products. No cart, checkout, orders, advanced inventory, complex variant matrix or unnecessary SKU/stock complexity.
- Services V1: services, categories, images, name, description, price, duration, featured. Booking fields: eligible staff, online-bookable, optional buffer.

*Rationale:* Advanced e-commerce scope must not delay V1.

### D-10 One configurable booking engine

One engine with category presets, not separate engines per business type. Simple for a solo merchant; scales to ~20 employees.

### D-11 Generated availability

Slots are calculated from staff schedules, service duration, buffers and existing bookings. Simple mode (working days, hours, breaks, slot interval, blocked dates) and advanced mode (per-staff schedules, holidays, special hours, closures, service-specific availability, minimum notice, maximum horizon, exceptions). No manual slot creation.

### D-12 Customer booking

Select service(s) → staff or Any Available → date → time → name and phone → confirm → confirmation and booking reference. Guest booking (no mandatory account). Multiple services per appointment are part of the baseline.

### D-13 Instant confirmation

Bookings are confirmed instantly when the slot is reserved. Merchant approval is **not** a V1 requirement and must not be introduced without discussion.

### D-14 Customer self-service

Customers may cancel or reschedule through a secure booking link, subject to merchant-configured policies. Merchants can always manage appointments in the app.

### D-15 Unified calendar

Day, week, month; all-staff and per-staff views; online, walk-in and phone/manual bookings. Actions: create, reschedule, cancel, check in, mark no-show, start service, complete service.

### D-16 Walk-ins and queue

Extremely fast walk-in creation (service → staff/Any Available → optional customer details → save) plus a lightweight queue.

### D-17 Separate lifecycles

Appointment, service and payment status are never combined in one field.

- Appointment: Pending (reserved for a possible future approval mode), Confirmed, Checked-in, Cancelled, No-show.
- Service: Not started, In progress, Completed.
- Payment: Unpaid, Partially paid, Paid, Refunded, Failed.

### D-18 Complete & Bill (Pro)

Add services or products, apply authorised discounts, record payment, track outstanding balance, attribute services to employees, complete independently of payment. Not a POS or accounting system.

### D-19 Booking reliability

Prevent double booking; transactional reservation; reject duplicate submissions; unique booking references; UTC storage with business-local display; availability edits never silently invalidate bookings; append-only booking activity.

### D-20 Payments V1

Pay at venue; record cash, UPI, card; unpaid / partial / paid. Defer online deposits, prepayment, automated refunds and settlement. Razorpay recommended for subscription billing, subject to confirmation.

### D-21 Leads and Customers are separate

- Lead statuses (recommended): New, Contacted, Interested, Converted, Lost, Archived.
- Customer record fields as listed in `PRODUCT_VISION_AND_V1.md` §5.4.
- A confirmed booking creates or updates the customer.
- Customer identity scoped per business; phone not globally unique.

### D-22 Notifications

Official WhatsApp Business Platform (Meta Cloud API) for business notifications: confirmation, cancellation, reschedule, reminders, merchant new-booking alert, enquiry alert. Plus in-app notifications. Follow opt-in and template rules. Shared WhatsApp inbox is not a V1 dependency.

### D-23 AI Studio

Descriptions, captions, social content, reel scripts, festival ideas, basic image generation, basic content calendar. Merchant reviews before publication. Never invent prices, availability, testimonials, credentials or medical claims.

### D-24 Integrations and analytics

V1 integrations: Google Business Profile, essential Instagram, GA4, WhatsApp notifications. Deferred: Facebook, unified social inbox. Analytics: visits, enquiries, conversion, online vs walk-in, cancellations/no-shows, revenue by service and staff, retention. No complex analytics platform yet.

### D-25 Architecture principles

Modular monolith; organization-based tenant isolation; organization identity from the authenticated session only; backend-enforced entitlements; separate booking/customer/lead/payment/service lifecycles; immutable published website versions; draft/published catalogue states; UTC timestamps; transactional reservations; append-only booking activity; Cloudflare R2 media; shared contracts; tests for booking correctness and tenant isolation. No architectural expansion without a clear product requirement.

### D-26 Existing bugs

Known bugs from the audit are preserved and **not** fixed until individually prioritised (see [ROADMAP](../ROADMAP.md#3-existing-technical-issues)).

---

## 2. Superseded content in older documents

Older documents are kept for history and rationale. The following parts are **superseded** and must not be implemented as written.

| Older document | Superseded content | Superseded by |
|---|---|---|
| `docs/Final_Database_Plan.md` | Free Forever ₹0 plan; prices ₹1,999 / ₹3,999 (now open) | D-02, §4 |
| | No Membership/staff model — "one owner, no staff" (owner-only login still holds) | D-05 |
| | No Customer entity; each enquiry only a Lead | D-21 |
| | Booking is Salon Pro only (now Pro across service businesses; exact category scope open) | D-03 |
| | WhatsApp shared inbox in V1 | D-22 |
| | GA4 excluded | D-24 |
| | Lead statuses NEW, CONTACTED, FOLLOW_UP, CONVERTED, LOST; archive as flag | D-21 (archive representation open) |
| | No analytics tables (metrics now required; storage approach open) | D-24 |
| | Refunds deferred — still deferred; full invoice payments only (now partial payments recorded) | D-20 |
| `docs/connective_mvp_later_database_plan.md` | Entire document superseded by the Final Database Plan and this file | — |
| `docs/connective-logical-database-design-modules-1-7.md` | Free / Growth / Pro plans | D-02 |
| | Merchant-created date-specific slots | D-11 |
| | One service per booking | D-12 |
| | Only merchant can cancel/reschedule | D-14 |
| | Booking statuses CONFIRMED, COMPLETED, CANCELLED_BY_MERCHANT, NO_SHOW in one field | D-17 |
| | Clothing primary workflow CRM / salon primary workflow Bookings (booking replacing CRM) | D-04 |
| | SMS OTP and Google sign-in (code uses WhatsApp OTP via Fast2SMS; Google sign-in open) | §4 |
| | Four appearance controls (customisation set open) | §4 |
| `docs/connective-logical-database-design-modules-8-14.md` | FREE plan code; "Free is permanent" | D-02 |
| | Notifications in-app, push and email (WhatsApp now primary for business notifications) | D-22 |
| | AI: no content calendar in V1 | D-23 |
| | Invoice PARTIALLY_PAID / Refund for subscriptions (subscription billing details open) | §4 |
| `docs/connective_database_design_changes.md` | Not superseded; `GenerationContextSnapshot` and `ReelTemplate` remain unscheduled proposals | — |
| `docs/CONNECTIVE_SALON_SPA_WELLNESS_WEBSITE_DESIGN_SPECIFICATION_REVISED.md` | §3.6 plan matrix including Free | D-02 |
| | §3.2, §3.6, §12.1 — Booking screen replaces Leads & CRM on Salon Pro | D-04 |
| | §2.3, §3.7, §13.2 — staff selection and staff calendars excluded | D-05 |
| | §3.3 — one service per booking | D-12 |
| | §3.3, §8.9, §9.8, §11.8 — customers must call; no customer-side cancel/reschedule | D-14 |
| | §3.4 — availability from a single business weekly schedule | D-11 |
| | §3.7, §13.2 — POS and billing excluded (lightweight Complete & Bill now in Pro) | D-18 |
| | §8.12 — specialists/team informational only (staff selection now exists; public team display open) | D-05, §4 |
| | **Still valid:** design system, palettes, fonts, responsive rules, accessibility, AI content rules, booking UI theme inheritance, Growth enquiry-as-lead rule | — |
| `docs/CONNECTIVE_CLOTHING_WEBSITE_DESIGN_SPECIFICATION_REVISED.md` | Free plan and 50/500 product caps | D-02 |
| | Advanced variants (colour × size with own images/prices/availability), SKU/MRP complexity | D-09 |
| | Nested categories, attribute filters (V1 depth to be confirmed against D-09) | D-09, §4 |
| | **Still valid:** storefront-not-e-commerce principle, design system, responsive rules, subdomain-only V1 | — |
| `docs/Website/CONNECTIVE_BATCH_01_WEBSITE_FOUNDATION.md` | Initial `contentDocument` shape (code uses `{ schemaVersion, sections }`); draft editing listed as out of scope (now exists) | Code (see TECHNICAL_ARCHITECTURE) |
| `apps/mobile/docs/mobile-development-notes.md` | "Login must NOT redirect to onboarding" — code routes users without an organization to onboarding | §4 |

---

## 3. Proposed decisions awaiting confirmation

These are recommendations from the product owner. Design against them, but **do not treat them as final** until confirmed.

### P-01 Multi-service appointments

Services in one appointment run **sequentially**. Different services may be assigned to **different staff members**. Availability must account for the combined appointment (all segments must fit).

### P-02 Growth CRM customer creation

Growth merchants can manually create customer records and convert leads into customers.

*Context:* Under D-21, confirmed bookings create customers, but Growth has no bookings; P-02 fills this gap.

### P-03 WhatsApp and OTP architecture

- Authentication OTP is kept separate from business notifications.
- Fast2SMS is retained for OTP initially.
- Meta WhatsApp Business Platform is used for business notifications.
- A central Connective-managed sender is the initial recommendation, subject to validation.

---

## 4. Unresolved decisions

Do not invent answers. Each needs explicit product-owner approval.

### Commercial and subscription

| # | Decision |
|---|---|
| U-01 | Exact subscription prices and limits |
| U-02 | Whether the Growth trial requires a payment card |
| U-03 | Grace-period duration |
| U-04 | Website behaviour after subscription expiry |
| U-05 | Final payment provider confirmation (Razorpay recommended) |
| U-06 | Exact AI Studio and integration entitlements |
| U-07 | Exact WhatsApp notification quotas and pricing |
| U-08 | Final staff limits per plan |
| U-09 | Pro → Growth downgrade behaviour (staff, future bookings, booking page, billing records) |

### Catalogue and website

| # | Decision |
|---|---|
| U-10 | Optional service pricing and "Contact for Price" |
| U-11 | Final category-specific templates and customisation options (older specs propose 4 controls, 7 controls or 4 layouts) |
| U-12 | Business-category taxonomy: are the eight service types sub-types of one category or separate categories? (schema has `CLOTHING`, `SALON_SPA_WELLNESS` only) |
| U-13 | Whether existing salon packages remain in V1 and are bookable |
| U-14 | Whether service businesses can sell retail products (required for Complete & Bill "add products") |
| U-15 | Clothing V1 depth: nested categories, filters, simple variants (e.g. size only) |
| U-16 | Video media support (schema has no VIDEO type) |
| U-17 | Testimonials module in V1 |
| U-18 | Whether staff profiles appear publicly on the website |

### Booking

| # | Decision |
|---|---|
| U-19 | Default cancellation and rescheduling policies |
| U-20 | "Any Available" assignment rule (round-robin, least busy, first free) |
| U-21 | Whether one staff member can have overlapping appointments |
| U-22 | Queue behaviour and its relationship to walk-in appointments |
| U-23 | Booking reference format |
| U-24 | Whether staff receive notifications without logins |
| U-25 | Payment statuses Refunded and Failed in V1 when payments are recorded manually |
| U-26 | Meaning of "authorised" discounts when only the owner logs in |
| U-27 | Whether appointment "Completed" is derived from the service lifecycle |

### CRM, notifications and platform

| # | Decision |
|---|---|
| U-28 | Lead "Archived": status value or separate archive flag |
| U-29 | Enquiry de-duplication key (when a Growth enquiry creates vs updates) |
| U-30 | WhatsApp opt-in capture mechanism on booking and enquiry forms |
| U-31 | Source of website-visit analytics (GA4 vs first-party tracking) |
| U-32 | Google sign-in for merchants |
| U-33 | Super Admin application scope and timing |
| U-34 | Managed Services V1 scope |
| U-35 | Whether login may route a user without an organization to onboarding |
| U-36 | Exact V1 scope and implementation sequence for every module |

---

## 5. Change log

| Date | Change |
|---|---|
| 2026-12-07 | Initial record: V1 baseline (D-01 – D-26), booking entitlement, staff management, superseded list, proposals P-01 – P-03, unresolved U-01 – U-36 |
