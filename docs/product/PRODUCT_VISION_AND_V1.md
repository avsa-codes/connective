# Connective — Product Vision and V1 Scope

**Status:** Approved V1 baseline (confirmed by the product owner, 2026-12-07)
**Authority:** This document and [`APPROVED_DECISIONS.md`](./APPROVED_DECISIONS.md) override any conflicting content in older repository documents. See the superseded list in `APPROVED_DECISIONS.md`.
**Related:** [Booking specification](../architecture/BOOKING_SYSTEM_SPECIFICATION.md) · [Technical architecture](../architecture/TECHNICAL_ARCHITECTURE.md) · [Roadmap](../ROADMAP.md)

Items marked **[OPEN]** are unresolved and must not be assumed. Items marked **[PROPOSED]** are recommendations awaiting final confirmation.

---

## 1. Vision and positioning

Connective is an integrated digital business platform for local businesses. It helps businesses establish, manage and grow their digital presence and day-to-day operations through one connected platform.

Connective is **not** simply a website builder, catalogue app or booking system. Its value comes from connecting:

> Digital discovery → Website → Enquiries / Booking → Business operations → Customer management → Retention → Marketing and growth

Positioning line: *"More than a booking system. Your business, connected."*

### Product philosophy

- Make complex technology simple for merchants.
- Provide excellent defaults; avoid unnecessary configuration.
- Use progressive disclosure (simple first, advanced on demand).
- Never expose technical complexity to merchants.
- Maintain a high-quality, polished customer-facing experience.
- Be practical and scalable — simple for a solo merchant, capable for a ~20-person business.

## 2. Target categories

Initial commercial priority (service businesses first):

1. Salons
2. Spas
3. Beauty businesses
4. Hair studios
5. Nail studios
6. Barbershops
7. Skin studios
8. Wellness businesses

Clothing boutiques and other product-based businesses remain supported.

The architecture must allow additional categories and booking presets to be added later.

> **[OPEN]** The database currently has only two business categories (`CLOTHING`, `SALON_SPA_WELLNESS`). Whether the eight service types above are sub-types of one category or separate categories (with their own presets/templates) is unresolved.

## 3. Subscription plans

There are exactly **two** plans. There is **no Free plan** — do not reintroduce one from older documents.

| | Growth | Pro |
|---|---|---|
| Paid | Yes | Yes |
| Free trial | 30 days | None |
| Website, catalogue | Yes | Yes |
| Leads & CRM | Yes | Yes |
| Appointment **enquiry** form (website) | Yes | — (replaced by live booking on the website) |
| Live booking, slot generation, instant confirmation | No | Yes |
| Staff profiles and staff calendars | No | Yes |
| Walk-ins and queue | No | Yes |
| Unified appointment calendar and booking operations | No | Yes |
| Complete & Bill | No | Yes |

- Leads & CRM remain on **both** plans. Booking does **not** replace CRM.
- Subscription expiry must never delete merchant data. A clear renewal and grace-period process is required.
- AI Studio and integration limits will be defined separately.

**[OPEN]** Prices and limits · Growth trial card requirement · Grace-period length · Website behaviour after expiry · Staff limits per plan · AI/integration entitlements · Pro → Growth downgrade behaviour.

## 4. The nine V1 modules

1. Website
2. Catalogue
3. Booking and Business Operations
4. Leads & CRM
5. AI Studio
6. Integrations & Social Hub
7. Analytics
8. Managed Services
9. Settings and Subscription Management

The booking module is a major product differentiator.

## 5. V1 functionality by module

### 5.1 Website

- One responsive website engine shared across categories.
- Category-specific master templates.
- Guided customisation — **not** a blank-canvas or drag-and-drop builder.
- The merchant controls content and basic appearance; Connective controls layout, typography, spacing, responsive behaviour and design quality.
- Draft, publish, version history and rollback.
- Connective-managed subdomains in V1. Custom domains later, via subscription entitlement.
- Salon websites integrate with booking: Growth shows the appointment enquiry form; Pro shows live booking.
- The public website is customer-facing only. No merchant controls or analytics appear on it.

**[OPEN]** Final category templates and the exact guided customisation options (older specs propose four controls, seven controls, or four layouts — see `APPROVED_DECISIONS.md`).

### 5.2 Catalogue

The catalogue is the single source of truth for products and services shown on the website. The booking engine uses the same service records.

**Product catalogue (Clothing), V1:** products, product images, descriptions, prices, categories, collections, featured products.

Explicitly **not** in V1: shopping cart, checkout, order management, advanced inventory, complex variant matrix, unnecessary SKU or stock-tracking complexity.

**Service catalogue (Salon, Spa, Wellness), V1:** services, service categories, images, name, description, price, duration, featured services. Booking-related service fields (Pro): eligible staff, online-bookable flag, optional buffer time; future add-ons and combinations.

