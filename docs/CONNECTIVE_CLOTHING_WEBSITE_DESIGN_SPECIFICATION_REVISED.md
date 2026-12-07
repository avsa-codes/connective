# Connective --- Clothing Website Design & Functional Specification

**Document type:** Product, functionality, UX and design specification\
**Product:** Connective public merchant website engine\
**Business category:** Clothing\
**Document status:** Revised consolidated specification --- evaluation
recommendations incorporated\
**Scope:** V1 premium digital storefront\
**Audience:** Product, design, frontend, backend, mobile-app and QA
teams

------------------------------------------------------------------------

## Document purpose

This document consolidates the Clothing category workshop for Connective
and incorporates a critical independent product, technical and pricing
evaluation. It records the agreed product scope, functionality,
master-template architecture, visual direction, content standards,
customization experience, responsive requirements and additional V1
operational safeguards.

It is intended to guide later design and implementation. It is not a
claim that finished visual mockups or production implementation have
already been completed.

### Decision-status conventions

-   **Agreed:** Explicitly accepted during the workshop.
-   **Recommended specification:** A detailed proposal developed during
    the workshop and intended as the implementation baseline, subject to
    validation in actual designs and testing.
-   **Open validation:** A point that should be checked against the
    existing Prisma schema, infrastructure, final mockups, accessibility
    testing or operating costs before implementation.
-   **V1 requirement:** A capability or safeguard required for the first
    public release.
-   **Post-V1:** Deliberately deferred; not part of the first release.

------------------------------------------------------------------------

# 1. Market, Customer and Business Research

## 1.1 Target market

The Clothing master template is designed primarily for Indian clothing
retailers.

-   **Primary audience:** Small and growing boutiques.
-   **Secondary audience:** Established retailers and premium fashion
    brands.

The system must be usable by merchants with limited technical knowledge
and modest catalogues, while retaining the visual quality and structural
capability needed by larger businesses.

## 1.2 Business types to support

The same master template must accommodate:

-   Women's clothing.
-   Men's clothing.
-   Ethnic and traditional wear.
-   Western and contemporary fashion.
-   Multi-brand clothing stores.
-   Premium designer boutiques.
-   Budget and everyday fashion retailers.

These are business and catalogue variations, not reasons to create
separate master templates in V1.

## 1.3 Selling models

The storefront must support merchants whose customer interactions happen
through:

1.  Catalogue browsing followed by WhatsApp enquiry.
2.  Catalogue browsing followed by a website enquiry form.
3.  Catalogue browsing followed by a store visit or appointment request.
4.  A hybrid of these pathways.

Connective is not building a transactional ecommerce platform in this V1
scope.

## 1.4 Customer needs and shopping behaviour

The storefront should support a customer journey that may include:

1.  Discovering the business.
2.  Exploring categories and curated collections.
3.  Searching and filtering products.
4.  Evaluating a product through images, video, fabric, fit, size and
    care information.
5.  Building confidence through business information, policies and
    authentic social proof.
6.  Contacting the merchant, submitting an enquiry or requesting a store
    visit.

Not every customer follows every step in the same order.

Important design implications:

-   Category and collection navigation are important discovery routes.
-   Product photography and detailed product information help compensate
    for the inability to physically inspect clothing online.
-   Size guides, measurements and fit descriptions help customers assess
    suitability.
-   WhatsApp and Instagram are important customer contact and discovery
    pathways for Indian merchants.
-   Clear business identity, contact details, location and
    merchant-provided policies help establish trust.
-   The website must remain usable for a small catalogue and for
    merchants with limited photography.

## 1.5 Merchant profiles

The template should serve three broad merchant maturity levels:

  ---------------------------------------------------------------------
  Merchant profile                   Typical needs
  ---------------------------------- ----------------------------------
  Local boutique                     Simple catalogue, clear contact
                                     pathways, basic business
                                     information and easy setup

  Growing retailer                   More products, categories,
                                     collections, search, filters and
                                     stronger brand presentation

  Established or premium brand       Rich imagery, editorial
                                     storytelling, larger catalogues,
                                     detailed product information and
                                     polished presentation
  ---------------------------------------------------------------------

## 1.6 Core design and product principle

**Boutique-first, premium-design.**

Build for boutique-level operations and ease of use, but make the public
website feel like a premium fashion-brand experience regardless of
merchant size.

The underlying system should scale upward without making merchant
operations unnecessarily complicated.

------------------------------------------------------------------------

# 2. Competitor and Design Benchmarking

The initial benchmark examined the public website structures and
available product/collection experiences of the following examples:

-   **Label Orenda:** Brand storytelling, curated collections, product
    information, size and care details, Instagram, FAQs and policies.
-   **Label Thea:** Brand story, collections, customer testimonials,
    style content, product galleries, detailed sizing and
    delivery/return information.
-   **MOHA India:** Premium ethnic menswear, named collections,
    craftsmanship storytelling, reviews, custom-order enquiry and
    store/contact information.
-   **Ogura:** Marketplace and merchant onboarding experience; useful as
    context for independent Indian boutique merchants, but not a model
    to copy for an individual merchant storefront.

## 2.1 Benchmark findings

### Brand and homepage presentation

Useful patterns included:

-   Editorial brand identity.
-   Campaign and collection-led presentation.
-   Brand or craftsmanship storytelling.
-   Carefully selected featured products.
-   Customer testimonials.
-   Instagram and social content.
-   FAQs, policies and contact information.

### Product and collection experience

Useful patterns included:

-   Multiple product images.
-   Clear product descriptions.
-   Size selection and size charts.
-   Fabric, fit and care details.
-   Delivery and return information where supplied by the merchant.
-   Related products.
-   Collection-specific banners and descriptions.
-   Product availability and price filtering.

### Opportunities for Connective

Connective should combine:

-   Strong editorial identity.
-   Collection-led shopping.
-   Detailed product pages.
-   Fit and size confidence.
-   Trust and contact information.
-   Social commerce pathways.
-   A simple merchant management experience.

Avoid unnecessary repetition of the same products or promotional content
across the homepage.

## 2.2 Preliminary homepage pattern from benchmarking

A possible section library includes:

-   Announcement bar.
-   Header and navigation.
-   Hero or campaign.
-   Shop by category.
-   Featured collections.
-   New arrivals or featured products.
-   Brand story or craftsmanship.
-   Lookbook or editorial content.
-   Testimonials.
-   Instagram gallery.
-   FAQs or policies.
-   Store/contact information.
-   Footer.

This is a library of available sections, not a mandatory fixed sequence.

## 2.3 Benchmark limitations

The initial benchmark was primarily a page-structure and functionality
audit. It was not a full pixel-level visual audit of every site at every
breakpoint. The MOHA page had limited readable page content during
inspection. Exact competitor font choices, colour values and responsive
breakpoints were therefore not established from this benchmark.

------------------------------------------------------------------------

# 3. Website Functionality Specification

## 3.1 Product definition and scope

**Agreed:** Connective clothing websites are premium digital
storefronts, not full ecommerce platforms.

The website helps customers:

-   Discover the business.
-   Browse products.
-   Explore categories and collections.
-   Search, filter and sort.
-   Inspect product details and media.
-   Build confidence in the business.
-   Contact the merchant through WhatsApp or forms.
-   Request a store visit or appointment.

The merchant manages products and website content through the Connective
app. Enquiries submitted through website forms flow into the merchant's
existing Connective Lead CRM.

## 3.2 Explicitly excluded from V1

Connective will not build the following customer transaction systems as
part of the Clothing website:

-   Shopping cart.
-   Checkout.
-   Online payment processing.
-   Order creation and management.
-   Fulfilment and shipping operations.
-   Order tracking and customer order history.
-   Customer accounts and login.
-   Customer wishlist accounts.
-   A separate ecommerce operations backend.

The intention is not to recreate a full ecommerce platform inside
Connective.

## 3.3 Subscription philosophy

**Agreed product direction:** Design one complete core product
experience. Free, Growth and Pro should use the same underlying Clothing
template and core functionality wherever practical. Subscription
differences should primarily be expressed through usage limits,
capacity, credits and business-service entitlements---not three separate
website products.

