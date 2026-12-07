# Connective — Booking System Specification

**Status:** Approved functional baseline (2026-12-07). Technical details marked **[OPEN]** require decisions before implementation; items marked **[PROPOSED]** await confirmation.
**Entitlement:** Live booking is a **Pro** capability. Growth receives the appointment enquiry form only (§2).
**Decision references:** [`APPROVED_DECISIONS.md`](../product/APPROVED_DECISIONS.md) (D-03, D-05, D-10 – D-20, P-01, P-03, U-19 – U-27).
**Not in scope of this document:** final Prisma models. The current schema does not yet support this specification (see §16). Schema changes require separate approval.

---

## 1. Principles

- One configurable engine with **category presets** (default durations, buffers, slot intervals, terminology), not separate engines per business type.
- Simple for a solo merchant; scales to roughly 20 staff.
- Progressive disclosure: simple availability mode by default, advanced settings on demand.
- Services come from the catalogue — no duplicate service records.
- Correctness first: no double booking, full audit history, timezone safety.

## 2. Growth: appointment enquiry (not booking)

- Website form: service, name, phone, preferred date, preferred time, optional message.
- Creates or updates an enquiry in Leads & CRM. **[OPEN U-29]** de-duplication key.
- Preferred date/time are labelled as **requests**, not availability.
- No slot check, no reservation, no automatic confirmation, no `Booking` record.
- Merchant follows up and confirms manually.

## 3. Services (booking view of catalogue services)

| Field | Notes |
|---|---|
| Name, description, category, images | From catalogue |
| Price | **[OPEN U-10]** optional pricing / Contact for Price. Existing pricing types: fixed, starting-at, range |
| Duration | Required for a service to be bookable online |
| Eligible staff | Staff who can perform the service |
| Online bookable | Merchant can keep a service off the online booking flow |
| Buffer time | Optional, after (and possibly before) the service — **[OPEN]** before/after semantics |
| Add-ons / combinations | Future; design must not block them. **[OPEN U-13]** existing salon packages |

## 4. Staff management (Pro)

- Merchant creates, edits and deactivates staff profiles (name, optional photo, services offered).
- Individual working hours per weekday, breaks, days off, availability exceptions.
- Individual calendar per staff member.
- Customer chooses a staff member or **Any Available**.
- Merchant can hide staff selection; automatically hidden when there is only one staff member.
- **No staff logins, no roles, no permissions** in V1. Only the owner uses the merchant app.
- A single-person business is modelled as one staff profile (the owner) so that one engine serves both cases.
- **[OPEN]** U-08 staff limits per plan · U-18 public team display · U-20 Any Available assignment rule · U-21 overlapping appointments per staff · U-24 staff notifications.

## 5. Availability engine

### 5.1 Inputs

- Business timezone and business hours.
- Staff schedules (working hours, breaks, days off).
- Service duration, buffers and eligible staff.
- Existing appointments (non-cancelled).
- Exceptions: blocked dates, holidays, special hours, closures.
- Booking rules: slot interval, minimum advance notice, maximum booking horizon.

### 5.2 Modes

**Simple mode (default):** working days, working hours, breaks, slot interval, blocked dates. Slots generated automatically.

**Advanced mode:** per-staff schedules, holidays, special hours, closures, service-specific availability, minimum advance notice, maximum booking horizon, availability exceptions.

### 5.3 Slot calculation

Slots are **computed**, not created manually:

1. Determine the candidate staff (chosen staff, or all eligible staff for Any Available).
2. Build each staff member's free intervals for the date: schedule − breaks − exceptions − existing appointments (including buffers).
3. Generate start times on the slot interval within the free intervals where the full required duration (+ buffers) fits.
4. Apply minimum notice and maximum horizon.
5. For Any Available, a start time is available if at least one eligible staff member can take it.

**Design note:** Prefer computing availability on demand from rules plus existing appointments rather than persisting pre-generated slot rows. Persisted slots make schedule edits and multi-service fitting harder. **[OPEN]** final representation.

### 5.4 Editing availability

Changing schedules or exceptions must never silently cancel or move existing confirmed appointments. Conflicting appointments are surfaced to the merchant for action.

## 6. Multi-service appointments

Multiple services in one appointment are part of the approved baseline (D-12).

**[PROPOSED P-01]**

- Services run **sequentially**.
- Different services may be assigned to **different staff members**.
- Availability must account for the **combined** appointment: every segment must fit its staff member's free time, back to back.

Implications:

- An appointment contains ordered **service segments**, each with its own service, staff, start and end time.
- Billing, staff attribution and revenue-by-staff analytics are per segment.
- **[OPEN]** Gaps allowed between segments? Maximum services per appointment? Behaviour of Any Available per segment?

## 7. Customer online booking flow (Pro)

1. Select service or services.
2. Select preferred staff or Any Available (step hidden if disabled or single staff).
3. Select date.
4. Select available time.
5. Enter name and phone number (**[OPEN U-30]** WhatsApp opt-in capture).
6. Confirm.
7. Receive confirmation and booking reference.

- Guest booking; no mandatory customer account.
- Booking is **confirmed instantly** when the reservation succeeds (no merchant approval in V1).
- If the time is taken before confirmation, show a clear message and let the customer choose another time.
- The booking UI inherits the website's colour, font and button styles but keeps a standardised layout (from the Salon design spec, still valid).

## 8. Customer cancellation and rescheduling

- Customers cancel or reschedule through a **secure booking link** (unguessable token, scoped to one appointment).
- Subject to merchant-configured policies (e.g. cut-off before start time). **[OPEN U-19]** defaults.
- Rescheduling re-runs availability and reservation rules.
- Merchants can always cancel or reschedule from the app regardless of policy.
- Needs a customer-facing page on the website engine (not yet planned in older specs).
- **[OPEN]** Token lifetime; whether phone verification is required before changes.

