# Connective --- Salon, Spa & Wellness Website Design Specification

**Document status:** Design workshop approved\
**Scope:** V1 customer-facing business website and its integration with
the Connective merchant application\
**Category:** Salon, Spa & Wellness\
**Platform:** Connective public website engine, managed through the
Connective merchant mobile app

------------------------------------------------------------------------

## Document purpose

This specification consolidates the approved design workshop for
Connective's Salon, Spa & Wellness category. It defines the intended
customer-facing website experience, the merchant-side booking-management
capabilities, the design system, customization boundaries, responsive
behaviour, and V1 scope.

The specification distinguishes: - **Approved decisions:** decisions
accepted during the workshop. - **Proposed starting values:** concrete
design values to validate through implementation and testing. - **Open
validation items:** matters that require product, technical,
operational, legal, or cost validation before launch.

This is a category-specific design specification. It does not replace
the shared Connective platform architecture, subscription system,
business profile, catalogue, or website engine specifications.

## 1. Business Category & Target Audience

### 1.1 Category definition

The Salon, Spa & Wellness category is intended for local service
businesses that need a professional online presence to showcase
services, communicate prices and durations, build trust, and receive
appointment bookings.

### 1.2 Primary target businesses

The primary audience is independent and growing local businesses,
including:

-   Independent salons and beauty parlours.
-   Growing unisex salons.
-   Premium salons seeking a polished brand presentation.
-   Beauty studios with a focused service offering.

### 1.3 Secondary target businesses

The category should also accommodate:

-   Spas and massage centres.
-   Bridal and makeup studios.
-   Nail, lash and brow studios.
-   Skin and specialist beauty studios.
-   Personal wellness and therapy centres.

### 1.4 Initial exclusions

Gyms, fitness centres and businesses primarily organized around group
classes are excluded from the initial category scope. Their operating
models can require class timetables, memberships, capacity management,
recurring enrolments and other scheduling capabilities beyond the
initial appointment model.

Group-class booking is therefore not part of this V1 specification.

### 1.5 Product principles

1.  Design for independent and growing local merchants, not only large
    salon chains.
2.  Make the website look premium without requiring the merchant to be a
    designer.
3.  Keep merchant setup guided and manageable for nontechnical users.
4.  Use one master category template, adapted through merchant content
    and supported configuration rather than separate templates for every
    business subtype.
5.  Make service discovery and appointment booking especially clear on
    mobile.
6.  Keep the public website customer-facing; merchant operations belong
    in the Connective app.

## 2. Competitive References & Design Direction

### 2.1 Reference products

The workshop used the following products as category references:

-   **Zenoti** --- salon and spa business-management reference.
-   **Fresha** --- beauty and wellness booking reference.
-   **Treatwell** --- service discovery and appointment-booking
    reference.
-   **Presaa** --- Indian beauty and salon market reference.
-   **Preevee** --- Indian beauty and salon market reference.

These are product and experience references, not a claim that a complete
pixel-by-pixel responsive audit was conducted.

### 2.2 Patterns to adopt

The design should take inspiration from useful category conventions:

-   Clear service menus and service categories.
-   Visible service pricing or starting prices.
-   Service duration displayed where relevant.
-   Strong, high-quality service and portfolio imagery.
-   Prominent mobile appointment-booking calls to action.
-   Clear business information, location and opening hours.
-   Trust-building content such as merchant-provided testimonials and
    business details.

### 2.3 Patterns to avoid in V1

The initial Connective experience should not attempt to reproduce the
full complexity of large salon-management platforms. The following are
outside the initial scope:

-   Customer accounts and customer booking-history portals.
-   Online deposits or appointment payments.
-   Staff selection and staff-specific calendars.
-   Multi-branch and complex multi-staff scheduling.
-   Memberships and loyalty programmes.
-   Marketplace-style discovery across unrelated businesses.
-   Complex salon POS, billing and inventory.
-   Live Instagram-feed API integration.

A manually managed social or portfolio showcase may be used instead of a
live Instagram feed.

### 2.4 Visual direction

The visual direction should be informed by premium salons, beauty
studios, luxury spas and bridal studios. The site should feel polished,
image-led, calm and trustworthy without looking over-designed or overly
decorative.

## 3. Functional Scope & Website Modules

### 3.1 Public website modules

The public website consists of ten customer-facing modules:

1.  Homepage and brand presentation.
2.  Service catalogue and categories.
3.  Service detail pages.
4.  Appointment booking (Pro capability).
5.  Appointment availability presentation (Pro capability).
6.  Portfolio, gallery and visual showcase.
7.  Enquiries and contact.
8.  Business information and trust.
9.  Testimonials and customer engagement.
10. Booking policies and FAQs.

The public website is exclusively for customers. It must not contain a
merchant dashboard, merchant analytics, or merchant-only management
controls.

### 3.2 Merchant-side Appointment Booking

The merchant interface depends on both business category and
subscription plan. **Only Salon, Spa & Wellness merchants subscribed to
Pro receive the Appointment Booking screen in place of Leads & CRM.**

-   Clothing merchants on Growth and Pro retain Leads & CRM.
-   Salon, Spa & Wellness merchants on Growth use Leads & CRM.
    Appointment enquiries submitted through the public website appear
    there as leads.
-   Salon, Spa & Wellness merchants on Pro receive Appointment Booking
    instead of Leads & CRM, with the full live booking-management
    capabilities described below.

The merchant-side interface is a standardized Connective app experience.
It is not part of the public website and does not inherit the merchant's
public website theme.

The merchant must be able to:

-   View a seven-day weekly availability grid.
-   Mark days and time intervals as open or closed.
-   Configure appointment duration based on the selected service.
-   Configure availability by service or category.
-   Apply bulk availability actions.
-   Add date-specific availability intervals for upcoming weeks.
-   View upcoming appointments in day and week views.
-   See customer name and phone number, selected service, date, time and
    duration.
