# Connective — Technical Architecture

**Status:** Describes the repository as of commit `adab59c` (2026-12-07) and the approved target architecture.
**Related:** [Approved decisions](../product/APPROVED_DECISIONS.md) · [Booking specification](./BOOKING_SYSTEM_SPECIFICATION.md) · [Roadmap](../ROADMAP.md)

Each section separates **Current** (exists in code) from **Planned** (approved, not built).

---

## 1. Architectural principles

- Modular monolith. No premature microservices.
- Organization-based tenant isolation.
- Organization identity always derived from the authenticated session, never from client input.
- Backend-enforced subscription entitlements (UI hiding is not enforcement).
- Separate lifecycles for booking, customer, lead, payment and service.
- Immutable published website versions; draft and published catalogue states.
- UTC timestamps in the database; business-local display.
- Transactional booking reservations; append-only booking activity.
- Cloudflare R2 for original media and optimised variants.
- Shared contracts between API, mobile and websites.
- Tests for booking correctness and tenant isolation.
- No architectural expansion without a clear product requirement.

## 2. Monorepo structure

npm workspaces (root `package.json`):

```text
connective/
├── apps/
│   ├── api/            Express REST API, Prisma, Better Auth
│   ├── mobile/         Expo merchant app (merchant/owner only)
│   └── websites/       Next.js public website engine (starter only)
├── packages/
│   └── contracts/      Shared Zod schemas and types
└── docs/               Product, architecture and historical design documents
```

Planned (older docs, **[OPEN U-33]**): `apps/super-admin`.

## 3. API (`apps/api`)

### 3.1 Stack

Node (ESM, Node16 module resolution), TypeScript, Express 5, Prisma 7 with `@prisma/adapter-pg` (PostgreSQL), Better Auth (Expo and phone-number plugins), Zod 4, Pino / pino-http, Resend (email), Sharp (images), AWS S3 SDK against Cloudflare R2, Fast2SMS (WhatsApp OTP).

Scripts: `dev` (`tsx watch`), `build` (`tsc`), `start`. `test` is a placeholder — no tests exist.

### 3.2 Request pipeline

`src/app.ts` order:

1. pino-http request logging
2. CORS (`connective://` scheme plus `CORS_ORIGINS`)
3. `app.all('/api/auth/*splat', toNodeHandler(auth))` — mounted **before** `express.json`
4. `express.json`
5. `/health`
6. `/api/v1` router
7. 404 handler → error handler

### 3.3 Layering

```text
routes/v1/*.routes.ts   → path + middleware (requireAuth, validate(zod))
controllers/*.ts        → read res.locals.session / validatedData, call service, shape response
services/<domain>/*.ts  → business logic, tenant scoping, Prisma
lib/                    → auth, db, logger
utils/app-error.ts      → AppError(message, status, code)
```

Responses: `{ success: true, data }` or errors via `AppError` and the error middleware.

### 3.4 Current endpoints (`/api/v1`)

| Area | Endpoints |
|---|---|
| Health | `GET /health`, `GET /ready`, `POST /validation-test` |
| Onboarding | `POST /onboarding`, `GET /onboarding/status` |
| Website | `GET /website` (get or create), `PUT /website/draft` |
| Catalogue | categories, products (CRUD, publish/unpublish), collections, salon services (create, edit), salon packages, reorder routes |
| Media | upload initialisation, completion, read URLs |