The current pricing concept shown in the Connective plan image is:

  Plan              Price shown      Product capacity shown
  -------------- -------------- ---------------------------
  Free Forever         ₹0/month           Up to 50 products
  Growth           ₹1,999/month          Up to 500 products
  Pro              ₹3,999/month   Higher catalogue capacity

These are the current proposed plan values, not a final unit-economics
approval. An independent evaluation suggested 25 / 250 / 1,000+
products, but did not provide customer-distribution or cost evidence
sufficient to justify replacing the current 50 / 500 / higher-capacity
proposal. Therefore, retain the current figures as the working proposal
until merchant research and cost modelling validate or change them.

Potentially metered resources include:

-   Product count and active catalogue capacity.
-   Media storage.
-   Image processing and transformation.
-   Video storage, duration and delivery.
-   AI text-generation credits.
-   AI image-generation and editing credits.
-   Campaign-generation credits.
-   Lead follow-up or other CRM usage, where applicable.

**V1 commercial safeguard:** Do not launch paid or free plans with
undefined "limited", "higher" or "unlimited" usage language. Each
metered resource must have a documented allowance, reset period,
overage/upgrade behaviour and user-facing usage indicator before the
plan is sold.

AI credits must reflect the relative cost of different operations. Text
generation, image generation, image editing and campaign creation should
not automatically consume an identical number of credits. Exact credit
quantities remain open until provider costs and expected usage are
modelled. Avoid promising literally unlimited expensive AI operations;
use a clearly stated high allowance or fair-use cap.

Media allowances must be defined separately from product count. A
product limit alone does not control storage or bandwidth if each
product can contain many large images or videos.

Enforce subscription entitlements on the backend. Do not rely on
client-side controls. The same template and renderer should serve all
plans, with server-authoritative checks for limits and feature access.

## 3.3.1 Pricing-plan alignment requirements

The current plan image includes the following broad promises:

-   **Free:** Business website with Connective branding, up to 50
    products, basic lead management, limited AI credits, enquiry capture
    and WhatsApp click-to-chat.
-   **Growth:** Branded business website with domain, up to 500
    products, advanced lead management and follow-ups, analytics, social
    media and marketing tools, higher AI credits.
-   **Pro:** Higher catalogue capacity, call recording and attachment to
    leads, more AI credits, premium usage and higher limits.

The following alignment rules apply to the Clothing website:

1.  Enquiry capture and WhatsApp click-to-chat are core conversion
    pathways and should remain available on Free.
2.  Product catalogue, product detail, collection browsing and the
    essential public storefront should not be split into different
    template systems by plan.
3.  The V1 domain implementation is Connective-managed subdomains only.
    Do not advertise custom-domain support as an available Growth or Pro
    capability until custom-domain verification, DNS guidance, SSL,
    routing and support operations are implemented and tested.
4.  "Branded business website with domain" must be clarified in plan
    copy. For V1, all plans use a Connective subdomain; Growth/Pro may
    receive reduced or removed Connective branding only if that
    entitlement is deliberately implemented.
5.  "Record and attach calls to leads" is not a Clothing website
    feature. It is a separate CRM/telephony product decision and must
    not be treated as implemented merely because it appears in the Pro
    plan image.
6.  Analytics are viewed in the Connective app, not on the public
    storefront. Plan entitlements for analytics belong to the app's
    analytics specification.
7.  Social media and marketing tools are broader Connective app
    capabilities. The Clothing website may expose merchant social links
    and approved content showcases, but does not itself implement a
    social media management suite.

## 3.4 Public website functionality modules

The agreed public storefront scope contains nine major modules. The
original ten-module inventory was corrected: analytics is an app
capability, and SEO is handled by Connective's underlying website engine
rather than being a merchant-facing website feature.

  ---------------------------------------------------------------------
                           \# Public website       Scope
                              module               
  --------------------------- -------------------- --------------------
                            1 Product catalogue    Product data and
                              and management       presentation;
                                                   merchant management
                                                   occurs in the app

                            2 Collections and      Category hierarchy
                              categories           and curated
                                                   collections

                            3 Search, filtering    Product discovery
                              and sorting          

                            4 Product details and  Product information,
                              media                images, video,
                                                   variants and size
                                                   information

                            5 Enquiries and lead   Product/general
                              capture              enquiries and visit
                                                   requests

                            6 WhatsApp and         Direct external
                              Instagram            contact and social
                              integration          profile links

                            7 Homepage and brand   Campaigns, brand
                              storytelling         content and
                                                   configurable
                                                   homepage sections

                            8 Store information    Business details,
                              and trust            contact, location,
                                                   FAQs and
                                                   merchant-provided
                                                   policies

                            9 Social proof and     Testimonials,
                              customer engagement  customer photos/UGC
                                                   and optional
                                                   Instagram gallery
  ---------------------------------------------------------------------

The earlier estimate was approximately 63 capabilities across ten
planning modules. After clarification, analytics and SEO are not public
website modules. The exact number of individual capabilities is not a
fixed acceptance criterion; the nine modules above define the agreed
scope.

## 3.5 Module 1 --- Product catalogue and product management

### Customer-facing capabilities

-   Browse published products.
-   See product names, prices and product images.
-   See sale prices where applicable.
-   See product colours and available sizes.
-   Open product detail pages.
-   See merchant-managed availability status.
-   Navigate from products to categories and collections.

### Merchant-facing management in Connective app

-   Create, edit and publish products.
-   Enter product name, description, price and optional MRP.
-   Assign a primary category and collections.
-   Add product variants.
-   Add category-aware product attributes.
-   Upload multiple images and videos.
-   Manage availability.
-   Save products as drafts or unpublish them.
-   Organise product display order where supported.

### Agreed product decisions

**Variants:** Support advanced variant combinations, such as Black /
Medium and Blue / Large, with their own images, prices and availability
where required.

**Availability:** Merchant-managed statuses. This is not full inventory
management. Example statuses include Available, Out of Stock, Made to
Order and Enquire for Availability.

**Attributes:** Category-aware fields plus merchant-defined custom
attributes. A saree, kurta and men's shirt should not be forced to use
identical product fields.

### Product information groups

  ---------------------------------------------------------------------
  Group                              Example fields
  ---------------------------------- ----------------------------------
  Basic                              Name, description, price,
                                     SKU/internal reference

  Classification                     Primary category, collections,
                                     gender, occasion

  Variants                           Size, colour and other variant
                                     options

  Attributes                         Fabric, fit, pattern, care, style
                                     and other applicable details
  ---------------------------------------------------------------------

### Backend and cost considerations

-   Products belong to the merchant's organisation.
-   Product variants and attributes must be structured.
-   Product media records must support images and videos.
-   Publication and availability state must be respected by public
    queries.
-   Text and attributes are relatively inexpensive; image/video storage,
    processing, CDN delivery and bandwidth have operating costs.
-   Media allowances should be considered in subscription economics.

The actual product model and fields must be checked against Connective's
existing Prisma schema before finalising API contracts. Do not create a
duplicate product database in the website engine.

### V1 size and variant presentation requirements

The product experience must support merchant-entered size information
without pretending that all clothing categories share one sizing
standard.

-   A product may have size variants such as XS, S, M, L, XL or
    merchant- defined labels.
-   A product may include a size guide with a merchant-defined set of
    measurements and units (cm or inches).
-   The guide must allow rows by size and measurement columns
    appropriate to the garment, such as chest, waist, hip, shoulder or
    length.
-   Do not hard-code one universal Indian size-to-measurement
    conversion. Sizing differs by garment type, brand and fit.
-   Where a merchant has not supplied measurements, do not invent them.
    The storefront may show a simple size list without a measurement
    chart.
-   V1 does not need a complex fit-recommendation engine or
    body-measurement calculator.

### V1 media processing and limits

Media is a material operating-cost and performance concern, not merely a
visual-design detail.

V1 requirements:

-   Accept supported image formats and validate file type and size.
-   Generate responsive derivatives rather than serving original
    high-resolution uploads to every device.
-   Convert or deliver modern formats such as WebP/AVIF where supported.
-   Preserve the original asset only where operationally necessary.
-   Generate thumbnails and appropriately sized product/hero variants.
-   Store dimensions and metadata so layout space can be reserved.
-   Apply per-file upload limits and per-plan storage allowances.
-   Show merchants their storage usage and explain what happens when
    they reach a limit.
