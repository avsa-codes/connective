# Connective --- Batch 1: Website Foundation

**Status:** Implementation complete; integration testing deferred until
real template releases exist\
**Backend area:** `apps/api`

## 1. Batch objective

Establish the backend foundation for initializing and retrieving one
website per merchant organization.

The service must:

1.  Identify the organization belonging to the authenticated user.
2.  Return its website if one has already been initialized.
3.  Otherwise, find the active template for the organization's business
    category.
4.  Select the latest released version of that template.
5.  Create the `Website` and its initial `WebsiteDraft` atomically.
6.  Avoid creating duplicate websites for the same organization.

This batch does not build or render the public-facing websites.

## 2. Scope and boundaries

### Included

-   Website initialization and retrieval service
-   HTTP controller
-   Authenticated GET route
-   Registration in the V1 router
-   TypeScript/build verification

### Not included

-   Clothing or Salon/Spa/Wellness Next.js templates
-   Website design system or shared UI components
-   Final `contentDocument` configuration contract
-   Merchant customization interface
-   Website preview
-   Publishing and immutable published versions
-   Domain verification or custom-domain activation

Postman integration testing is intentionally deferred. The endpoint
requires an active template and at least one released template version
in the database. The actual templates and release records have not yet
been built.

## 3. Architecture and request flow

The endpoint is:

``` http
GET /api/v1/website
```

The request flow is:

1.  Express matches the GET route.
2.  `requireAuth` validates the Better Auth session.
3.  The authentication middleware places the session in
    `res.locals.session`.
4.  The controller reads the authenticated user's ID.
5.  The controller calls `getOrCreateWebsite(userId)`.
6.  The service finds the user's organization and checks for an existing
    website.
7.  If no website exists, the service selects the correct active
    template and latest released version.
8.  The service creates the website and initial draft in a database
    transaction.
9.  The controller returns the result.

### Separation of responsibilities

  -----------------------------------------------------------------------
  Layer                               Responsibility
  ----------------------------------- -----------------------------------
  Route                               Maps the HTTP method/path to
                                      middleware and controller

  Authentication middleware           Verifies the session and exposes it
                                      to the request pipeline

  Controller                          Coordinates request, service call
                                      and HTTP response

  Service                             Implements website
                                      initialization/retrieval business
                                      logic

  Prisma/database                     Persists records and enforces
                                      schema constraints
  -----------------------------------------------------------------------

## 4. Files added or updated

  ----------------------------------------------------------------------------------------
  File                                                 Responsibility
  ---------------------------------------------------- -----------------------------------
  `apps/api/src/services/website/website.service.ts`   Finds or creates the merchant
                                                       website and initial draft

  `apps/api/src/controllers/website.controller.ts`     Reads authenticated user ID, calls
                                                       service and returns response

  `apps/api/src/routes/v1/website.routes.ts`           Defines the authenticated website
                                                       endpoint

  `apps/api/src/routes/v1/index.ts`                    Registers the website router with
                                                       the V1 router
  ----------------------------------------------------------------------------------------

The V1 router is already mounted under `/api/v1` in
`apps/api/src/app.ts`.

## 5. Service behaviour

### 5.1 Reusable relation include

The service defines a reusable Prisma include configuration:

``` ts
const getWebsiteInclude = {
  selectedTemplateRelease: {
    include: {
      template: true,
    },
  },
  draft: true,
  domains: true,
} as const;
```

When a website is retrieved using this include, Prisma also fetches:

-   The selected `WebsiteTemplateRelease` and its related
    `WebsiteTemplate`
-   The related `WebsiteDraft`
-   Related `WebsiteDomain` records

The draft is a one-to-one relation in the current model design; domains
are a one-to-many relation.

### 5.2 Organization lookup

The service finds the organization using the authenticated user's ID:

``` ts
where: {
  ownerUserId: userId,
}
```

It selects the organization's `id`, `businessCategory`, and related
website.

The service does not trust an organization ID supplied by the mobile
client.

If no organization exists, it throws:

-   HTTP status: `404`
-   Error code: `ORGANIZATION_NOT_FOUND`

### 5.3 Existing website check

If `organization.website` already exists, the service returns it
immediately.

This prevents normal repeated calls from creating another website. The
operation is intended to behave idempotently for an organization that
already has a website.

### 5.4 Template selection

If no website exists, the service searches `WebsiteTemplate` for
templates that:

-   Match `organization.businessCategory`
-   Have status `ACTIVE`
-   Have at least one related release with status `RELEASED`

For each matching template, it includes only released releases, sorts
them by `versionNumber` descending, and takes one result. This selects
the highest-numbered released version.