Known route issues are listed in the [Roadmap](../ROADMAP.md#3-existing-technical-issues).

### 3.5 Planned API domains

Staff and availability, appointments and walk-ins, Complete & Bill and payment records, leads and customers, public website endpoints (enquiry, booking, secure links), subscriptions and entitlements, notifications, AI Studio, integrations, analytics, managed services, website publishing and domains.

## 4. Authentication and tenant isolation

### 4.1 Current

- Better Auth with the Prisma adapter.
- Email and password with required email verification.
- Phone OTP over WhatsApp via Fast2SMS (6 digits, 5-minute expiry). Phone-only users get a placeholder email `phone-<digits>@phone.connective.invalid`.
- Expo plugin; mobile stores the session cookie in SecureStore and sends it on API calls.
- `requireAuth` middleware places the session in `res.locals.session`.
- `Organization.ownerUserId` is unique: one owner user per organization.
- Services resolve the organization from `session.user.id`; client-supplied organization IDs are never trusted.

### 4.2 Rules (mandatory)

- Every tenant-owned table carries `organizationId`; every query filters by it.
- Organization comes from the session (merchant) or the resolved website hostname (public endpoints).
- Referenced IDs in requests (media, categories, services, staff) must be verified to belong to the same organization.
- Public endpoints need rate limiting and bot protection.
- Entitlements are checked on the backend for every plan-gated action.

### 4.3 Planned

- Staff exist as profiles **without** logins (D-05); no Membership or roles in V1.
- **[PROPOSED P-03]** OTP remains on Fast2SMS; business notifications use Meta WhatsApp.
- **[OPEN U-32]** Google sign-in.

## 5. Database

### 5.1 Current

- PostgreSQL via Prisma 7; schema at `apps/api/prisma/schema.prisma` (52 models, 56 enums).
- Migrations: initial; optional user profile fields; catalogue publication status, `draftData` and `lead.catalogueContext`; `media_asset.storageProvider`.
- Business categories: `CLOTHING`, `SALON_SPA_WELLNESS`.
- Many tables designed in the original database plans already exist but are unused: Lead and follow-ups/notes, AvailabilitySlot, Booking, BookingActivity, Plan, PlanPrice, PlanEntitlement, Subscription, Notification, NotificationDelivery, WhatsAppConversation/Message, AIContentGeneration, WebsiteVersion, WebsiteDomain, ProductVariant.
- Seed: `prisma/seed.ts` was deleted, but `prisma.config.ts` still references it. No website template seed exists.

### 5.2 Gaps against approved decisions

- No Staff, staff schedule or exception models.
- Booking models follow the superseded design (see [Booking spec §16](./BOOKING_SYSTEM_SPECIFICATION.md#16-gap-against-current-schema)).
- No Customer model (D-21).
- Lead statuses differ (`FOLLOW_UP` vs approved `Interested`; archive as `archivedAt`).
- `Plan` has no trial representation (`SubscriptionStatus.TRIALING` exists). Older plan documents assume a FREE plan code, which is superseded.
- No bill / payment-record model for Complete & Bill.
- `MediaType` has IMAGE and AUDIO only.
- `BusinessHours` lacks holidays and special hours.

Schema changes require an approved data-model design. Do not modify the schema ad hoc.

## 6. Catalogue

### 6.1 Current

- `CatalogueCategory` scoped by organization and catalogue type (derived from business category). The `/collections` routes currently operate on the same category records and use the category validator for creation — collections are not a separate model.
- `Product` with `ProductImage` (sort order, PRIMARY or GALLERY role); `SalonService` (pricing type FIXED / STARTING_AT / RANGE, optional `durationMinutes`); salon packages.
- Publication: DRAFT → PUBLISHED → UNPUBLISHED; `draftData` (JSONB) holds pending edits to published items and is applied on publish.
- Availability status per item; categories are deactivated rather than deleted.

### 6.2 Planned

- Featured products/services; collections as defined in D-09 (**[OPEN U-15]** whether a separate collection model is needed).
- Booking fields on services (eligible staff, online bookable, buffer).

## 7. Media infrastructure

### 7.1 Current

1. Client requests an upload → API creates a pending `MediaAsset` and returns a presigned R2 PUT URL.
2. Client uploads directly to R2.
3. Client calls completion → API validates and claims the asset.
4. Sharp generates SMALL, MEDIUM and LARGE WebP variants stored in R2.
5. Reads use presigned GET URLs.

Mobile duplicates the upload logic inline in four screens; `lib/media-upload.ts` is unused and points at a wrong endpoint.

### 7.2 Planned

Public delivery for websites (CDN-friendly URLs), quotas per plan (**[OPEN]**), video support (**[OPEN U-16]**).

## 8. Website engine

### 8.1 Current

- API: `getOrCreateWebsite` finds the organization's website or creates it from the single ACTIVE template for the category with the latest RELEASED release (409 otherwise); website and draft are created in one transaction. `updateWebsiteDraft` validates the content document and checks referenced categories and media belong to the organization.
- Initial draft `contentDocument`: `{ schemaVersion: 1, sections: [] }`.
- `apps/websites`: Next.js 16 + Tailwind 4 starter page; `engine/resolver/merchant-resolver.ts` contains only a type.

### 8.2 Planned

```text
Request hostname
  → WebsiteDomain (Connective subdomain in V1)
  → Website + Organization
  → current published WebsiteVersion (immutable snapshot)
  → WebsiteTemplateRelease
  → render category template with catalogue + business profile data
```

- Shared design system (tokens for colour, typography, spacing, breakpoints 360 / 390 / 768 / 1024 / 1440, 12/8/4 grid).
- Category master templates (Clothing; Salon/Spa/Wellness first).
- Guided customisation stored in `WebsiteDraft.contentDocument` (**[OPEN U-11]** final option set).
- Publish creates an immutable `WebsiteVersion`; rollback creates a new draft from a version.
- Catalogue changes go live independently of website publishing.
- Growth enquiry form vs Pro live booking components; secure-link page for customer cancel/reschedule.
- Targets: WCAG 2.2 AA; LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- Template seed data is required before `GET /website` can succeed.

Design references (still valid for visual system): `docs/CONNECTIVE_CLOTHING_WEBSITE_DESIGN_SPECIFICATION_REVISED.md`, `docs/CONNECTIVE_SALON_SPA_WELLNESS_WEBSITE_DESIGN_SPECIFICATION_REVISED.md` (superseded parts listed in `APPROVED_DECISIONS.md` §2).

## 9. Mobile app (`apps/mobile`)

### 9.1 Current

- Expo SDK 58, expo-router, React Native 0.88, React 19, TypeScript. See `apps/mobile/AGENTS.md` for Expo rules.
- Routes (`src/app`):
  - `index.tsx` — reads SecureStore cookie → session → `/onboarding/status` → onboarding or dashboard.
  - `(auth)` — login, signup, verification-pending, email-verified.
  - `(onboarding)/onboarding`.
  - `(merchant)` — dashboard and nine catalogue screens.
- State: React Context only (theme, toast). `lib/api.ts` wraps fetch to `EXPO_PUBLIC_API_URL/api/v1` with the session cookie.
- Design system: `constants/theme` (brand colours `#005B4B`, `#087E67`, Mint, Off-White; Plus Jakarta Sans), UI components (`AppButton`, `AppText`, `AppInput`, `AppFormField`, `AppLogo`, …). See `apps/mobile/docs/mobile-branding.md`.

### 9.2 Planned

Screens for website setup, leads and customers, unified calendar, staff, availability, walk-ins and queue, Complete & Bill, AI Studio, integrations, analytics, notifications, settings and subscription. Shared upload hook replacing inline upload logic.

## 10. Shared contracts (`packages/contracts`)

### 10.1 Current

- `websiteContentDocumentSchema` (Zod) with section types `hero`, `featuredCollection`, `imageWithText`, `businessInfo`.
- `WEBSITE_DESIGN_OPTIONS` (seven guided choices) — defined but unused.
- Does not declare `zod` as a dependency.

### 10.2 Planned

Contracts for booking, availability, CRM, public website data and entitlements shared by API, mobile and websites.

## 11. Integrations and external services

| Service | Current | Planned |
|---|---|---|
| Cloudflare R2 | Media storage | Public delivery |
| Resend | Verification email | Transactional email where needed |
| Fast2SMS | WhatsApp OTP | Retained for OTP (**[PROPOSED P-03]**) |
| Meta WhatsApp Business Platform | — | Business notifications |
| Razorpay | Enum only | Subscription billing (**[OPEN U-05]**) |
| Google Business Profile, Instagram, GA4 | — | V1 integrations |
| AI provider | — | AI Studio (**[OPEN]** provider) |

## 12. Testing and CI

- **Current:** no tests, no CI.
- **Required:** booking correctness (overlaps, concurrency, timezone, multi-service fitting), tenant isolation, entitlement enforcement, publish/versioning, media ownership checks.