-   Use a poster image for video and defer video loading until needed.
-   Do not autoplay product video with sound.
-   Set a V1 video duration/file-size policy after testing actual
    delivery costs; do not permit unbounded video uploads.
-   Track storage and delivery usage per organisation for billing and
    operational monitoring.

Exact storage quotas, image limits, video duration and overage policy
remain open until infrastructure and cost modelling are complete.

## 3.6 Module 2 --- Collections and categories

### Agreed decisions

1.  Support flexible nested categories.
2.  **V1:** Support manual collections. **Post-V1:** Consider simple
    rule-based collections after observing merchant demand.
3.  A product has one primary category but may belong to multiple
    collections.

### Categories

Categories describe what a product is.

Examples:

-   Women's Wear.
-   Men's Wear.
-   Ethnic Wear.
-   Western Wear.
-   Kurtas.
-   Sarees.
-   Shirts.
-   Accessories.

Nested example:

`Women's Wear → Ethnic Wear → Kurtas`

Merchants should not be forced to create a deep hierarchy.

### Collections

Collections group products around a theme, season, campaign or
merchandising idea.

Examples:

-   New Arrivals.
-   Festive Edit.
-   Summer Collection.
-   Linen Collection.
-   Wedding Wear.
-   Everyday Essentials.
-   Bestsellers.

A product can belong to several collections while retaining one primary
category.

### Customer-facing capabilities

-   Browse categories and subcategories.
-   Browse curated collections.
-   See collection images and descriptions.
-   Filter and sort within category or collection pages.
-   Navigate to product details.

### Merchant capabilities

-   Create and manage categories.
-   Create parent and child categories.
-   Create manual collections.
-   Add collection cover images and descriptions.
-   Assign multiple products to collections.
-   Reorder products in manual collections.
-   Publish, hide or archive categories and collections.
-   Choose which categories appear in navigation.
-   Feature selected collections on the homepage.

### Collection types and V1 boundary

-   **Manual --- V1:** Merchant selects products individually, orders
    them and publishes the collection.
-   **Simple rule-based --- Post-V1:** Potential future support for
    basic rules such as tags or attributes. Do not build an automated
    merchandising/query engine for the first release.

Manual collections are sufficient for launch and avoid introducing
additional rule evaluation, preview, debugging and query-complexity
requirements before customer demand is established.

### Backend requirements

Separate category and collection concepts. Support category hierarchy,
product-to-collection many-to-many membership, display ordering,
publication status, media and optional simple collection rules.

## 3.7 Module 3 --- Search, filtering and sorting

Recommended V1 capabilities:

1.  Product search by name, description, category, attributes and
    collection.
2.  Category filters.
3.  Attribute filters such as size, colour, fabric, fit and occasion
    where applicable.
4.  Price-range filtering.
5.  Sorting by Featured, Newest, Price Low to High and Price High to
    Low.
6.  Search suggestions and matching products.

Filters should adapt to the category and available product data. Do not
display filters for attributes that have no relevant values in the
current catalogue.

### V1 search behaviour and future language support

V1 should use PostgreSQL-backed search and filtering. Do not introduce
an external search service or phonetic/transliteration engine before
usage demonstrates the need.

V1 search should cover product name, description, category, collection
and searchable product attributes. Include category-aware filters, price
range and the agreed sorting options. Search should handle
case-insensitive matching and sensible partial text matching where
practical.

Hindi-English transliteration and phonetic matching (for example,
variations such as "kurti" and "kurta") are recognised opportunities,
but are **Post-V1 enhancements** unless early merchant/customer testing
shows they are essential for launch. Record anonymised search terms and
zero-result searches, subject to the privacy policy, so later decisions
are evidence-led.

### Technical recommendation

Start with database-backed search using PostgreSQL rather than paying
for a separate search platform. Consider more sophisticated typo
tolerance and ranking only if catalogue size and usage justify it.

Requirements include query parameters, organisation isolation,
filtering, sorting, pagination, result counts and exclusion of
unpublished products.

## 3.8 Module 4 --- Product details and media

Product detail pages should help customers evaluate clothing without
physically inspecting it.

Expected capabilities:

-   Product image gallery.
-   Product video.
-   Product name, price and optional MRP.
-   Product description.
-   Variant selection.
-   Availability information.
-   Fabric, fit, pattern, occasion and other attributes.
-   Size guides and measurements.
-   Care information.
-   Related products or products from the same collection.
-   WhatsApp and enquiry actions carrying product context.

Selecting a colour may change the displayed image. Selecting a size may
show its availability.

Support image-only products as well as products with multiple images and
videos.

Video requirements include user-controlled playback, no autoplay with
sound, poster images and mobile-friendly controls.

## 3.9 Module 5 --- Enquiries and lead capture

Public forms should support:

-   General enquiry.
-   Product enquiry.
-   Store visit request.
-   Appointment request.

Possible fields include name, mobile number, email where appropriate,
message, product context and preferred visit date/time.

Submissions must flow into the merchant's existing Connective Lead CRM.
Do not create a separate website lead-management backend.

Forms need validation, loading, success and error states. Protect
submissions against spam and abuse.

## 3.10 Module 6 --- WhatsApp and Instagram

### WhatsApp

-   Button opens the merchant's configured WhatsApp number.
-   Product enquiry can prepopulate a message with product name or
    reference.
-   Customer remains in control of sending the message.
-   A click does not mean the conversation was sent or completed.
-   Do not assume Connective can automatically capture WhatsApp
    conversation content or outcomes.

### Instagram

V1 should support a merchant's Instagram profile link and, where useful,
a manually managed visual showcase using merchant-selected images or
existing catalogue media. Do not depend on a live Instagram feed API
integration for launch. This avoids platform permissions, API changes,
availability and reliability becoming critical dependencies for the
public website.

A live feed integration can be reconsidered post-launch if merchants
demonstrate demand and the API/compliance requirements are acceptable.

-   Button or link redirects to the merchant's Instagram profile.
-   Optional selected Instagram content can appear in a gallery.
-   A manually managed gallery should remain available if an API
    integration is unavailable or unsuitable.

## 3.11 Module 7 --- Homepage and brand storytelling

The homepage uses a library of approved sections. It is not a rigid,
mandatory sequence.

Possible sections:

-   Announcement bar.
-   Header and navigation.
-   Hero/campaign banner.
-   Shop by category.
-   Featured collections.
-   New arrivals.
-   Featured products.
-   Brand story/craftsmanship.
-   Editorial lookbook.
-   Testimonials.
-   Instagram gallery.
-   Optional newsletter/enquiry section.
-   Store information.
-   Footer.

The homepage should be configurable for different merchant needs. Small
boutiques should not be forced to display empty or irrelevant sections.

## 3.12 Module 8 --- Store information and trust

Public content may include:

-   Business name and description.
-   Store address and location.
-   Contact details.
-   Opening hours.
-   FAQs.
-   Merchant-provided shipping information where applicable.
-   Merchant-provided return and exchange policies.
-   Privacy information and other relevant policies.

Connective and AI must not invent unsupported business promises or
policy terms.

## 3.13 Module 9 --- Social proof and customer engagement

Social proof remains in scope.

Supported capabilities:

-   Merchant-approved testimonials.
-   Customer photographs and user-generated content, with permission.
-   Customer feedback and ratings where supported by the merchant's
    data.
-   Optional Instagram gallery.
-   Links to social profiles.

Do not build a separate customer-review platform or customer login
system in V1. Do not fabricate reviews, customer identities or
testimonials.

Customer enquiries, WhatsApp and visit requests are already covered in
their respective modules; do not count them twice as separate
social-proof capabilities.

### V1 social-proof boundary

V1 may display merchant-supplied testimonials and customer photographs
where the merchant has permission to use them. Do not build a separate
customer review submission, ratings moderation or verified-purchase
review database for the first release. Those systems require abuse
handling, moderation, customer identity and additional operational work.
Reconsider them when there is evidence of demand.

## 3.14 Analytics --- Connective app, not public website

**Agreed distinction:** Analytics is a separate screen in the Connective
mobile app. It is not a public website functionality or a dashboard
displayed to website visitors.

Connective collects website events and presents merchant analytics in
the app. Possible metrics include:

-   Website visitors.
-   Product views.
-   Collection views.
-   Enquiries.
-   WhatsApp clicks.
-   Traffic sources.
-   Popular products.
-   Device breakdown.
-   Enquiry conversion.

