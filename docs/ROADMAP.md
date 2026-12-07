# Connective — Roadmap

**Status:** Recommended sequence (2026-12-07). No deadlines are assigned. Phase order is a recommendation; final V1 scope and sequencing are unresolved (**U-36** in [`APPROVED_DECISIONS.md`](./product/APPROVED_DECISIONS.md)).
**Related:** [Product vision](./product/PRODUCT_VISION_AND_V1.md) · [Technical architecture](./architecture/TECHNICAL_ARCHITECTURE.md) · [Booking specification](./architecture/BOOKING_SYSTEM_SPECIFICATION.md)

---

## 1. Recommended phases

### Phase 0 — Stabilise the foundation

- Prioritise and fix existing technical issues (§3) individually, with approval.
- Establish a test framework and CI; first tests for tenant isolation and existing catalogue/media flows.
- Restore or replace the seed configuration; add website template and release seed data.
- Align dependency versions across workspaces.

### Phase 1 — Data-model design (documentation before schema)

- Approved data-model design for: Staff and schedules, availability exceptions, appointments with service segments, separate lifecycles, booking activity, queue, bill and payment records, Customer, revised Lead statuses, plans with trial, entitlements.
- Resolve the blocking decisions listed in §2 first.
- Then migrations, with review.

### Phase 2 — Subscriptions and entitlements

- Growth (30-day trial) and Pro plans; subscription status; backend entitlement checks.
- Renewal and grace process (details open).
- Razorpay integration after provider confirmation.

### Phase 3 — Website engine and design system

- `apps/websites` engine: hostname resolution, published-version rendering, shared tokens and components.
- First category template (Salon/Spa/Wellness recommended given service-first focus), then Clothing.
- Guided customisation, draft preview, publish, versions, rollback; Connective subdomains.

### Phase 4 — Leads & CRM (both plans)

- Public enquiry forms (general and Growth appointment enquiry).
- Leads with approved statuses; Customers scoped per business; lead conversion and manual customers (**P-02**).
- Mobile CRM screens.

### Phase 5 — Booking and Business Operations (Pro)

- Staff management and schedules.
- Availability engine (simple then advanced mode).
- Public booking flow with instant confirmation, booking reference and secure cancel/reschedule link.
- Unified calendar, manual bookings, walk-ins and queue.
- Lifecycles, Complete & Bill, payment recording.
- Concurrency tests and append-only activity.

### Phase 6 — Notifications

- In-app notifications.
- Meta WhatsApp Business Platform: confirmations, cancellations, reschedules, reminders, merchant alerts; opt-in handling; templates.

### Phase 7 — AI Studio

- Content generation for descriptions, captions, social content, reel scripts, festival ideas; basic image generation; basic content calendar; merchant review before publish.

### Phase 8 — Integrations and Analytics

- Google Business Profile, essential Instagram, GA4.
- Merchant metrics: visits, enquiries, conversion, online vs walk-in, cancellations and no-shows, revenue by service and staff, retention.

### Phase 9 — Managed Services and Settings completion

- Managed Services (scope open, U-34).
- Remaining settings: policies, notification preferences, subscription management.

## 2. Module dependencies

| Module | Depends on |
|---|---|
| Subscriptions / entitlements | Auth, Organization |
| Website engine | Catalogue, Business Profile, Media, template seed data |
| Leads & CRM | Website engine (public forms), Notifications (alerts) |
| Booking | Catalogue services, Staff, Subscriptions (Pro gate), Customer model, Website engine (public flow) |
| Complete & Bill | Booking lifecycles, Catalogue (products **U-14**), payment records |
| Notifications | Booking and CRM events, WhatsApp provider set-up, opt-in |
| AI Studio | Catalogue, Business Profile, Media, entitlements (**U-06**) |
| Analytics | Reliable data from Website, CRM, Booking, Bills; GA4 (**U-31**) |
| Custom domains (later) | Website engine, entitlements |

**Decisions blocking early phases:** U-12 (category taxonomy), U-10 (Contact for Price), U-11 (customisation set), U-20 / U-21 / P-01 (booking model), U-28 / U-29 (lead model), U-02 / U-03 / U-05 (billing).

## 3. Existing technical issues

Identified in the read-only audit. **Not fixed**; to be prioritised individually.

| # | Issue | Location |
|---|---|---|
| T-01 | `PATCH /collections/:collectionId` registered before `PATCH /collections/reorder`, so reorder requests hit the rename validator (400) | `apps/api/src/routes/v1/catalogue.routes.ts` |
| T-02 | Same shadowing for `/salon-packages/:packageId` vs `/salon-packages/reorder` | same |
| T-03 | Mobile product edit sends `imageMediaAssetIds`; service reads `mediaAssetIds` — image edits silently dropped | `apps/mobile/.../edit.tsx`, `apps/api/src/services/catalogue/product.service.ts` |
| T-04 | Salon services have no publish, unpublish or delete routes | catalogue routes |
| T-05 | No website template / release seed — `GET /website` returns 409 | `apps/api/prisma` |
| T-06 | `prisma.config.ts` references deleted `prisma/seed.ts` | `apps/api/prisma.config.ts` |
| T-07 | `lib/media-upload.ts` unused and calls a wrong endpoint; upload logic duplicated in four screens | `apps/mobile/src/lib` |
| T-08 | `packages/contracts` does not declare `zod` | `packages/contracts/package.json` |
| T-09 | Hoisted dependency version mismatches (react-native, expo-router, react) | root `node_modules` |
| T-10 | Session `expiresIn: 30 * 30` (900 s) — possibly intended `30 * 60` | `apps/api/src/lib/auth.ts` |
| T-11 | Website creation catch block handles any error, not only unique-constraint races | `apps/api/src/services/website/website.service.ts` |
| T-12 | Category listing performs N+1 count queries | `category.service.ts` |
| T-13 | Product delete is a hard delete | `product.service.ts` |
| T-14 | Collections use category records and the category validator; no separate collection model (confirm intent, U-15) | catalogue routes |
| T-15 | `index.tsx` comment says onboarding is handled by signup, but code routes users without an organization to onboarding (U-35) | `apps/mobile/src/app/index.tsx` |
| T-16 | No tests and no CI | repository |
| T-17 | Fast2SMS OTP send is not awaited (failures not surfaced) | `apps/api/src/lib/auth.ts` |

## 4. Features not yet implemented

| Module | Missing |
|---|---|
| Website | Rendering engine, resolver, design system, templates, publishing, versions, rollback, subdomains, enquiry and booking components |
| Catalogue | Featured flags, booking fields on services, salon service publishing |
| Booking | Entire module (staff, availability, appointments, walk-ins, queue, calendar, lifecycles, Complete & Bill, secure links) |
| Leads & CRM | Lead API and screens, Customer model and screens, public enquiry forms |
| AI Studio | Entire module |
| Integrations | GBP, Instagram, GA4, Meta WhatsApp |
| Analytics | Entire module |
| Managed Services | Entire module |
| Settings & Subscription | Plans, trial, entitlements, billing, renewal, grace |
| Notifications | In-app and WhatsApp business notifications |
| Platform | Tests, CI, rate limiting / bot protection on public endpoints |