-   Cancel or reschedule appointments.
-   Review booking activity history.
-   Receive relevant booking notifications.

### 3.3 Customer appointment enquiry and booking journeys

The customer experience differs between Growth and Pro.

#### Growth --- appointment enquiry

Growth does not include live appointment booking. It offers an
appointment enquiry form that captures the customer's preferred
appointment details and sends the submission to the merchant's existing
Leads & CRM screen as a lead.

The customer journey is:

1.  Select a service.
2.  Enter name and phone number.
3.  Select a preferred date.
4.  Select a preferred time.
5.  Optionally add a message.
6.  Submit the appointment enquiry.

The preferred date and time are **requests only**. They do not represent
live availability, a reserved slot or a confirmed appointment. The
merchant reviews the lead in Leads & CRM and contacts the customer to
confirm the appointment manually.

#### Pro --- live appointment booking

For Salon, Spa & Wellness merchants subscribed to Pro, the customer
journey is:

1.  Select one service.
2.  Select an actually available date.
3.  Select an available time slot.
4.  Enter name and phone number.
5.  Confirm the booking.
6.  Receive an immediate confirmation if the slot remains available.

**One service per booking is an approved rule.** A customer who wants
two services, such as a haircut and hair colouring, must make two
separate bookings.

There is no customer account requirement and no customer-side
cancellation or rescheduling. Customers must call the business to
request a change. Only the merchant can cancel or reschedule through the
Connective app.

### 3.4 Availability and booking rules

-   Availability is derived from the merchant's manually configured
    weekly schedule, service duration and date-specific changes.
-   The booking system must be timezone-aware.
-   There is no merchant approval queue: a successful booking is
    confirmed immediately.
-   Slot reservation must be atomic so two customers cannot successfully
    book the same available capacity.
-   If a slot is taken before confirmation, the customer must receive a
    clear message and be asked to select another slot.
-   Editing merchant availability must not silently invalidate existing
    confirmed bookings.
-   Booking activity must be recorded.

### 3.5 Booking records and lifecycle

The initial backend model is expected to include:

-   `Booking`
-   `AvailabilitySlot`
-   `BookingActivity`

The exact schema, constraints, indexes and status enum must be finalized
in the technical data-model specification. The booking lifecycle must at
minimum distinguish a confirmed booking from a cancelled booking and
retain the history of merchant-initiated changes. Rescheduling should
preserve an auditable activity history rather than silently overwriting
what happened.

### 3.6 Plan placement

The following is the approved working subscription placement:

  ------------------------------------------------------------------------------------
  Capability                                Free             Growth                Pro
  --------------------------- ------------------ ------------------ ------------------
  Public business website                    Yes                Yes                Yes

  Service catalogue and                      Yes                Yes                Yes
  details                                                           

  Portfolio/gallery                          Yes                Yes                Yes

  General enquiry form                       Yes                Yes                Yes

  WhatsApp contact                           Yes                Yes                Yes

  Appointment enquiry form                    No                Yes                Yes

  Customer submits preferred                  No                Yes                Yes
  date/time                                                         

  Appointment enquiry                         No                Yes        Not the Pro
  delivered to Leads & CRM                                            booking workflow

  Live availability checking                  No                 No                Yes

  Actual appointment slot                     No                 No                Yes
  reservation                                                       

  Automatic booking                           No                 No                Yes
  confirmation                                                      

  Merchant availability                       No                 No                Yes
  management                                                        

  Appointment calendar and                    No                 No                Yes
  management                                                        

  Merchant                                    No                 No                Yes
  cancellation/rescheduling                                         

  Booking activity history                    No                 No                Yes

  Booking notifications                       No                 No                Yes
  ------------------------------------------------------------------------------------

**Growth appointment enquiries are not bookings.** The customer provides
a preferred service, date and time, but the merchant must contact the
customer and confirm manually. No slot is checked or reserved.

**Pro live booking is a complete appointment workflow.** It checks
availability, reserves a slot, confirms the appointment and provides the
merchant with appointment-management tools.

#### Merchant app screen by category and plan

  -----------------------------------------------------------------------
  Business category       Growth                  Pro
  ----------------------- ----------------------- -----------------------
  Clothing                Leads & CRM             Leads & CRM

  Salon, Spa & Wellness   Leads & CRM             Appointment Booking
                                                  instead of Leads & CRM
  -----------------------------------------------------------------------

The Appointment Booking screen is not a universal Pro feature. It is
shown only to Salon, Spa & Wellness merchants subscribed to Pro.
Clothing merchants retain Leads & CRM on both Growth and Pro.

When live booking is not enabled, customers can still use the general
enquiry form and WhatsApp contact. Subscription entitlements must be
enforced by the backend, not merely hidden in the user interface.

Exact booking and notification usage caps remain to be finalized.

### 3.7 V1 exclusions

The following are explicitly outside the initial booking scope:

-   Customer login and accounts.
-   Online deposits and payment-gateway integration.
-   Customer-side cancellation or rescheduling.
-   Multi-staff scheduling and staff-specific calendars.
-   Room, chair or equipment allocation.
-   Google Calendar integration.
-   Complex recurring appointments.
-   Group-class booking.
-   Customer appointment-history portal.
-   Memberships and loyalty.
-   POS and billing.
-   Inventory management.
-   Automated WhatsApp conversation tracking.

### 3.8 Appointment enquiries, Leads & CRM, and live bookings

Growth appointment enquiries are ordinary lead records in the existing
Leads & CRM system. They must not create `Booking` records or appear as
confirmed appointments.

The Growth enquiry should capture, at minimum:

-   Customer name.
-   Customer phone number.
-   Requested service.
-   Preferred date.
-   Preferred time.
-   Optional customer message.
-   Enquiry submission timestamp and lead status, using the existing
    Leads & CRM conventions.

The preferred date and time must be clearly labelled as customer
preferences, not confirmed availability. The merchant follows up with
the customer and confirms the appointment manually.

Pro live appointments are managed through the Appointment Booking system
and its booking records. They are not treated as ordinary
appointment-enquiry leads.

General enquiries remain available as a customer contact route across
plans. The merchant app screen follows the category-and-plan matrix in
Section 3.6.

## 4. Website Architecture & Page Structure

### 4.1 Template strategy

-   One master Salon, Spa & Wellness website template.
-   No separate templates for salons, spas, bridal studios, nail studios
    or other subcategories in V1.
-   Adaptation occurs through business content, service categories,
    imagery and supported component composition.
-   The master template must support the different business types
    without creating separate code paths for every subtype.

### 4.2 Public website pages

The approved page structure is:

1.  Homepage.
2.  All services.
3.  Service category.
4.  Service detail.
5.  Appointment booking.
6.  Gallery / Our Work.
7.  About.
8.  Contact / Visit.
9.  FAQ / Policies.

The appointment booking page is used when the merchant has the Pro
booking capability enabled.

### 4.3 Homepage composition

The homepage may contain the following components, in this general
order:

1.  Header and navigation.
2.  Hero section.
3.  Business introduction.
4.  Service categories.
5.  Featured services.
6.  Why choose us / business differentiators.
7.  Portfolio or gallery.
8.  Specialists or team (optional).
9.  Testimonials.
10. Location and opening hours.
11. Booking call to action.
12. Footer.

The exact composition should be selected by the master template based on
the available merchant content. It should not become an unrestricted
page builder.

### 4.4 Service catalogue

-   Services are organized into merchant-managed categories.
-   The catalogue uses the existing Connective catalogue and service
    data rather than creating a duplicate website-only service
    catalogue.
-   The website presents the service name, description, price or
    starting price, duration where relevant, and imagery.
-   Service categories should remain flexible enough to support hair,
    skin, spa, bridal, nail, lash, brow and other supported service
    types.

### 4.5 Service detail page

On desktop, the proposed layout is:

-   55--60% media.
-   40--45% service information.

On mobile, the content stacks vertically.

The page should communicate service details, price, duration, inclusions
or highlights, preparation and aftercare information where supplied, and
the appropriate contact or booking action.

### 4.6 Booking page

The booking page is a focused appointment journey, not an ecommerce
checkout. It includes the selected service, date selection, available
time slots, customer details and confirmation. It does not include cart,
payment or checkout functionality.

### 4.7 Header and navigation

The standard navigation includes:

-   Business logo/name.
-   Home.
-   Services.
-   Gallery.
-   About.
-   Contact.
-   Prominent Book CTA when live booking is enabled.

On mobile, navigation uses a compact menu or drawer, with booking access
kept easy to find.

### 4.8 Reusable component groups

The website engine should compose the template from reusable components
covering:

-   Navigation.
-   Service discovery.
-   Service information.
-   Booking and availability.
-   Media and portfolio.
-   Brand and editorial content.
-   Trust and testimonials.
-   Conversion calls to action.
-   Location and contact information.

### 4.9 Existing Connective website architecture

The category uses the existing Connective website engine and resolver
architecture:

1.  Resolve the incoming hostname.
2.  Find the associated `WebsiteDomain`.
3.  Resolve the `Website` and organization identity.
4.  Resolve the published website version and template release.
5.  Render the customer-facing website.

The website remains customer-facing. Merchant configuration and
operations are handled in the Connective mobile application.

### 4.10 Data ownership

The implementation should reuse the existing platform sources of truth:

  Information                               Source of truth
  ----------------------------------------- -----------------------------
  Business identity and contact details     Business Profile
  Services and categories                   Connective catalogue
  Website theme and presentation settings   Website configuration
  Website publication and versioning        Website system
  Merchant availability                     Appointment Booking backend
  Customer appointment                      Booking backend
  Booking change history                    BookingActivity

There is one website per organization.

### 4.11 Domain scope

V1 supports Connective-managed subdomains. Custom domains are a later
capability and are not a launch dependency for this category.

## 5. Colour System

### 5.1 Colour principles

The category should use restrained, premium colour systems that
complement salon, spa and wellness imagery. The design should remain
photo-led, with colour used to establish identity, hierarchy and calls
to action rather than compete with the imagery.

The following palettes are approved as initial design directions. They
should be validated in actual page mockups and contrast testing before
release.

### 5.2 Approved colour presets

#### 1. Soft Luxury --- recommended default

  Role                   Colour
  ---------------------- -----------
  Primary background     `#F7F3EE`
  Secondary background   `#E8DED2`
  Accent                 `#BBA58E`
  Primary text           `#51463E`
  Surface                `#FFFFFF`

#### 2. Modern Black

  Role                   Colour
  ---------------------- -----------
  Primary background     `#171717`
  Secondary background   `#292929`
  Accent                 `#C3A477`
  Primary text           `#E9E4DC`
  Surface                `#FFFFFF`

#### 3. Natural Wellness

  Role                   Colour
  ---------------------- -----------
  Primary background     `#F3F4EC`
  Secondary background   `#DCE3D5`
  Accent                 `#899B82`
  Primary text           `#465343`
  Surface                `#FFFFFF`

#### 4. Blush Beauty

  Role                   Colour
  ---------------------- -----------
  Primary background     `#FAF2F0`
  Secondary background   `#F0DCD8`
  Accent                 `#C98F91`
  Primary text           `#75565A`
  Surface                `#FFFFFF`