Exact event definitions, privacy requirements, retention and analytics
implementation require a separate analytics specification.

## 3.15 SEO --- Connective engine responsibility

SEO is handled by Connective's underlying website architecture. It is
not a separate public website feature or a technical SEO control panel
that the merchant must operate.

The engine should implement appropriate:

-   Page titles and metadata.
-   Search-friendly URLs.
-   Sitemap.
-   Robots directives.
-   Structured data where appropriate.
-   Image alternative text support.
-   Social-sharing metadata.
-   Technical indexing and performance foundations.

Merchants may supply factual business and page content, but Connective
handles the technical implementation. Search ranking cannot be
guaranteed.

------------------------------------------------------------------------

# 4. Master Template Architecture

## 4.1 One master template

**Agreed architecture:** One Clothing master template, not separate
templates for saree boutiques, men's stores, western wear and premium
brands.

The same template should support different merchant identities through
structured data, content and controlled presentation variations.

## 4.2 Page architecture

  -----------------------------------------------------------------------
  Page                    Priority                Purpose
  ----------------------- ----------------------- -----------------------
  Homepage                Essential               Brand introduction and
                                                  discovery

  Shop all                Essential               Full product catalogue

  Category                Essential               Products in a category

  Subcategory             As needed               Products in a child
                                                  category

  Collection              Essential               Curated products

  Product detail          Essential               Individual product
                                                  information and media

  Search results          Essential               Matching products

  About                   Recommended             Brand story

  Contact / Visit         Essential               Contact and visit
                                                  request

  FAQ                     Optional                Common questions

  Policies                Recommended             Merchant-provided
                                                  policies
  -----------------------------------------------------------------------

There are no cart, checkout, customer login or order-history pages.

## 4.3 Homepage architecture

The homepage is assembled from approved sections. The following is a
section library, not a compulsory order:

1.  Announcement bar.
2.  Header/navigation.
3.  Hero/campaign.
4.  Shop by category.
5.  Featured collections.
6.  New arrivals.
7.  Featured products.
8.  Brand story.
9.  Editorial/lookbook.
10. Testimonials.
11. Instagram gallery.
12. Optional enquiry/newsletter section.
13. Store information.
14. Footer.

## 4.4 Shop, category and collection page structure

Common page composition:

1.  Breadcrumbs.
2.  Page title.
3.  Optional description or banner.
4.  Product count.
5.  Filters and sorting.
6.  Product grid.
7.  Pagination or load more.
8.  Optional related collections.

Page differences:

-   Shop all: all published products.
-   Category: products assigned to that category.
-   Subcategory: products assigned to that child category.
-   Collection: manually selected or rule-matched products.
-   Search results: matching products.

## 4.5 Product detail page structure

Proposed structure:

-   Breadcrumbs.
-   Product media gallery.
-   Product name and price.
-   Colour and size selection.
-   Availability.
-   WhatsApp and enquiry actions.
-   Product description and attributes.
-   Size guide and measurements.
-   Care information.
-   Related products or collection.

Desktop may use a two-column layout with media on the left and
information on the right. Mobile stacks media first, followed by product
information and actions.

## 4.6 Global header and navigation

Supports:

-   Merchant logo.
-   Primary navigation.
-   Shop dropdown or mega menu.
-   Collection links.
-   Search.
-   Instagram link.
-   WhatsApp action where appropriate.
-   Optional announcement bar.

Mobile uses a compact header and drawer navigation with expandable
categories.

## 4.7 Footer

Configurable content groups:

-   Brand logo and description.
-   Shop categories.
-   Collections.
-   About and contact.
-   Policies and FAQs.
-   Store address and hours.
-   WhatsApp and Instagram.
-   Copyright and Connective attribution.

## 4.8 Reusable component architecture

Component groups:

  Group          Components
  -------------- -----------------------------------------------------
  Navigation     Header, mega menu, mobile drawer, footer
  Product        Product card, grid, price display, variant selector
  Discovery      Search, filters, sorting, breadcrumbs
  Media          Image gallery, video player, campaign banner
  Content        Text block, image-text section, brand story
  Social proof   Testimonial card, customer gallery, Instagram grid
  Conversion     Enquiry form, WhatsApp CTA, visit request
  Layout         Container, section wrapper, responsive grid

Components should be reused across pages to reduce duplication and
maintain consistency.

## 4.9 Template customization architecture

The template uses approved configurations and variations rather than
arbitrary design freedom.

Merchant choices are described in Section 10.

## 4.10 Rendering architecture

Proposed rendering flow:

`Incoming hostname → WebsiteDomain resolution → Website → organization identity → current published WebsiteVersion → selected template release → merchant content/configuration → page and component rendering`

Important principles:

-   One Clothing template implementation.
-   Merchant data stays separate from template code.
-   Published configuration is the public rendering source.
-   Draft and published versions remain separate.
-   The resolver identifies the website and organisation; separate data
    services fetch page/catalogue data.
-   The client must not be trusted to supply an arbitrary organisation
    ID.
-   SEO and technical performance are handled by the engine.
-   Analytics events are collected for the Connective app, not displayed
    on the public website.

This aligns with the existing Website, WebsiteDraft, WebsiteVersion,
WebsiteTemplateRelease and WebsiteDomain model concepts.

------------------------------------------------------------------------

# 5. Colour Identity

## 5.1 Visual direction

**Recommended direction:** Premium editorial, restrained and
photography-led.

The website should use a warm neutral foundation rather than a highly
colourful interface. Product photography should provide most of the
visual richness.

## 5.2 Proposed default palette

  ------------------------------------------------------------------------
  Role               Colour            Hex               Use
  ------------------ ----------------- ----------------- -----------------
  Main background    Warm Ivory        `#F7F5F1`         Main page
                                                         background

  Elevated surface   White             `#FFFFFF`         Cards and
                                                         surfaces

  Primary text       Warm Charcoal     `#24211F`         Headings and
                                                         primary text

  Body text          Soft Charcoal     `#554F49`         Body copy

  Alternate          Linen             `#EEE9E2`         Alternate
  background                                             sections

  Borders/dividers   Warm Stone        `#DDD6CD`         Subtle separation

  Secondary          Muted Taupe       `#756D65`         Supporting
  text/icons                                             information

  Default accent     Muted Oxblood     `#702C3B`         Buttons and key
                                                         accents
  ------------------------------------------------------------------------

## 5.3 Colour application

-   Main background: Warm Ivory.
-   Product cards: White or transparent.
-   Text: Warm Charcoal and Soft Charcoal.
-   Alternate sections: Linen.
-   Borders: Warm Stone.
-   Accent actions: Muted Oxblood.
-   Buttons: accent background with suitable contrasting text.
-   Footer: charcoal or merchant-configurable dark section.

Indicative distribution: 60% Warm Ivory, 20% White, 12% Charcoal and 8%
accent. This is visual guidance, not a rigid measurement.

## 5.4 Merchant palette personalisation

Merchants should select a complete curated palette rather than
individually adjusting every colour.

Possible preset directions include:

-   Classic Ivory.
-   Modern Black.
-   Natural Earth.
-   Burgundy Elegance.
-   Minimal White.

The default Clothing palette remains Warm Ivory, Charcoal and Oxblood.
Other presets are proposed options, not separately approved final colour
systems.

Connective should derive supporting colours and validate contrast. Do
not permit arbitrary combinations that damage readability.

## 5.5 Accessibility

Target WCAG 2.2 AA contrast:

-   Normal text: at least 4.5:1.
-   Large text: at least 3:1.
-   Colour must not be the only means of communicating status or
    meaning.

------------------------------------------------------------------------

# 6. Typography

## 6.1 Typography direction

Editorial, elegant and modern.

Use a two-font system:

-   Serif for fashion identity and editorial headings.
-   Sans-serif for interface elements and readable product information.

## 6.2 Recommended default pairing

  -----------------------------------------------------------------------
  Role                    Font                    Use
  ----------------------- ----------------------- -----------------------
  Display/headings        Cormorant Garamond      Hero, page and section
                                                  headings, editorial
                                                  titles

  Interface/body          DM Sans                 Navigation,
                                                  descriptions, product
                                                  information, prices,
                                                  forms and buttons
  -----------------------------------------------------------------------

