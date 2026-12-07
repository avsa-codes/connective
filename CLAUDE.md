# Connective

Integrated digital business platform for local businesses — website, catalogue, booking and operations, CRM, AI marketing, integrations and analytics in one product. Service businesses (salons, spas, beauty, wellness) first; clothing/product businesses also supported. Two paid plans: **Growth** (30-day trial) and **Pro** (no trial). There is **no Free plan**.

## Read before changing architecture or product behaviour

1. [`docs/product/APPROVED_DECISIONS.md`](docs/product/APPROVED_DECISIONS.md) — approved decisions, superseded older content, proposals, unresolved decisions. **It overrides older docs.**
2. [`docs/product/PRODUCT_VISION_AND_V1.md`](docs/product/PRODUCT_VISION_AND_V1.md) — V1 scope, modules, Growth vs Pro.
3. [`docs/architecture/TECHNICAL_ARCHITECTURE.md`](docs/architecture/TECHNICAL_ARCHITECTURE.md) — current vs planned architecture.
4. [`docs/architecture/BOOKING_SYSTEM_SPECIFICATION.md`](docs/architecture/BOOKING_SYSTEM_SPECIFICATION.md) — booking engine (Pro).
5. [`docs/ROADMAP.md`](docs/ROADMAP.md) — phases, dependencies, known technical issues.

Do not resolve items marked **[OPEN]** or treat **[PROPOSED]** items as final without product-owner approval. Older docs in `docs/` (database plans, logical designs, category website specs) are historical references; check the superseded list before using them.

## Repository

npm workspaces:

| Path | Purpose | Stack |
|---|---|---|
| `apps/api` | REST API | Express 5, Prisma 7 (PostgreSQL, `@prisma/adapter-pg`), Better Auth, Zod 4, Pino, Sharp, R2 (S3 SDK), Resend, Fast2SMS |
| `apps/mobile` | Merchant app (owner only) | Expo SDK 58, expo-router, React Native, TypeScript — see `apps/mobile/AGENTS.md` |
| `apps/websites` | Public website engine | Next.js 16, Tailwind 4 (starter only so far) |
| `packages/contracts` | Shared Zod schemas/types | Zod |

Commands: API `npm run dev` / `npm run build` in `apps/api`; mobile `npx expo start`, `npx expo lint`, `npx tsc --noEmit` in `apps/mobile`; websites `npm run dev` / `npm run lint` in `apps/websites`.

## Conventions

- API layering: `routes/v1` (path + `requireAuth` + `validate(zodSchema)`) → `controllers` → `services/<domain>` → Prisma. Throw `AppError(message, status, code)`; respond `{ success: true, data }`.
- ESM with Node16 resolution in the API — use `.js` extensions in relative imports.
- Register static routes (e.g. `/reorder`) **before** parameterised routes (`/:id`).
- Mobile: Expo Router routes live only in `src/app`; reuse `components/ui` and `constants/theme`; call the API via `lib/api.ts`. Use `npx expo install` for packages.
- Shared request/response shapes belong in `packages/contracts`.
- Keep changes scoped to the requirement; no new architecture without a product requirement (modular monolith).

## Tenant isolation (mandatory)

- Every tenant-owned record has `organizationId`; every query filters by it.
- Organization identity comes from the authenticated session (`res.locals.session.user.id` → owned organization), or from the resolved website hostname on public endpoints. **Never** from client input.
- Verify that every referenced ID (media, category, service, staff, customer) belongs to the same organization.
- Subscription entitlements are enforced on the backend, not just hidden in the UI.

## Data and booking rules

- Store timestamps in UTC; display in the business timezone.
- Keep appointment, service and payment statuses separate.
- Booking reservations are transactional and must prevent double booking; booking activity is append-only.
- Published website versions are immutable; catalogue items have draft and published states.
- Do not change `apps/api/prisma/schema.prisma` or migrations without an approved data-model design.

## Testing expectations

There are currently no tests or CI. New work in booking, entitlements and tenant-scoped services must include tests for correctness and tenant isolation. Run type checks / lint for the affected workspace before declaring work done.

## Security

- Never read, print or commit `.env` files, credentials, tokens or keys.
- Validate all input with Zod at the route boundary.
- Public endpoints (enquiry, booking, secure links) need rate limiting and bot protection; secure booking links use unguessable, scoped tokens.
- Only the merchant/owner logs into the merchant app; staff have no accounts in V1.
- Follow WhatsApp opt-in and template rules; keep auth OTP separate from business notifications.

## Known issues

Audit findings are listed in [`docs/ROADMAP.md` §3](docs/ROADMAP.md#3-existing-technical-issues). Do not fix them opportunistically; they are prioritised individually.