#### 5. Clean Minimal

  Role                   Colour
  ---------------------- -----------
  Primary background     `#FFFFFF`
  Secondary background   `#F4F4F2`
  Accent                 `#E4E4E0`
  Secondary text         `#686868`
  Primary text           `#222222`

### 5.3 Usage guidance

-   Use imagery as the primary visual expression of the business.
-   Keep accent colours restrained.
-   Preserve readable contrast for body text, labels, controls and
    buttons.
-   Functional states such as selected, unavailable, success, warning
    and error must be distinguishable and accessible.
-   Do not rely on colour alone to communicate booking states.

### 5.4 Accessibility

Target WCAG 2.2 AA contrast requirements. Palette values are starting
points; actual foreground/background combinations must be tested.
Functional colours may require accessible variants rather than using the
palette accent unchanged.

## 6. Typography System

### 6.1 Typography principles

The typography should support an elegant, premium brand impression while
remaining highly readable, especially in the service catalogue and
booking journey.

Use a two-font system: one display or heading family and one
body/interface family.

### 6.2 Approved font pairings

  Style               Heading font         Body font
  ------------------- -------------------- -----------
  Default / Elegant   Playfair Display     DM Sans
  Modern              Manrope              DM Sans
  Editorial           Cormorant Garamond   Inter
  Classic             Libre Baskerville    Lato

The default pairing is **Playfair Display + DM Sans**.

### 6.3 Proposed type scale

  Element               Desktop     Mobile
  ------------------ ---------- ----------
  Hero heading         60--68px   36--42px
  Page heading         44--52px   32--36px
  Section heading      34--40px   26--30px
  Category heading     26--30px   22--26px
  Service name         18--22px   16--19px
  Price                16--18px   15--17px
  Body                     16px   15--16px
  Navigation               14px   14--15px
  Button               14--15px   14--15px
  Labels               12--13px   12--13px

These values are proposed starting values and should be checked in
responsive mockups.

### 6.4 Booking typography

The booking interface prioritizes legibility over decorative typography.
The body/interface font should be used for date labels, time slots,
field labels, validation messages and confirmation details. Display
typography may be used for page headings, but must not compromise
scanning or usability.

### 6.5 Language support

The typography system should provide suitable fallback fonts for Hindi
and other Indian languages. Text wrapping, mixed-language content and
numerals should be tested before launch.

## 7. Layout & Spacing System

### 7.1 Overall layout

-   Proposed maximum content width: 1440px.
-   Desktop horizontal page padding: 64px.
-   Tablet horizontal page padding: 32px.
-   Mobile horizontal page padding: 18px.

The layout should use fluid sizing within the agreed responsive
breakpoints.

### 7.2 Grid system

  Device    Grid
  --------- ------------
  Desktop   12 columns
  Tablet    8 columns
  Mobile    4 columns

### 7.3 Section spacing

  Context                   Desktop   Tablet     Mobile
  --------------------- ----------- -------- ----------
  Major section gap       80--104px     64px   48--56px
  Compact section gap      40--48px     36px   28--32px
  Card gap                     24px     20px   14--16px

### 7.4 Spacing scale

Use the following spacing scale:

`4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 120px`

Components should use these shared spacing values rather than
introducing arbitrary one-off spacing.

### 7.5 Service catalogue grid

  Device    Service grid
  --------- ---------------------------------------------------
  Desktop   3 columns
  Tablet    2 columns
  Mobile    1--2 columns, depending on card width and content

Two service-card presentations are supported:

-   **Image-led card:** stronger imagery and more editorial
    presentation.
-   **Compact card:** denser service discovery where the merchant has a
    larger catalogue.

### 7.6 Service detail layout

Desktop uses the approved 55--60% media and 40--45% information split.
Mobile stacks the image and service information vertically.

### 7.7 Booking layout

Desktop uses a centered booking composition with service summary, date
selection, time slots and customer details. Mobile uses a single-column
sequence with no horizontal scrolling.

### 7.8 Gallery ratios

Supported gallery image ratios:

-   4:5.
-   1:1.
-   16:9.
-   4:3.

The template may use uniform grids, editorial arrangements or featured
images while preserving the source image's visual integrity.

### 7.9 Responsive breakpoints

  Device category            Width
  ----------------- --------------
  Small mobile          360--389px
  Standard mobile       390--767px
  Tablet               768--1023px
  Desktop             1024--1439px
  Large desktop            1440px+

The design must adapt fluidly between breakpoints rather than depend on
fixed device-specific layouts.

## 8. Component-Level Design Specifications

### 8.1 Header

-   Desktop height: 76--88px.
-   Mobile height: 60--68px.
-   Desktop navigation includes business identity, primary links and
    booking CTA where enabled.
-   Mobile uses a compact menu/drawer.
-   Booking access should remain prominent without overwhelming the
    brand identity.

### 8.2 Hero

Supported compositions:

-   Full-width editorial hero.
-   Split image-and-content hero.
-   Contained minimal hero.

The master template chooses a suitable composition using the merchant's
selected layout and available content. Hero text must remain readable
over or beside imagery.

### 8.3 Service cards

-   Image ratio: 4:5 or 1:1.
-   Corner radius: proposed 4--8px.
-   Use minimal borders and shadows.
-   Service name: approximately 17--20px desktop.
-   Price: approximately 15--17px.
-   Duration: approximately 13--14px.
-   Internal spacing: approximately 12--20px.

Service cards must communicate the service name and relevant
price/duration without requiring a customer to open every detail page.

### 8.4 Service category cards

Category cards should make it easy to navigate service groups. Use
category-relevant imagery where available and maintain consistent visual
treatment across the site.

### 8.5 Buttons

-   Height: approximately 48--52px.
-   Horizontal padding: approximately 20--28px.
-   Corner radius: approximately 3--6px.
-   Text size: approximately 14--15px.
-   Transition duration: approximately 150--250ms.

Supported button styles:

-   Solid.
-   Outlined.
-   Text-link.

Primary actions should be visually distinct. Booking controls must
maintain clear selected, disabled and focus states.

### 8.6 Date picker

The date picker should provide:

-   Month and year navigation.
-   Clearly marked available dates.
-   Clearly disabled unavailable dates.
-   A distinct selected-date state.
-   Touch-friendly controls.

### 8.7 Time slots

Time slots should have distinct available, selected and unavailable
states. They must have adequate touch targets, readable labels and clear
feedback when a slot is no longer available.

### 8.8 Booking form

The booking form collects:

-   Customer name.
-   Customer phone number.
-   Selected service.
-   Selected date.
-   Selected time.

The selected service/date/time should be visible for review before
confirmation. Fields should be approximately 48--52px high, subject to
accessibility and responsive testing.

### 8.9 Booking confirmation

The confirmation view should show:

-   Booking reference.
-   Business name.
-   Service.
-   Date and time.
-   Business contact information.
-   Clear instructions to call the business to request cancellation or
    rescheduling.

There must be no customer-side cancellation or rescheduling controls.

### 8.10 Portfolio gallery

Supported presentations:

-   Uniform grid.
-   Editorial gallery.
-   Featured-image arrangement.

Use lazy loading for below-the-fold images. Video should use poster
imagery and deferred loading; do not autoplay with sound.

### 8.11 Testimonials

-   Use merchant-provided testimonials.
-   Obtain permission for customer names, photographs and quoted
    feedback.
-   Do not invent ratings or customer reviews.
-   Do not imply a review has been independently verified if it has not.

### 8.12 Specialists/team cards

Specialist or team presentation is optional. It is informational only in
V1 and must not imply staff selection or staff-specific appointment
scheduling.

### 8.13 Contact and location

Present the business address, phone number, opening hours and supported
contact links. Phone and WhatsApp actions should be easy to use on
mobile.

### 8.14 Footer

Supported styles:

-   Light.
-   Dark.
-   Editorial.

The footer should contain useful business and navigation information
without becoming cluttered.

### 8.15 Floating actions

A restrained floating Book or WhatsApp action may be used where
appropriate. It must not obscure important content, form controls or
booking actions.

### 8.16 Motion

-   Use restrained transitions, generally around 150--300ms.
-   Respect reduced-motion preferences.
-   Avoid unnecessary movement in the booking journey.
-   Do not make essential information dependent on animation.

## 9. Merchant Setup, Content & Data Requirements

### 9.1 Reuse existing business information

The setup flow should reuse information already collected in the
Connective Business Profile. Do not ask the merchant to enter the same
information again without a genuine reason.

### 9.2 Business information

Core business information includes:

-   Business name.
-   Business category.
-   Contact number.
-   Address.
-   Opening hours.

Recommended or optional information includes:

-   Logo.
-   WhatsApp number.
-   Email address.
-   Instagram profile and other supported social links.
-   Additional brand and business description.

Required fields should be limited to what is necessary to publish a
coherent website and operate the enabled features.

### 9.3 Brand personality

The merchant should be able to select a guided brand personality:

1.  Premium & Luxurious.
2.  Modern & Contemporary.
3.  Natural & Holistic.
4.  Elegant & Feminine.
5.  Professional & Clean.

This selection informs AI-assisted content and presentation suggestions;
it does not create a separate template.

### 9.4 Service information

Service data should support:

  Field                      Requirement
  -------------------------- --------------------------------
  Service name               Required
  Service category           Required
  Description                Required or AI-assisted
  Price / starting price     Supported
  Duration                   Required for bookable services
  Image                      Recommended
  Inclusions / highlights    Optional
  Preparation instructions   Optional
  Aftercare instructions     Optional

Service-specific content should accommodate hair, skin, spa, bridal,
nail, lash, brow and related offerings.

The system must not invent a price or duration. If a service is
bookable, a valid duration is required before it can be offered for live
booking.

### 9.5 Photography and media

Useful media categories include:

-   Business/interior photographs.
-   Service photographs.
-   Portfolio images.
-   Specialist/team photographs.
-   Lifestyle and brand photographs.

Recommended media guidance:

-   Longer image edge: approximately 1200px or higher where practical.
-   Supported formats: JPEG, PNG and WebP.
-   Hero imagery: wide landscape compositions.
-   Service and portfolio imagery: 4:5 or 1:1.
-   Interior imagery: 16:9 or 4:3.

These are recommendations, not reasons to block a small merchant who
does not have professional photography.

### 9.6 AI-assisted content

AI may help generate or improve:

-   Homepage copy.
-   Service descriptions.
-   About content.
-   Category descriptions.
-   Portfolio captions.
-   FAQs.
-   Booking instructions.
-   Promotional content.

AI must use information supplied by the merchant or otherwise verified
in the platform. It must not invent:

-   Prices.
-   Service durations.
-   Certifications or qualifications.
-   Medical or therapeutic claims.
-   Customer testimonials.
-   Business history.
-   Guaranteed results or before/after outcomes.
-   Business policies.
-   Appointment availability.

Generated content should be reviewable by the merchant before
publication.

### 9.7 AI image enhancement

Image enhancement must not misrepresent the business, service results or
customer appearance. It must not fabricate portfolio outcomes or make an
ordinary result appear guaranteed.

Customer photographs require permission before publication.

### 9.8 Business policies

Merchants should be able to provide relevant policies and instructions,
including:

-   Punctuality.
-   Cancellation and rescheduling.
-   Late arrival.
-   Preparation.
-   Restrictions or service-specific considerations.

The customer-facing website must clearly explain the approved
operational rule: customers call the business to request cancellation or
rescheduling; only the merchant can make those changes in the Connective
app.

### 9.9 Content validation