These were selected as the recommended default pairing. Confirm final
webfont files, licensing and regional glyph coverage before production.

## 6.3 Proposed type scale

  Element                Desktop   Mobile Weight
  -------------------- --------- -------- -----------
  Hero heading              64px     40px Serif 400
  Page heading              48px     34px Serif 400
  Section heading           36px     28px Serif 400
  Collection heading        30px     25px Serif 400
  Product name              16px     15px Sans 500
  Product price             15px     14px Sans 500
  Body                      16px     15px Sans 400
  Navigation                13px     14px Sans 500
  Button                    13px     13px Sans 600
  Small label               12px     12px Sans 500

Final sizes and line heights must be validated in actual designs.

## 6.4 Usage rules

-   Use serif for prominent editorial headings.
-   Avoid excessive boldness.
-   Use italic selectively.
-   Use sans-serif for product information and interface controls.
-   Maintain comfortable line spacing.
-   Keep product names and prices easy to scan.
-   Avoid excessive uppercase navigation and button text.

## 6.5 Merchant font choices

Merchants should choose a font style preset, not configure every
typographic property.

Proposed choices:

-   Elegant.
-   Modern.
-   Editorial.
-   Classic.

Connective maps each choice to an approved font pairing and type scale.
No arbitrary font uploads in V1.

Regional-language content requires appropriate fallback fonts and glyph
coverage.

------------------------------------------------------------------------

# 7. Layout Composition

## 7.1 Layout philosophy

Combine:

-   Editorial composition for brand storytelling, campaigns and
    lookbooks.
-   Structured catalogue composition for shop, category, collection and
    product pages.

Avoid making every homepage section a uniform grid.

## 7.2 Content width and margins

  Property                      Desktop        Tablet   Mobile
  ------------------------ ------------ ------------- --------
  Maximum content width          1440px          100%     100%
  Horizontal padding               64px          32px     18px
  Minimum mobile padding            ---           ---     16px
  Editorial text width       600--720px   About 600px     100%

Large editorial images may extend beyond the standard container.
Ordinary text and product grids should retain consistent alignment.

## 7.3 Grid system

  Device            Grid columns    Gap
  --------------- -------------- ------
  Large desktop               12   24px
  Desktop                     12   20px
  Tablet                       8   18px
  Mobile                       4   12px

Product grid recommendations:

-   Desktop: four columns by default; three for larger imagery.
-   Tablet: two or three columns depending on available width.
-   Mobile: two columns.
-   One-column product presentation is reserved for selected editorial
    layouts.

## 7.4 Spacing system

Base spacing unit: 4px.

  Token     Value
  ------- -------
  XS          4px
  S           8px
  M          12px
  L          16px
  XL         24px
  2XL        32px
  3XL        48px
  4XL        64px
  5XL        96px
  6XL       120px

Suggested vertical section spacing:

  Section             Desktop     Mobile
  -------------- ------------ ----------
  Standard           80--96px   48--56px
  Editorial        100--120px   56--72px
  Product grid       64--80px   40--48px
  Compact            40--48px       32px

## 7.5 Image proportions

  Ratio   Use
  ------- ---------------------------------
  3:4     Default product photography
  4:3     Lifestyle and editorial content
  1:1     Flat lays and accessories
  16:9    Campaign banners

Product gallery should support original ratios or controlled
presentation. Do not crop important garment details merely to force an
image into a box.

## 7.6 Homepage composition

Supported variations:

  Section              Layout options
  -------------------- ---------------------------------------------
  Hero                 Full-width, split-screen, centred editorial
  Category discovery   3-card, 4-card, asymmetric
  Collections          Horizontal slider, large editorial cards
  Featured products    3-column or 4-column grid
  Brand story          Image-left/text-right or reverse
  Lookbook             Full-width image or staggered grid
  Testimonials         Featured quote or multi-card
  Instagram            3--6 column image grid

## 7.7 Product detail composition

Desktop:

-   Media approximately 55--60% of available width.
-   Information approximately 40--45%.
-   Sticky information panel where appropriate.

Mobile:

-   Media first.
-   Product information below.
-   Touch-friendly variant controls.
-   Prominent enquiry actions.
-   No horizontal scrolling.

## 7.8 Navigation composition

Desktop: horizontal header, logo, primary navigation, search and
contact/social actions.

Mobile: compact header, menu drawer, expandable categories and
accessible search. Avoid too many icons in the mobile header.

## 7.9 Responsive breakpoints

Proposed breakpoints:

-   Small mobile: 360--389px.
-   Standard mobile: 390--767px.
-   Tablet: 768--1023px.
-   Desktop: 1024--1439px.
-   Large desktop: 1440px and above.

These are starting points, not rigid device definitions.

------------------------------------------------------------------------

# 8. Component Appearance

## 8.1 Header and navigation

Desktop:

-   Height approximately 76--88px.
-   Logo left-aligned.
-   Navigation central or alongside utility actions.
-   Search icon or expandable search.
-   Optional WhatsApp action.
-   Ivory or white background.
-   Optional subtle bottom border.
-   Static or sticky behaviour.

Mobile:

-   Height approximately 60--68px.
-   Logo and menu control.
-   Drawer or full-screen navigation.
-   Expandable nested categories.
-   Accessible search.

## 8.2 Product cards

Recommended default:

-   3:4 image ratio.
-   0--4px image corners.
-   Transparent or white background.
-   No border by default.
-   No shadow by default.
-   Product name 14--16px.
-   Price 14--15px.
-   8--12px card information spacing.

Content may include image, badge, name, price, MRP/discount, colour
indicators and availability.

Interactions may include a secondary image on hover, variation preview
and product-detail navigation.

## 8.3 Buttons

  Property             Primary            Secondary
  -------------------- ------------------ ------------------
  Height               48--52px           48--52px
  Horizontal padding   24--32px           24--32px
  Radius               2--4px             2--4px
  Font                 DM Sans 13px/600   DM Sans 13px/500
  Background           Accent             Transparent
  Border               None               1px charcoal

Support filled, outlined and text-link styles as approved choices.
Include hover, active, disabled and visible keyboard focus states.

## 8.4 Search, filters and sorting

-   Minimal search input.
-   Search suggestions.
-   Clear empty states.
-   Desktop filter sidebar or expandable toolbar.
-   Mobile filter drawer or bottom sheet.
-   Multi-select attribute controls.
-   Clear-all and apply controls.
-   Active filters as removable chips.
-   Sorting by Featured, Newest, Price Low to High and Price High to
    Low.

## 8.5 Product gallery and video

-   Large primary image.
-   Supporting thumbnails.
-   Optional video thumbnail.
-   Zoom/full-screen viewing.
-   Previous/next navigation.
-   User-controlled video playback.
-   No autoplay with sound.
-   Poster image before playback.
-   Mobile-accessible controls.

## 8.6 Category and collection cards

Supported appearances:

-   Full-image card with title overlay.
-   Image with title underneath.
-   Split image/text.
-   Asymmetric editorial card.
-   Wide campaign card.

Use controlled image ratios, readable overlays and clear click areas.

## 8.7 Forms

Inputs approximately 48--52px high, with white background, Warm Stone
border, 2--4px radius and accessible labels.

Forms should support validation, loading, success and error states.
Product context should be retained where the form was opened from a
product.

## 8.8 Testimonials and social galleries

Testimonials may show a concise review, approved customer identity,
optional image and optional rating.

Customer galleries should use merchant-approved images and permissions.
Instagram galleries should support manually managed content as a
fallback.

## 8.9 Badges

Examples: New Arrival, Bestseller, Limited Stock, Out of Stock and Made
to Order.

Badges must be small, readable and restrained. Do not rely on colour
alone to communicate status.

## 8.10 Footer and floating contact

Footer supports light/dark appearance, logo, navigation, business
information, policies and social links.

Floating WhatsApp control should be unobtrusive, mobile-safe and must
not obstruct content or accessibility controls.

## 8.11 Motion and interaction

-   Small interactions: approximately 150--300ms.
-   Subtle button transitions.
-   Product image secondary-image or slight-zoom effect.
-   Smooth navigation and drawer transitions.
-   Respect reduced-motion preferences.

------------------------------------------------------------------------

# 9. Brand and Content Guidelines