The service then validates the result:

  -------------------------------------------------------------------------
  Condition                           Error code
  ----------------------------------- -------------------------------------
  No matching template with a         `WEBSITE_TEMPLATE_NOT_AVAILABLE`
  released version                    

  More than one active matching       `MULTIPLE_ACTIVE_WEBSITE_TEMPLATES`
  template                            
  -------------------------------------------------------------------------

The V1 product decision is one base template per business category. The
service deliberately does not silently choose between multiple active
templates.

### 5.5 Website and draft creation

The service creates the website and its initial draft inside
`db.$transaction()`.

The website is created with:

-   `organizationId`: the organization's ID
-   `selectedTemplateReleaseId`: the chosen release ID
-   `status`: `DRAFT`

The related draft is created as a Prisma nested write with:

-   `templateReleaseId`: the selected release ID
-   `updatedByUserId`: the authenticated user's ID
-   `contentDocument`: an initial JSON structure

Current initial JSON structure:

``` json
{
  "schemaVersion": 1,
  "appearance": {},
  "content": {},
  "sections": []
}
```

This is a temporary initialization shape, not the final website
configuration contract. The final structure must be designed against the
approved category templates and the actual catalog/business data models.

The transaction ensures that the website and its initial draft are
committed together. If creation fails, the transaction rolls back rather
than leaving a website without its initial draft.

### 5.6 Concurrent initialization and unique constraint

The database schema enforces one website per organization through the
unique `Website.organizationId` constraint.

If two requests race to create a website, one may succeed while the
other fails due to the uniqueness constraint. The current catch block
attempts to retrieve the website by `organizationId` and return it if
another request created it first.

**Known improvement before production:** The current catch block
performs this lookup after any transaction error. It should be narrowed
to the relevant Prisma unique-constraint error so unrelated database
failures are not obscured. If no existing website is found, the original
error is rethrown.

## 6. Controller and route

The controller:

1.  Reads `res.locals.session`.
2.  Passes `session.user.id` to `getOrCreateWebsite`.
3.  Returns HTTP `200` with `{ success: true, data: website }`.
4.  Forwards errors to Express error middleware using `next(error)`.

The route is:

``` ts
router.get('/website', requireAuth, getWebsiteController);
```

No request-body validator is needed for this GET endpoint because it
accepts no body or client-supplied organization identifier.

## 7. Important product and architecture decisions

1.  **One website per organization:** The organization is the
    tenant/owner boundary for its website.
2.  **Category determines the base template:** Clothing and
    Salon/Spa/Wellness use their respective category templates.
3.  **One active base template per category for V1:** Multiple matching
    active templates are treated as a configuration error.
4.  **Template and release are distinct:** `WebsiteTemplate` represents
    the template identity; `WebsiteTemplateRelease` represents a version
    of that template.
5.  **Merchant customization is not a new template release:**
    Merchant-specific configuration belongs in `WebsiteDraft`, not in a
    new release of the platform template.
6.  **Template metadata is not the rendered template implementation:**
    Database template/release records identify the available template
    version. The actual Next.js template implementation will live in
    `apps/websites`.
7.  **Initialization is separate from account onboarding:** Website
    creation is intended to happen when the merchant enters Website
    Setup, not as a hidden side effect of account onboarding.
8.  **Draft and publishing are separate concerns:** This batch creates
    an initial draft only. Publishing and immutable version snapshots
    are outside this batch.

## 8. Verification status

-   TypeScript/build check: passed with no errors after service,
    controller and route registration.
-   Postman integration test: deferred.
-   Reason for deferral: no actual category template implementations and
    released template records have been created yet. Testing successful
    initialization before those prerequisites exist would require
    artificial records that do not represent the product's real template
    setup.

Once the first real template and its release metadata are available,
test:

1.  Authenticated clothing merchant with no website.
2.  Authenticated Salon/Spa/Wellness merchant with no website.
3.  Repeated request returns the existing website without duplication.
4.  Authenticated user without an organization.
5.  Missing active/released template.
6.  Multiple active templates for the same category.
7.  Unauthenticated request.
8.  Website and initial draft are both persisted, with the expected
    template release.

## 9. Next batch

**Batch 2 --- Next.js Website Engine Foundation and Shared Design
System**

The next work begins in `apps/websites`.

The first priorities are to establish the engine foundation and shared
design system before building category templates. Shared tokens and
reusable primitives for colour, typography, spacing, layout and common
components should be established from the first template rather than
postponed until the second.

The default premium Clothing and Salon/Spa/Wellness designs will be
developed as category-specific templates. Mock data contracts must
mirror the existing Prisma domain models---especially `Product`,
`SalonService`, media and business-hours data---so later backend
integration does not require avoidable redesign.

The final `contentDocument` schema and supported customization options
should be defined against the approved template designs and their real
data requirements, rather than guessed in this foundation batch.