Use validation to improve completeness and prevent misleading
information, but do not prevent smaller merchants from progressing
solely because they lack professional photographs or optional marketing
content.

## 10. Merchant Website Customization

### 10.1 Customization philosophy

Customization is guided, bounded and safe. Merchants should be able to
give their website a recognizable brand identity without needing to
understand layout systems, typography engineering or responsive design.

The full Pro-level design capability is the product baseline.
Subscription plans may differentiate through capacity, usage limits,
credits and selected entitlements rather than by creating an
unnecessarily fragmented design experience.

### 10.2 Seven approved customization controls

#### 1. Colour theme

-   Soft Luxury.
-   Modern Black.
-   Natural Wellness.
-   Blush Beauty.
-   Clean Minimal.

#### 2. Font style

-   Elegant.
-   Modern.
-   Editorial.
-   Classic.

These map to the approved font pairings in Section 6.

#### 3. Website layout

-   Editorial.
-   Minimal.
-   Contemporary.
-   Classic.

These choices alter the supported presentation composition, not the
underlying page architecture or content capabilities.

#### 4. Service display style

-   Classic Service Grid.
-   Large Imagery.
-   Minimal Service Menu.
-   Editorial Service Display.

#### 5. Header style

-   Minimal.
-   Classic Navigation.
-   Expanded Navigation with category dropdowns.

#### 6. Button style

-   Solid.
-   Outlined.
-   Text-link.

#### 7. Footer style

-   Light.
-   Dark.
-   Editorial.

### 10.3 Recommended default combination

  Setting           Default
  ----------------- ----------------------
  Colour theme      Soft Luxury
  Font style        Elegant
  Website layout    Editorial
  Service display   Classic Service Grid
  Header            Classic Navigation
  Button            Solid
  Footer            Light

This is the recommended default for a new Salon, Spa & Wellness website.

### 10.4 Compatibility and responsive handling

Connective is responsible for:

-   Compatible combinations of the seven settings.
-   Typography and spacing implementation.
-   Responsive behaviour.
-   Component consistency.
-   Accessibility.
-   Booking-interface usability.

The booking interface inherits the website's colour, font, button and
overall visual identity, but retains its standardized booking layout.
There are no extra booking-specific customization controls.

### 10.5 Explicit customization exclusions

Do not provide the following in V1:

-   Arbitrary section rearrangement.
-   Merchant-controlled addition, removal or hiding of template
    sections.
-   Drag-and-drop page building.
-   Manual spacing or sizing controls.
-   Arbitrary font uploads.
-   Custom CSS or code injection.
-   Unrestricted layout editing.

Optional one-tap presets may populate the seven approved settings,
provided they do not introduce hidden or unsupported customization
dimensions.

## 11. Responsive Design Specifications

### 11.1 Responsive principles

The public website must be mobile-first and responsive. Customers should
be able to discover services, understand prices and durations, browse
the portfolio and complete a booking comfortably on any supported
device.

The merchant-facing Appointment Booking screen in the Connective app is
a separate standardized application interface. It is not part of the
public website's responsive design and does not inherit website theme
customization.

### 11.2 Responsive breakpoints

  Device category            Width
  ----------------- --------------
  Small mobile          360--389px
  Standard mobile       390--767px
  Tablet               768--1023px
  Desktop             1024--1439px
  Large desktop            1440px+

### 11.3 Homepage responsiveness

**Desktop** - Editorial hero with split or full-width imagery. - Service
categories and featured services in structured grids. - Portfolio and
testimonials in balanced multi-column layouts. - Clear booking calls to
action throughout the page.

**Tablet** - Hero imagery and text reorganize to maintain visual
balance. - Service grids generally use two columns. - Portfolio layouts
adapt to available width. - Navigation remains accessible without
overcrowding.

**Mobile** - Single-column content flow. - Compact header with logo,
menu and prominent booking access. - Hero image and text stack
vertically where appropriate. - Service categories and featured services
use one or two columns depending on card width. - Booking calls to
action remain easy to find. - Avoid oversized hero sections that push
essential information too far down the page.

### 11.4 Service catalogue and cards

  -----------------------------------------------------------------------
  Element           Desktop           Tablet            Mobile
  ----------------- ----------------- ----------------- -----------------
  Service grid      3 columns         2 columns         1--2 columns

  Card image        4:5 or 1:1        4:5 or 1:1        4:5 or 1:1

  Card spacing      24px              20px              14--16px

  Card information  Name, price,      Same              Same, compact
                    duration                            where needed
  -----------------------------------------------------------------------

Service names and prices must remain readable. Duration should be
visible without requiring customers to open the service detail page.
Cards must not become so dense that service imagery loses its visual
impact.

### 11.5 Service detail pages

**Desktop** - Retain the approved split layout: 55--60% media and
40--45% service information.

**Tablet** - Use a narrower split layout when there is sufficient
space. - Otherwise, stack media and service information.

**Mobile** - Stack image, service information, price, duration and
booking CTA vertically. - Keep the primary booking action prominent. -
Keep descriptions, inclusions, preparation instructions and aftercare
information readable. - Do not hide essential service information behind
unnecessary interactions.

### 11.6 Appointment booking responsiveness

Booking is a critical responsive flow.

**Desktop** - Use a centered, structured layout containing the selected
service summary, date selection, available time slots, customer details
and confirmation action.

**Tablet** - Use a clear single-column or compact two-column
composition. - Prevent the date picker and time slots from becoming
cramped. - Keep the selected service visible throughout the journey
where practical.

**Mobile** - Use a single-column flow. - Present the selected service
clearly. - Make date selection easy to navigate. - Display time slots in
a flexible grid. - Keep customer details and confirmation controls
accessible. - Avoid horizontal scrolling. - Do not require customers to
zoom to select a date, time or form field.