## 9.1 Brand identity information

  Information           Requirement
  --------------------- ------------------------------
  Business name         Required
  Logo                  Recommended
  Business category     Required
  Brand description     Required or AI-assisted
  Brand positioning     Optional
  Target audience       Recommended
  Brand personality     Recommended
  Business location     Recommended
  Contact information   Required
  Instagram             Optional
  WhatsApp              Recommended
  Brand colours         Optional; defaults available
  Brand imagery         Recommended

Brand personality examples:

-   Minimal and contemporary.
-   Traditional and ethnic.
-   Premium and luxurious.
-   Youthful and trendy.
-   Elegant and sophisticated.
-   Affordable and everyday.

## 9.2 Product photography

Support four photography types:

1.  Model photography.
2.  Product photography.
3.  Detail photography.
4.  Lifestyle photography.

Recommended standards:

  Property             Recommendation
  -------------------- ---------------------------------
  Product ratio        3:4 preferred
  Resolution           1200px or higher on longer edge
  Formats              JPEG, PNG or WebP
  Background           Clean and brand-appropriate
  Lighting             Clear, natural or controlled
  Images per product   3--6 recommended
  Detail images        Include where relevant
  Model images         Include where available

These are recommendations, not mandatory minimums. A merchant with two
good photographs should still be able to publish.

Image processing must preserve garment colour and details. AI may assist
with enhancement or background cleanup, but must not invent product
features or misrepresent the item.

## 9.3 Product descriptions

Recommended structure:

-   Product name.
-   Short description.
-   Fabric.
-   Colour.
-   Pattern.
-   Fit.
-   Sleeve/neckline details where relevant.
-   Occasion.
-   Available sizes.
-   Care instructions.
-   Measurements and model information where available.
-   Made-to-order and availability information.

Fields must adapt to product type.

AI may improve unclear titles and descriptions but must not invent
specifications.

## 9.4 Collections and campaigns

A collection may contain:

-   Name (required).
-   Description (optional).
-   Cover image (recommended).
-   Banner (optional).
-   Display order.
-   Featured status.
-   Products.

Examples: The Festive Edit, Summer in Linen, Everyday Essentials,
Contemporary Classics and Wedding Collection.

## 9.5 Homepage and brand storytelling

AI may help create:

-   Homepage headline.
-   Supporting description.
-   Brand introduction.
-   About-us content.
-   Collection descriptions.
-   Campaign headlines.
-   Section headings.

The merchant should be able to review and edit all generated content.

AI must not invent business heritage, manufacturing locations,
sustainability claims, artisan partnerships, years of experience,
certifications or other factual claims.

## 9.6 Size, fabric and care information

Support category-aware size guides, measurement tables, fit information,
fabric details, care instructions and optional model details.

Do not apply one universal size chart to all product types.

## 9.7 Testimonials and customer photographs

-   Merchant-approved testimonials.
-   Customer photographs with permission.
-   Approved customer feedback.
-   Customer display name where permitted.
-   Optional rating.

Do not generate fake reviews or identities.

## 9.8 WhatsApp and enquiry language

Examples:

-   Contact us on WhatsApp.
-   Enquire about this product.
-   Ask about available sizes.
-   Check availability.
-   Request a store visit.
-   Send an enquiry.

Product enquiries may prepopulate the product name or reference.

## 9.9 Content quality

Validate product names, media files, prices, collection names, business
contact details and other required fields.

Distinguish mandatory information from recommendations. Do not prevent a
small merchant from publishing because they lack professional
photographs or long brand descriptions.

## 9.10 AI content workflow

`Merchant business information → Product catalogue → AI analyses available information → AI generates content → Merchant reviews/edits → Save draft → Preview → Publish`

AI may generate homepage copy, brand introductions, product
descriptions, collection descriptions, campaign headlines and section
content.

AI must not independently invent:

-   Product specifications.
-   Prices.
-   Availability.
-   Business history.
-   Testimonials.
-   Return/exchange policies.
-   Delivery commitments.
-   Certifications or guarantees.

Merchant approval is required before publication.

------------------------------------------------------------------------

# 10. Customization Catalogue --- Simplified Merchant Experience

## 10.1 Core philosophy

**Agreed revision:** Connective is not a complicated website builder.

Merchants should not need to be designers or technology experts. They
should see a small number of understandable choices, select what they
like and let Connective apply the design automatically.

The principle is:

**Connective provides the design options; the merchant chooses how their
brand should look.**

## 10.2 Merchant customization choices

### 1. Website colour theme --- choose one

Proposed presets:

-   Classic Ivory.
-   Modern Black.
-   Natural Earth.
-   Burgundy Elegance.
-   Minimal White.

Connective applies a complete coordinated palette. Merchants do not
individually configure every colour.

### 2. Font style --- choose one

Proposed presets:

-   Elegant.
-   Modern.
-   Editorial.
-   Classic.

Each preset maps to an approved font pairing and typography scale.

### 3. Website layout --- choose one

Proposed options:

-   Editorial: large campaign imagery and storytelling.
-   Minimal: clean, simple and spacious presentation.
-   Contemporary: modern compositions and varied image arrangements.
-   Classic: traditional, balanced and elegant presentation.

### 4. Product display --- choose one

Proposed options:

-   Classic grid: four products per row on standard desktop.
-   Large imagery: three larger products per row.
-   Minimal catalogue: compact product presentation.
-   Editorial grid: more visual variation in product presentation.

### 5. Header style --- choose one

-   Minimal.
-   Classic navigation.
-   Expanded navigation with category dropdowns.

### 6. Button style --- choose one

-   Solid.
-   Outlined.
-   Text-link.

### 7. Footer style --- choose one

-   Light.
-   Dark.
-   Editorial with larger brand presentation.

## 10.3 What merchants do not customise

The following are deliberately excluded from merchant controls:

-   Manual section rearranging.
-   Adding or removing individual homepage sections.
-   Manual spacing or sizing adjustments.
-   Independent positioning of logos and components.
-   Arbitrary font uploads.
-   Custom CSS or code.
-   Free-form drag-and-drop canvas.
-   Arbitrary creation of new layouts.

Connective automatically handles spacing, responsiveness, typography
hierarchy, component behaviour and valid combinations.

The seven guided choices are intentionally retained. They are discrete,
predefined options---not seven unrestricted design controls. Reducing
them to three fixed themes would simplify the interface further but
would remove useful merchant choice without evidence that the current
guided flow is too difficult. To control QA complexity, maintain a
compatibility matrix, use sensible defaults, and test supported
combinations rather than allowing arbitrary combinations or custom code.

## 10.4 Recommended default

Merchants who do not want to make design choices should be able to
accept a recommended default combination and continue. In addition,
Connective may offer a small number of complete preset combinations as
one-tap starting points; these presets should populate the seven choices
rather than replace them or introduce a separate template system.

The editor should show clear choices, simple previews and an easy way to
apply the selection. It should not overwhelm merchants with technical
settings.

## 10.5 Customization compatibility

Connective must ensure:

-   Text remains readable against selected backgrounds.
-   Logo variants work against the selected header.
-   Layout choices support the available content.
-   Product grids adapt to screen size.
-   Invalid media configurations are prevented.
-   Components remain consistent.

Subscription tiers should control usage limits, not create separate
template systems.

------------------------------------------------------------------------

# 11. Responsive Design Specifications

## 11.1 Device strategy

Design for:

-   Mobile: 360--767px.
-   Tablet: 768--1023px.
-   Desktop: 1024px and above.

Mobile is a first-class experience because customers may arrive through
Instagram and WhatsApp links.

## 11.2 Responsive page specifications

  -----------------------------------------------------------------------
  Page              Desktop           Tablet            Mobile
  ----------------- ----------------- ----------------- -----------------
  Homepage          Full editorial    Adapted grids     Stacked sections
                    layouts                             

  Shop all          3--4 product      2--3 columns      2 columns
                    columns                             

  Category          Banner and grid   Reduced banner    Compact banner

  Collection        Editorial banner  Flexible layout   Stacked layout
                    and grid                            

  Product detail    Two-column        Balanced columns  Media first,
                                                        details below

  About             Split layouts     Adapted           Stacked content
                                      composition       

  Contact           Multi-column      Reduced columns   Single column

  FAQ               Wide content      Flexible width    Full width

  Search            Overlay or page   Adapted overlay   Full-screen or
                                                        drawer
  -----------------------------------------------------------------------