## 9. Unified calendar (merchant app)

- Views: day, week, month; all-staff view; individual staff calendars.
- Shows online, walk-in and phone/manual bookings, distinguishable by source.
- Merchant actions: create booking, reschedule, cancel, check in, mark no-show, start service, complete service.
- The merchant app UI is standardised and does not inherit the public website theme.

## 10. Walk-ins and queue

**Walk-in creation** (target: a few taps, ~10 seconds):

1. Select service.
2. Select staff or Any Available.
3. Add customer details if available (optional).
4. Save.

**Lightweight queue:** customers waiting to be served. **[OPEN U-22]** Whether a queue entry is an appointment with a "waiting" state, a separate list, ordering rules, and estimated wait display.

## 11. Lifecycles

Appointment, service and payment status are **separate fields** (D-17).

### 11.1 Appointment

| State | Meaning |
|---|---|
| Pending | Reserved for a possible future approval mode. **Not used in V1.** |
| Confirmed | Reserved and confirmed (default for online, walk-in and manual) |
| Checked-in | Customer has arrived |
| Cancelled | Cancelled by customer or merchant (actor recorded in activity) |
| No-show | Customer did not arrive |

### 11.2 Service

Not started → In progress → Completed.

### 11.3 Payment

Unpaid · Partially paid · Paid · Refunded · Failed.

**[OPEN U-25]** Meaning of Refunded and Failed when payments are recorded manually at venue.
**[OPEN U-27]** Whether "completed appointment" is derived from service status.
**[OPEN]** Allowed transitions (e.g. may a No-show be reverted? may a Cancelled appointment be reinstated?).

## 12. Complete & Bill (Pro)

Lightweight closing workflow — **not** a POS or accounting system.

- Add additional services or products to the visit. **[OPEN U-14]** retail products for service businesses.
- Apply discounts. **[OPEN U-26]** meaning of "authorised".
- Record payment received: cash, UPI, card. Multiple partial payments allowed.
- Track outstanding balance.
- Attribute each service to the staff member who performed it.
- Complete the service independently of payment status.

Deferred: online deposits, prepayment, automated refunds, settlement, tax invoicing **[OPEN]** (whether GST invoices are needed).

## 13. Concurrency and double-booking prevention

Requirements (D-19):

- **Transactional reservation:** availability check and insert happen in one database transaction.
- **Database-level guarantee:** prevent overlapping non-cancelled appointment segments per staff member, e.g. a PostgreSQL exclusion constraint on (staff, time range) or row-level locking of the staff's day. **[OPEN]** final strategy.
- **Duplicate-submission protection:** idempotency key on booking creation.
- **Unique booking reference** per booking. **[OPEN U-23]** format.
- **Time:** store UTC; display in the business timezone; handle DST-free and DST zones correctly.
- **Append-only activity history:** every create, reschedule, cancel, check-in, no-show, start, complete, payment and policy-driven change recorded with actor (merchant, customer, system), timestamp and before/after values.
- **Tenant isolation:** every query scoped by organization from the authenticated session (merchant) or the resolved website (public).
- **Abuse protection:** rate limiting and bot protection on public booking endpoints.

## 14. Notifications

Via Meta WhatsApp Business Platform plus in-app notifications (D-22).

| Event | Customer | Merchant |
|---|---|---|
| Booking confirmed | WhatsApp | WhatsApp / in-app |
| Booking cancelled | WhatsApp | WhatsApp / in-app |
| Booking rescheduled | WhatsApp | WhatsApp / in-app |
| Appointment reminder | WhatsApp | — |
| New enquiry (Growth) | — | WhatsApp / in-app |

- Use approved templates and respect opt-in.
- Notifications are sent asynchronously with retry and failure recording; a failed notification never fails the booking.
- **[PROPOSED P-03]** OTP remains on Fast2SMS; business notifications on Meta; central Connective-managed sender initially.
- **[OPEN]** U-07 quotas and pricing · reminder timing · U-24 staff notifications.

## 15. CRM integration

- A confirmed booking creates or updates the business-scoped **Customer** (match key **[OPEN]**, likely phone within the organization).
- Customer history (visits, services, spend, preferred staff, no-shows, cancellations) is derived from appointments and payments.
- Growth enquiries are **Leads**, not bookings. **[PROPOSED P-02]** Growth merchants can create customers manually and convert leads.

## 16. Gap against current schema

The existing `AvailabilitySlot`, `Booking` and `BookingActivity` models were designed for the superseded "manual slots, one service, one business calendar" model:

- `AvailabilitySlot` is business-wide, manually created, with no staff link.
- `Booking` has one `serviceId` and one `availabilitySlotId`; no staff, segments, source, reference, check-in, service or payment status.
- `BookingStatus` mixes appointment and service states (`COMPLETED`).
- No Staff, staff schedule, exception, Customer, queue or bill/payment-record models.
- No exclusion constraint for overlaps.

A booking data-model design must be produced and approved before any schema change.

## 17. Open technical decisions (summary)

1. Availability representation (computed vs persisted).
2. Concurrency strategy (exclusion constraint vs locking).
3. Multi-service segment rules (gaps, limits, per-segment Any Available).
4. Any Available assignment rule.
5. Lifecycle transition rules.
6. Booking reference format.
7. Secure link token design and lifetime.
8. Queue model.
9. Buffer semantics.
10. Customer match key.
11. Reminder schedule and notification retry policy.
12. Data retention for customer booking data.
13. Category preset contents.