**Approved theme inheritance rule:** The customer-facing booking
interface inherits the merchant's selected website colour theme, font
style, button style and overall brand visual identity. The date picker,
time slots, forms, selected states and confirmation messages use the
same visual system.

The booking interface retains its own standardized, purpose-built
layout. Merchants do not receive separate booking-specific layout
customization controls. Accessibility, clarity and booking usability
take priority over decoration.

The merchant-facing Appointment Booking interface in the Connective app
remains standardized and independent of the public website theme.

### 11.7 Date picker and time slots

-   Date selection must work comfortably on touchscreens.
-   Available, unavailable and selected dates must be visually
    distinguishable.
-   Time slots should reorganize into a flexible grid based on screen
    width.
-   Slot labels must remain readable.
-   Selected and unavailable states must not rely on colour alone.
-   The interface must communicate when no slots are available.
-   If a slot becomes unavailable before confirmation, the customer must
    receive a clear message and be able to choose another slot.

### 11.8 Forms and booking confirmation

**Forms** - Use full-width fields on mobile. - Maintain readable labels
and validation messages. - Use suitable mobile input types, including
telephone input for phone numbers. - Avoid small controls and tightly
packed fields. - Keep name and phone-number requirements clear.

**Booking confirmation** - Display booking reference, business name,
service, date and time. - Show the business contact number. - Clearly
explain that customers must call the business to request cancellation or
rescheduling. - Do not show customer-side cancellation or rescheduling
controls.

### 11.9 Gallery and portfolio

-   Desktop: controlled multi-column or editorial layouts.
-   Tablet: reduced column count with consistent spacing.
-   Mobile: one- or two-column layouts depending on the selected gallery
    presentation.
-   Preserve image proportions and avoid distortion.
-   Use lazy loading for below-the-fold images.
-   Load appropriate image sizes for each device.
-   Videos should use poster images and deferred loading; no autoplay
    with sound.

### 11.10 Contact, location and footer

**Contact and location** - Desktop may use a split information-and-map
layout. - Mobile should stack contact details, address, opening hours
and map. - Phone and WhatsApp links must be easy to tap.

**Footer** - Light, Dark and Editorial footer styles must adapt to
mobile. - Desktop multi-column content should stack logically. -
Important contact and navigation links must remain accessible. - Avoid
excessively tall or cluttered mobile footers.

### 11.11 Touch interaction and accessibility

-   Minimum interactive target size of approximately 44 × 44 CSS pixels.
-   Adequate spacing between adjacent touch controls.
-   No functionality that depends exclusively on hover.
-   Visible keyboard-focus states.
-   Logical keyboard navigation.
-   Semantic page structure and accessible form labels.
-   Sufficient text and interface contrast, targeting WCAG 2.2 AA.
-   Selected, unavailable and error states must be distinguishable
    without relying only on colour.
-   Respect reduced-motion preferences.
-   Avoid unnecessary animation and movement in booking interactions.

### 11.12 Responsive performance and media optimization

-   Responsive image delivery and appropriate image sizes.
-   Modern image formats such as WebP where supported.
-   Lazy loading for below-the-fold images.
-   Priority loading for the main hero image when appropriate.
-   Deferred video loading.
-   Avoid unnecessary JavaScript and oversized media assets.
-   Prevent layout shifts by reserving appropriate image dimensions.
-   Optimize fonts and avoid unnecessary font weights.

Proposed Core Web Vitals targets:

  Metric                                          Target
  --------------------------------- --------------------
  Largest Contentful Paint (LCP)           ≤ 2.5 seconds
  Interaction to Next Paint (INP)     ≤ 200 milliseconds
  Cumulative Layout Shift (CLS)                    ≤ 0.1

These are targets, not guaranteed results. Actual performance depends on
hosting, device capabilities, network conditions and merchant-uploaded
media.

------------------------------------------------------------------------

## 12. Cross-Cutting Product & Technical Requirements

This section collects decisions that affect implementation across
multiple sections.

### 12.1 Public website versus merchant app

  --------------------------------------------------------------------------------------------------------------------------------
  Concern \| Public website \| Connective merchant app \|
  --\|---\|---\|
  Audience \| Customers \| Business owner/merchant \|
  Service discovery \| Yes \| Catalogue management is elsewhere in the app \|
  Growth appointment enquiry \| Customer submits preferred service/date/time \| Appears as a lead in Leads & CRM \|
  Pro live appointment booking \| Customer selects and reserves an available slot \| Appointment Booking screen for Salon Pro \|
  Availability \| Live customer-visible availability on Pro only \| Salon Pro merchant configures availability \|
  Cancellation/rescheduling \| Customer calls business \| Salon Pro merchant performs the action \|
  Clothing merchant workflow \| Customer enquiries/contact \| Leads & CRM on Growth and Pro \|
  Salon Growth workflow \| Appointment enquiry form \| Leads & CRM \|
  Salon Pro workflow \| Live booking journey \| Appointment Booking instead of Leads & CRM \|
  Analytics \| No merchant analytics \| Separate Connective app area, where applicable \|
  Theme \| Customer-facing website theme \| Standardized app UI \|
  Merchant-only controls \| None \| Yes \|
  --------------------------------------------------------------------------------------------------------------------------------

### 12.2 Website analytics

Merchant analytics do not appear on the public website. Analytics are
handled in a separate Connective app screen and are not a website
module.

### 12.3 SEO

SEO implementation is the responsibility of the Connective website
engine. It is not a separate merchant-facing SEO module in this category
design.

The engine should own the technical SEO implementation appropriate to
the platform. Category-specific content such as service names,
descriptions, business details and page content is supplied through
merchant setup and catalogue data.

### 12.4 Website publication and editing

Merchants manage website content and supported configuration through the
Connective app. The workflow includes AI-assisted content, template
selection, guided customization, preview and publish.