**[OPEN]** Optional pricing / "Contact for Price" · Whether existing salon packages remain in V1 · Whether service businesses may sell retail products (needed by Complete & Bill).

### 5.3 Booking and Business Operations (Pro)

Full detail: [`BOOKING_SYSTEM_SPECIFICATION.md`](../architecture/BOOKING_SYSTEM_SPECIFICATION.md).

- One configurable booking engine with category presets.
- Staff profiles, service assignment, individual schedules, breaks, days off and calendars. Customer chooses staff or "Any Available".
- Automatically generated availability (simple and advanced modes).
- Guest online booking with instant confirmation and a booking reference.
- Customer cancel / reschedule via secure link, subject to merchant policy.
- Unified calendar (day / week / month, all-staff and per-staff).
- Online, walk-in and phone/manual bookings; lightweight queue.
- Separate appointment, service and payment lifecycles.
- Lightweight Complete & Bill (not POS or accounting).
- Pay-at-venue payment recording (cash, UPI, card).

Growth service businesses receive the **appointment enquiry form**: submissions create or update enquiries in Leads & CRM. No live availability, no automatic confirmation.

### 5.4 Leads & CRM (both plans)

- **Lead** = a person who has enquired but is not necessarily an established customer.
- **Customer** = a person with a customer relationship or booking/service history.
- Lead statuses (recommended): New, Contacted, Interested, Converted, Lost, Archived.
- Customer record: name, phone, visit history, services purchased, previous and upcoming appointments, total spend, preferred staff, merchant notes, no-show and cancellation history, communication history.
- A confirmed booking creates or updates the customer record.
- Customer identity is scoped per business; phone numbers are **not** globally unique.
- **[PROPOSED]** Growth merchants can manually create customer records and convert leads into customers.

### 5.5 AI Studio

V1: product descriptions, service descriptions, promotional captions, social media content, reel scripts, festival and seasonal ideas, basic image generation, basic content calendar.

- All generated content is reviewed by the merchant before publication.
- AI must never invent prices, availability, testimonials, credentials or medical claims.

**[OPEN]** AI credits, quotas and per-plan entitlements.

### 5.6 Integrations & Social Hub

V1: Google Business Profile, essential Instagram integration, Google Analytics 4, official WhatsApp notification integration (Meta WhatsApp Business Platform).

Deferred: Facebook integration, unified social inbox, shared WhatsApp inbox.

### 5.7 Notifications

- Business notifications through the official WhatsApp Business Platform (Meta Cloud API): booking confirmation, cancellation, rescheduling, reminders, new-booking alerts for the merchant, enquiry alerts.
- In-app notifications.
- Follow WhatsApp opt-in, approved template and messaging rules.
- **[PROPOSED]** Authentication OTP stays separate (Fast2SMS initially); business notifications use Meta; a central Connective-managed sender is the initial recommendation, subject to validation.

**[OPEN]** WhatsApp quotas and pricing · Opt-in capture mechanism.

### 5.8 Analytics

Useful merchant metrics only: website visits, enquiries, booking conversion, online vs walk-in bookings, cancellations and no-shows, revenue by service, revenue by staff, customer retention.

Do not build a complex analytics platform before reliable data exists.

**[OPEN]** Source of website-visit data (GA4 vs first-party tracking).

### 5.9 Managed Services

Module confirmed. **[OPEN]** V1 scope not yet defined.

### 5.10 Settings and Subscription Management

Business profile, plan and trial status, renewal and grace process, booking policies, notification preferences.

**[OPEN]** Payment provider confirmation (Razorpay recommended), prices, trial card requirement, grace duration.

## 6. Payments (V1)

- Pay at venue. Record cash, UPI and card payments. Unpaid, partially paid and paid states.
- Subscription billing: Razorpay recommended, subject to final confirmation.

## 7. Explicitly deferred (not V1)

| Area | Deferred item |
|---|---|
| Plans | Free plan (**removed**, not merely deferred) |
| Staff | Staff login accounts, roles and permissions |
| Website | Custom domains (later entitlement), drag-and-drop editing, custom CSS, font uploads, arbitrary section rearrangement |
| Commerce | Cart, checkout, orders, advanced inventory, complex variant matrix |
| Payments | Online deposits, online prepayment, automated refunds, settlement workflows |
| Operations | Full POS and accounting |
| Messaging | Shared WhatsApp inbox, unified social inbox, Facebook integration |
| Analytics | Complex analytics platform |
| Booking (from older specs, not contradicted) | Multi-branch scheduling, group-class booking, room/chair/equipment allocation, Google Calendar sync, memberships and loyalty |

## 8. Unresolved decisions

The full list is maintained in [`APPROVED_DECISIONS.md` §4](./APPROVED_DECISIONS.md#4-unresolved-decisions). Do not invent answers.
