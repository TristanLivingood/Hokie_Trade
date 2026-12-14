# User Stories: Hokie Trade - Create a Listing

**Scope:** Let a verified student post an item or service for sale from Browse. A new
listing appears in Browse right away and can be found by course number. This closes the
largest MVP gap: before this enhancement Browse showed only hard-coded mock listings, so
nobody could sell anything.

> **Update (Dec 13, 2026):** merged into the redesigned marketplace UI (`demo/live-demo-polish`).
> The form is now the full-screen `src/marketplace/SellScreen.tsx` (opened from the **Sell** button
> in the tab bar), categories are the redesign's eight (Textbooks, Tutoring, Class Supplies,
> Dorm & Life, Housing, Game Day, Apparel, Rides), and each listing has a preferred campus meetup
> spot. Rules below are stated for the merged version.

**Source of truth for behavior:** `src/listings/model.ts` (`validateListing`,
`createListing`, `filterListings`), `src/marketplace/SellScreen.tsx` (form UI), and
`docs/design/ADR-0002-create-listing.md` (design decision).

**ID allocation:** US-001 through US-004 are used by the Meeting tab
(`meetup-tab-user-stories.md`). This file continues at `US-005`.

## US-005 - Post a listing from Browse

**Story:** As a verified VT student, I want to post an item or service with a title,
course number, price, category, condition, and meetup spot, so that other students can find it
and contact me to buy it.

**Acceptance Criteria**

1. Given I am signed in, when any main tab is shown, then a "Sell" button is visible in the
   middle of the tab bar.
2. Given I tap "Sell", when the form opens, then I see fields for title, category (the eight
   marketplace categories), course number, price, condition (for physical items),
   preferred meetup spot, and an optional description. The listing's icon comes from its
   category.
3. Given I complete every required field with valid values, when I tap "Post listing",
   then the form closes and my listing is the first card in Browse, showing its title,
   course, category, my VT username as the seller, and the price.
4. Given I tap Cancel, when I reopen "Sell", then the form is empty
   and no listing was created.
5. Given I open my new listing, when the detail screen appears, then it shows the course,
   category, condition, and description, and "Contact Seller" opens a conversation for
   that listing.

**Priority:** Must-have (MoSCoW)

**Related requirements:** PRODUCT.md section 5.2 (Listings); ADR-0002

**Assumptions / dependencies:** The seller name comes from the email used at sign-in.
Listings live in memory like the rest of the prototype and reset when the app reloads.

## US-006 - Find a new listing by course number

**Story:** As a buyer, I want listings I search for by course number to include ones that
were just posted, so that I can find textbooks and supplies for my class.

**Acceptance Criteria**

1. Given I'm a verified student, when I submit a listing with course "CS 3704", then it
   appears when anyone searches "CS 3704".
2. Given a listing with course "CS 3704", when I search "cs3704", "CS 3704", or "CS-3704",
   then the listing appears in all three cases (search ignores case, spaces, and hyphens).
3. Given a seller types the course as "cs3704", when the listing is saved, then the course
   is stored and displayed as "CS 3704".
4. Given a search that matches nothing, when Browse updates, then I see a "No listings
   match" message instead of an empty list.
5. Given several listings, when Browse shows them, then the newest listing appears first.

**Priority:** Must-have (MoSCoW)

**Related requirements:** PRODUCT.md section 5.3 (Browse & Search); ADR-0002

**Assumptions / dependencies:** Search checks the course number, title, and description.
Category filtering in PRODUCT.md section 5.3 is a separate, later story.

## US-007 - Get clear feedback on invalid listing details

**Story:** As a seller, I want to see what is wrong with my listing before it is posted,
so that buyers only see complete and accurate listings.

**Acceptance Criteria**

1. Given the title is empty, shorter than 3 characters, or longer than 80, when I tap
   "Post listing", then an error appears under Title and no listing is created.
2. Given the category is Textbooks or Class Supplies and the course number is empty, when
   I submit, then I am told a course number is required. Given any other category, then the
   course number is optional.
3. Given the course number is filled in but is not in the form `DEPT 1234` (2-5 letters, 4
   digits), when I submit, then I see "Use a course number like CS 3704."
4. Given a price that is empty, negative, not a number, has more than two decimal places,
   or is over $10,000, when I submit, then an error appears under Price. A price of 0 is
   allowed and shows as "Free".
5. Given a physical item (Textbooks, Class Supplies, Dorm & Life, Game Day, Apparel)
   without a condition, when I submit, then I am asked to choose a condition. Given
   Tutoring, Housing, or Rides, then no condition field is shown and no condition is stored.
6. Given several fields are invalid, when I submit, then every invalid field shows its own
   error at once, along with a summary of how many need fixing. Editing a field clears
   that field's error.

**Priority:** Must-have (MoSCoW)

**Related requirements:** PRODUCT.md section 5.2; ADR-0002

**Assumptions / dependencies:** All rules are enforced in `validateListing`. The form only
displays the errors it returns, so the rules have one place to live and to test.

## Non-Goals and Out of Scope

- Photo upload. It needs `expo-image-picker` (a native module, so a development build) and
  Firebase Storage. A category icon stands in for now; see ADR-0002.
- Editing, deleting, or marking a listing Sold: see US-008 to US-010 in
  `manage-listing-user-stories.md`.
- Category filter chips on Browse (PRODUCT.md section 5.3, later story).
- Saving listings to a backend (Firestore) or syncing between devices.
- Moderation, reporting, or price suggestions.

## Traceability

| Story | Design decision | Code | Tests (`tests/listings.test.cjs`) |
|-------|-----------------|------|-----------------------------------|
| US-005 | ADR-0002: modal form launched from Browse; listings move into `App` state | `App.tsx`, `src/marketplace/SellScreen.tsx` | `createListing prepends...`, `createListing never mutates...`, `assigns unique ids...`, `sellerNameFromEmail...` |
| US-006 | ADR-0002: normalize course on write, compact match on read | `src/listings/model.ts` (`normalizeCourse`, `filterListings`) | `normalizeCourse...`, `filterListings...`, all three `integration:` tests |
| US-007 | ADR-0002: one pure `validateListing` returning per-field errors | `src/listings/model.ts` (`validateListing`) | all `validateListing...` tests |