V1 does not include a drag-and-drop editor, custom CSS or complex manual
layout controls.

### 12.5 Subscription enforcement

The backend is the source of truth for subscription entitlements. Hiding
a control in the frontend is not sufficient enforcement.

### 12.6 Media and usage costs

Media storage, image processing, AI generation and notification usage
have real operating costs. Explicit quotas, metering and plan limits
must be costed before launch. Do not promise unlimited AI or media
processing without a validated cost model.

### 12.7 Booking reliability

Booking creation must be concurrency-safe. Confirmed appointments must
not be silently invalidated by later availability edits. Booking
activity history and clear customer feedback are required.

### 12.8 Notification channels

Customer and merchant booking notifications are part of the Pro booking
capability. Exact delivery channels, provider selection, reliability
expectations and per-plan usage caps remain to be validated. Do not
assume that automated WhatsApp delivery or conversation tracking is
included.

------------------------------------------------------------------------

## 13. V1 Scope Summary

### 13.1 Included

-   One Salon, Spa & Wellness master website template.
-   Customer-facing homepage and brand presentation.
-   Service catalogue and category pages.
-   Service detail pages.
-   Gallery and portfolio.
-   About, contact, location and business information.
-   Merchant-provided testimonials.
-   FAQs and booking policies.
-   General enquiries and WhatsApp contact.
-   Growth appointment enquiry form with preferred service, date and
    time, delivered to the existing Leads & CRM system.
-   Seven guided website customization controls.
-   Responsive layouts across mobile, tablet and desktop.
-   Pro live appointment booking.
-   Customer selection of one service per booking.
-   Real-time availability presentation.
-   Customer name and phone capture.
-   Immediate confirmation when a slot is successfully reserved.
-   Merchant weekly and date-specific availability management.
-   Merchant appointment views and appointment details.
-   Merchant cancellation and rescheduling.
-   Booking activity history.
-   Booking notifications, subject to validated delivery and usage
    limits.
-   Booking interface theme inheritance from the public website.
-   Category- and plan-dependent merchant app screen selection.
-   Backend entitlement enforcement.

### 13.2 Explicitly excluded from V1

The Growth appointment enquiry form is included, but it does not provide
live availability checking, slot reservation or automatic appointment
confirmation. Those capabilities belong to the Pro live booking system.

-   Multiple category-specific master templates.
-   Customer accounts and login.
-   Customer booking-history portal.
-   Customer-side cancellation and rescheduling.
-   Online deposits and payment processing.
-   Staff selection and staff-specific calendars.
-   Multi-branch scheduling.
-   Room, chair or equipment allocation.
-   Google Calendar integration.
-   Complex recurring appointments.
-   Group-class booking.
-   Memberships and loyalty.
-   POS, billing and inventory.
-   Live Instagram feed API.
-   Automated WhatsApp conversation tracking.
-   Drag-and-drop website editing.
-   Custom CSS or code injection.
-   Arbitrary font uploads.
-   Manual section rearrangement or unrestricted layout editing.
-   Custom domains in V1.

------------------------------------------------------------------------

## 14. Open Validation & Launch Readiness

The following items are not silently treated as finalized implementation
facts. They require validation before launch.

### 14.1 Product and commercial validation

-   Exact booking limits and notification quotas for Pro.
-   Whether any additional booking limits are required for future plans.
-   AI generation credits and image-processing quotas.
-   Media storage limits and overage policy.
-   Notification delivery costs and provider selection.
-   Whether the proposed plan matrix remains commercially viable after
    cost modelling.

### 14.2 Booking technical validation

-   Final booking status enum and lifecycle transitions.
-   Exact availability representation and interval rules.
-   Atomic slot reservation strategy and concurrency handling.
-   Rules for changing availability when confirmed bookings already
    exist.
-   Rescheduling transaction behaviour and audit history.
-   Timezone storage and display strategy.
-   Notification retry and failure handling.
-   Duplicate-submission protection.
-   Booking reference format.
-   Data retention and privacy requirements for customer booking
    information.

### 14.3 Design validation

-   Validate all five colour palettes in actual desktop and mobile
    mockups.
-   Test contrast for all functional states and button combinations.
-   Validate the four font pairings, including Indian-language fallback.
-   Validate proposed type sizes, spacing and breakpoints on real
    devices.
-   Confirm booking controls remain usable with the inherited brand
    themes.
-   Confirm the 44 × 44px target guidance and WCAG 2.2 AA expectations
    in implementation.
-   Test performance targets with realistic merchant-uploaded imagery.

### 14.4 Content, legal and operational validation

-   Confirm merchant consent and customer permission requirements for
    testimonials and photographs.
-   Review policy wording for cancellation, rescheduling, late arrival
    and preparation.
-   Ensure AI-generated copy does not make unsupported medical,
    therapeutic or guaranteed-result claims.
-   Confirm privacy notices and data handling for customer names and
    phone numbers.
-   Validate the customer notification wording and the business contact
    details shown on confirmation.

------------------------------------------------------------------------

## 15. Final Product Direction

The Salon, Spa & Wellness website should be a polished, mobile-first
customer acquisition and appointment-booking experience for independent
and growing local service businesses.

The public website helps customers understand the business, explore
services, view work, build confidence and contact or book the business.
The Connective merchant app gives the business owner the tools to
configure availability and manage appointments.

The product deliberately avoids becoming a full salon-management suite
in V1. It focuses on a clear service catalogue, strong presentation,
reliable appointment booking and a manageable merchant workflow.

The design system is guided rather than unrestricted: one master
template, seven customization controls, a consistent responsive system
and a booking interface that inherits the website's visual identity
while preserving a standardized, usable booking flow.

**Core principle:** a premium customer experience for the business,
without requiring the business owner to become a web designer or
scheduling-software specialist.