## 11.3 Navigation

Desktop:

-   Full horizontal navigation.
-   Dropdown and mega-menu support.
-   Search accessible from header.

Tablet:

-   Condensed navigation.
-   Dropdown menus.
-   Search remains accessible.

Mobile:

-   Compact header.
-   Drawer navigation.
-   Expandable category hierarchy.
-   Touch-friendly controls.
-   No hover-dependent interactions.

## 11.4 Product grid and filters

  Feature               Desktop              Mobile
  --------------------- -------------------- -------------------------
  Product columns       4 default            2
  Product ratio         3:4 default          3:4 default
  Filters               Sidebar or toolbar   Bottom sheet/drawer
  Sorting               Dropdown             Bottom sheet/dropdown
  Product information   Standard             Compact
  Pagination            Pages or load more   Load more or pagination

## 11.5 Product detail

Desktop:

-   Large gallery on left.
-   Product information on right.
-   Sticky information panel where appropriate.
-   Accessible media navigation.

Mobile:

-   Swipeable media gallery.
-   Image indicators.
-   Product information below gallery.
-   Touch-friendly variant controls.
-   Prominent enquiry actions.
-   No horizontal scrolling.

## 11.6 Image and video performance

The website engine should:

-   Serve responsive image sizes.
-   Use modern formats such as WebP or AVIF where supported.
-   Lazy-load below-the-fold images.
-   Prioritise the main hero image.
-   Reserve image dimensions to minimise layout shifts.
-   Use video poster images.
-   Avoid loading every video immediately.
-   Deliver media through an appropriate CDN.

## 11.7 Performance and accessibility targets

  Metric                                            Target
  ---------------------- ---------------------------------
  LCP                                        ≤ 2.5 seconds
  INP                                              ≤ 200ms
  CLS                                                ≤ 0.1
  Normal text contrast                             ≥ 4.5:1
  Large text contrast                                ≥ 3:1
  Touch targets            Preferably ≥ 44 × 44 CSS pixels

These are targets under appropriate testing conditions, not guarantees.

### V1 media and page-performance acceptance checks

-   Product and collection pages must request appropriately sized images
    for the rendered viewport.
-   Below-the-fold media must not block initial rendering.
-   The primary hero/product image should be prioritised without
    preloading every image on the page.
-   Video must be click-to-play or otherwise user-initiated, with a
    poster image and deferred source loading.
-   Image dimensions/aspect ratios must be reserved to reduce CLS.
-   Test on representative mid-range Android devices and constrained
    mobile network conditions, not only desktop broadband.
-   Monitor actual Core Web Vitals after launch and identify the slowest
    templates/pages and largest media contributors.

The performance targets above are site-level goals. They must be
validated with real merchant content, not only empty template fixtures.

Third-party scripts, media, hosting and network conditions can affect
performance.

Additional requirements:

-   Keyboard navigation.
-   Visible focus states.
-   Image alternative text.
-   Accessible form labels.
-   Reduced-motion support.
-   Semantic headings.
-   Screen-reader-friendly navigation.
-   No information communicated through colour alone.

------------------------------------------------------------------------

# Cross-Section Implementation Notes

## A. Existing Connective architecture

The current monorepo includes:

-   `apps/api` --- Express backend.
-   `apps/mobile` --- React Native + Expo merchant app.
-   `apps/websites` --- Next.js public website engine.
-   `apps/super-admin` --- planned platform administration.
-   `packages/contracts` --- planned shared contracts.

The website engine should render public merchant websites from backend
business data and published website configuration.

## B. Website lifecycle and publishing models

The existing Prisma design includes:

-   `Website`.
-   `WebsiteTemplate`.
-   `WebsiteTemplateRelease`.
-   `WebsiteDraft`.
-   `WebsiteVersion`.
-   `WebsiteDomain`.

Important lifecycle distinctions:

-   Template and template release are different concepts.
-   A template release is a version of the platform template.
-   Merchant customisation belongs in `WebsiteDraft`.
-   Publishing creates a `WebsiteVersion` snapshot.
-   The public website renders the current published version.
-   Draft edits must not change the currently published website until
    publication.

## C. Domain strategy

V1 uses Connective-managed subdomains only.

-   `WebsiteDomain.domainName` stores the full hostname,
    e.g. `lajja.connective.org.in`.
-   `domainType = CONNECTIVE_SUBDOMAIN`.
-   Connective-provisioned domains can be marked verified and active
    when eligible.
-   Custom domains are deferred.
-   Backend generates five subdomain recommendations and permits another
    merchant-entered candidate to be checked.
-   Checking availability does not reserve the name.
-   Reservation must be atomic, relying on unique `domainName`.

Proposed validation:

-   Lowercase letters, digits and hyphens.
-   No leading/trailing hyphens.
-   No consecutive hyphens.
-   Proposed length 3--30 characters.
-   Reserve system names such as `www`, `app`, `api`, `admin` and
    `support`.

Hostname resolution should follow:

`Hostname → WebsiteDomain → Website → organizationId → business data`

The resolver checks verification/activation, publication and suspension
status. It resolves identity; separate data services retrieve page and
catalogue data.

## D. Website creation workflow

The intended merchant flow is:

1.  Open Website in the Connective mobile app.
2.  Enter business information.
3.  Provide or select relevant business and catalogue details.
4.  AI generates initial website content grounded in available
    information.
5.  Review the website and select the master template experience.
6.  Make a few guided personalisation choices.
7.  Choose a Connective subdomain.
8.  Preview the website.
9.  Publish.

The public site is the customer's experience. Product catalogue changes
happen through the Catalogue area in the app; website-specific content
and appearance are managed through the Website area; enquiries go to the
CRM; analytics are viewed in the separate Analytics screen.

## E. Open validation items before implementation

1.  Inspect the actual Prisma schema for product, category, collection,
    media, variant and business fields.
2.  Finalise the exact data contracts for the website engine.
3.  Validate proposed palette presets and font pairings in actual page
    mockups.
4.  Validate component and layout measurements through desktop, tablet
    and mobile designs.
5.  Decide media storage, image processing, video delivery and
    subscription allowances.
6.  Define form spam protection and privacy requirements.
7.  Define analytics events and metrics in a separate app analytics
    specification.
8.  Validate SEO implementation requirements against the actual
    rendering and deployment architecture.
9.  Confirm final merchant customization presets and their combinations.
10. Test accessibility, performance and responsive behaviour.

------------------------------------------------------------------------

# V1 Readiness, Risks and Decisions

This section translates the independent evaluation into implementation
boundaries and operational requirements. It does not replace the eleven
design sections above.

## 1. Clothing website V1 scope

  --------------------------------------------------------------------------
  Capability                 V1 decision             Notes
  -------------------------- ----------------------- -----------------------
  Single Clothing master     Build                   One template release
  template                                           system; merchant
                                                     content/configuration
                                                     remains separate

  Product catalogue and      Build                   Reuse Connective
  variants                                           catalogue source of
                                                     truth

  Merchant-managed           Build                   Not inventory
  availability                                       management

  Category hierarchy         Build                   Flexible, avoid forcing
                                                     deep nesting

  Manual collections         Build                   Core collection
                                                     workflow

  Rule-based collections     Post-V1                 Avoid query/automation
                                                     complexity initially

  PostgreSQL search and      Build                   No external search
  filters                                            service initially

  Transliteration/phonetic   Post-V1                 Revisit using search
  search                                             analytics and customer
                                                     evidence

  Product size guide         Build, simple           Merchant-defined
                                                     size/measurement
                                                     matrix; no universal
                                                     conversion logic

  Product images             Build                   Responsive derivatives,
                                                     compression, CDN and
                                                     quotas

  Product video              Limited V1              Only after duration,
                                                     file-size and delivery
                                                     policy are defined

  Website enquiry forms      Build                   Submit to existing
                                                     Connective Lead CRM

  WhatsApp click-to-chat     Build                   External handoff; do
                                                     not claim to capture
                                                     conversation content

  Instagram profile link     Build                   External link

  Manually managed social    Optional V1             No live Instagram API
  showcase                                           dependency

  Live Instagram feed API    Post-V1                 External platform
                                                     dependency

  Testimonials/customer      Build, merchant         Permission and
  photos                     supplied                authenticity
                                                     requirements

  Customer review/rating     Post-V1                 Moderation and
  system                                             abuse-handling
                                                     requirements

  Connective-managed         Build                   Current domain V1
  subdomains                                         decision

  Custom domains             Post-V1                 Do not promise in paid
                                                     plan until fully
                                                     supported

  Analytics in Connective    Build as platform       Separate Analytics
  app                        capability              screen/specification

  Home-screen analytics      Optional enhancement    Small summary only; not
  summary                                            a second analytics
                                                     system

  Technical SEO              Build as engine         Not a merchant-facing
                             responsibility          SEO module

  Cart, checkout, payments,  Excluded                Outside the V1
  orders                                             storefront direction

  Call recording             Separate CRM roadmap    Not part of Clothing
                                                     website V1
  --------------------------------------------------------------------------

## 2. Media and AI cost controls

Before public launch, the platform must define and enforce:

-   Per-file image upload size.
-   Maximum image dimensions and supported formats.
-   Automatic responsive image derivatives.
-   Per-organisation media storage quota.
-   Video file-size and duration limits, if video is enabled.
-   CDN/bandwidth monitoring and abuse protection.
-   AI credit accounting by operation type.
-   Monthly credit reset and usage visibility.
-   Behaviour when a merchant exhausts an allowance.
-   Backend enforcement and auditability of usage counters.

Do not hard-code illustrative quotas from an external evaluation. For
example, 500 MB / 5 GB / 20 GB storage or 15 / 150 AI credits are
hypotheses only until unit economics and provider pricing are
calculated.

The product should avoid surprise charges. When a limit is reached, the
merchant should receive a clear explanation and a predictable next step
(remove/replace media, wait for reset, upgrade, or purchase additional
capacity if that option is later supported).

## 3. Subscription and commercial decisions still open

The plan image currently proposes Free at ₹0, Growth at ₹1,999/month and
Pro at ₹3,999/month, with product limits of 50, 500 and higher capacity
respectively.

Before publishing final pricing, validate:

1.  Product limits against the catalogue sizes of target boutiques.
2.  Storage allowances against typical images per product and image
    derivatives.
3.  Bandwidth costs at realistic monthly visitor levels.
4.  AI unit costs by text, image, editing and campaign operation.
5.  Whether plan branding differences are technically implemented.
6.  Which analytics capabilities are included in each plan.
7.  What "advanced lead management", "marketing tools", "premium usage"
    and "higher limits" mean in measurable terms.
8.  Whether call recording is a real, funded CRM roadmap capability or
    should be removed from the plan promise.
9.  Support levels and service commitments before advertising priority
    support.

The current plan image should not be treated as a complete entitlement
matrix. Create a separate plan-and-entitlement specification before
billing implementation.

## 4. Suggested measurement after launch

Collect enough product telemetry to validate assumptions, while
respecting privacy and providing appropriate disclosures.

Useful measures include:

-   Merchant onboarding completion.
-   Website setup completion and time to publish.
-   Published websites per activated merchant.
-   Product count distribution by merchant.
-   Media storage distribution by merchant.
-   Website visits and product views.
-   Search usage and zero-result searches.
-   Enquiry submissions.
-   WhatsApp click-throughs.
-   Conversion from Free to paid plans.
-   AI usage by operation and plan.
-   Merchants reaching product, storage or AI limits.
-   Website performance and Core Web Vitals.

A small summary on the mobile app Home screen may surface a few
high-value metrics, but the full analytics experience remains in the
dedicated Analytics screen.

## 5. Pre-implementation validation checklist

### Product and data

-   [ ] Verify product, variant, category, collection and media models
    in the existing Prisma schema.
-   [ ] Confirm website rendering reads the existing catalogue source of
    truth and does not create a duplicate product store.
-   [ ] Confirm size-guide data can represent merchant-defined
    measurement rows and units.
-   [ ] Confirm published website snapshots remain isolated from drafts.

### Website engine and domains

-   [ ] Implement and test hostname resolution using the active
    `WebsiteDomain` record.
-   [ ] Enforce verified/active domain, published website and
    non-suspended website checks.
-   [ ] Keep Connective-managed subdomains as the only V1 domain type.
-   [ ] Test atomic subdomain reservation and reserved-name validation.

### Media and AI

-   [ ] Define upload validation and image transformation pipeline.
-   [ ] Define video duration/file-size limits before enabling uploads.
-   [ ] Define storage and AI usage metering.
-   [ ] Add merchant-facing usage visibility and limit messaging.
-   [ ] Test media delivery on mid-range mobile devices and slower
    networks.

### Experience and quality

-   [ ] Validate the seven guided customization controls and supported
    combinations.
-   [ ] Provide a recommended default combination.
-   [ ] Validate size guide and variant experiences with real apparel
    examples.
-   [ ] Test enquiry-to-CRM flow and WhatsApp handoff.
-   [ ] Test responsive layouts, accessibility and Core Web Vitals with
    realistic merchant content.

### Commercial

-   [ ] Produce a plan entitlement matrix.
-   [ ] Model per-merchant storage, bandwidth, image processing and AI
    costs.
-   [ ] Validate product limits using target merchant catalogue
    profiles.
-   [ ] Remove or clearly scope any Pro promise that is not on the
    funded product roadmap.
-   [ ] Do not advertise custom domains before the feature is
    operational.

## 6. Decisions adopted from the independent evaluation

The following recommendations are incorporated into this revision:

-   Stronger media optimisation and cost controls.
-   Explicit AI usage accounting and plan allowances.
-   Manual collections as the V1 scope; rule-based collections deferred.
-   No live Instagram feed API dependency in V1.
-   A simple merchant-defined size measurement matrix.
-   Limited, performance-conscious video handling.
-   PostgreSQL search for V1; transliteration/phonetic search deferred.
-   Customer review/rating database deferred; merchant-supplied
    testimonials and permitted customer photographs remain supported.
-   Call recording separated from the Clothing website scope.
-   Basic analytics may be surfaced as a small Home summary, while full
    analytics remains a separate app area.

The following recommendations were not adopted as written:

-   Replacing the seven guided customization choices with only three
    themes. The seven choices remain predefined and guided; presets may
    be offered as shortcuts.
-   Replacing current product caps with 25 / 250 / 1,000+. Those figures
    were not supported by sufficient cost or merchant evidence.
-   Adopting specific AI-credit or storage quotas from the evaluation.
    These require unit-economics modelling.
-   Offering custom domains in Growth/Pro immediately. V1 remains
    Connective-subdomain-only until custom-domain operations are ready.

------------------------------------------------------------------------

# Final Summary

## Agreed product direction

Connective's Clothing website is a **premium, configurable digital
storefront** for Indian clothing businesses.

It is not a full ecommerce platform.

It provides product discovery, rich product presentation, categories and
collections, search and filters, WhatsApp and Instagram pathways,
enquiry and visit forms, business information and social proof.

Merchants manage their products and website through the Connective app.
Website form submissions flow into the existing CRM. Analytics are shown
in a separate app screen. SEO and technical performance are handled by
Connective's underlying website engine.

## Agreed design direction

-   Boutique-first, premium-design.
-   One Clothing master template.
-   Editorial and structured catalogue presentation.
-   Warm Ivory, Charcoal and Muted Oxblood as the proposed default
    palette.
-   Cormorant Garamond and DM Sans as the proposed default font pairing.
-   Responsive desktop, tablet and mobile layouts.
-   Reusable components.
-   Configuration-driven rendering.
-   Seven guided customization choices with a recommended default and
    optional preset shortcuts.
-   Manual collections for V1; rule-based collections deferred.
-   Media optimisation, storage quotas and AI usage metering treated as
    launch requirements.
-   Connective-managed subdomains only in V1.

## Most important merchant experience principle

**Merchants should not need to be designers or technology experts to
create a good-looking website.**

Connective presents a small set of clear choices---colour theme, font
style, website layout, product display, header style, button style and
footer style. The merchant chooses; Connective handles the design
system, spacing, responsive behaviour and implementation.

The result should feel like the merchant's own brand without requiring
them to build or design a website themselves.

------------------------------------------------------------------------

**End of Clothing Website Design & Functional Specification**
