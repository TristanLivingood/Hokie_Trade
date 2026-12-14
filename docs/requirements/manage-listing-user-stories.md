# User Stories: Hokie Trade - Manage Your Own Listings

**Scope:** Let the student who posted a listing edit it, mark it as sold (and undo that),
or delete it. Other students cannot change someone else's listing. This completes the
"Edit / delete own listings" and "Mark a listing as Sold" items in PRODUCT.md section 5.2.

> **Update (Dec 13, 2026):** merged into the redesigned marketplace UI (`demo/live-demo-polish`).
> Editing uses the full-screen `src/marketplace/SellScreen.tsx` (opened from the **Sell** button
> in the tab bar), categories are the redesign's eight (Textbooks, Tutoring, Class Supplies,
> Dorm & Life, Housing, Game Day, Apparel, Rides), and each listing has a preferred campus meetup
> spot. Rules below are stated for the merged version.

**Source of truth for behavior:** `src/listings/model.ts` (`isOwner`, `updateListing`,
`setListingSold`, `deleteListing`, `browseListings`, `draftFromListing`),
`src/marketplace/SellScreen.tsx` (shared create/edit form), `App.tsx` (detail screen
actions), and `docs/design/ADR-0003-manage-listings.md`.

**ID allocation:** US-001 to US-004 are the Meeting tab and US-005 to US-007 are Create a
listing. This file continues at `US-008`.

## US-008 - Edit my listing

**Story:** As a seller, I want to edit a listing I posted, so that I can fix mistakes or
lower the price without deleting it and starting over.

**Acceptance Criteria**

1. Given I open a listing I posted, when the detail screen appears, then I see a "Your
   listing" management section with "Edit listing" instead of "Contact Seller".
2. Given I tap "Edit listing", when the form opens, then it is titled "Edit listing" and
   every field is prefilled with the listing's current values.
3. Given I change the price from 40 to 35 and tap "Save changes", when the form closes,
   then the detail screen and the Browse card show $35 immediately, and the listing keeps
   its place in Browse.
4. Given I change the course number, when anyone searches the new course, then the
   listing appears, and it no longer appears under the old course.
5. Given I enter invalid details (the same rules as US-007), when I tap "Save changes",
   then field errors are shown and the saved listing is unchanged.
6. Given I tap Cancel, when the form closes, then the listing is unchanged.
7. Given a listing posted by someone else, when I open it, then no edit, sold, or delete
   controls are shown.

**Priority:** Must-have (MoSCoW)

**Related requirements:** PRODUCT.md section 5.2; US-005, US-007; ADR-0003

**Assumptions / dependencies:** Ownership is the email the student signed in with,
compared without regard to case. The rules are enforced in `updateListing`, not only by
hiding buttons.

## US-009 - Mark my listing as sold

**Story:** As a seller, I want to mark my listing as sold, so that buyers stop contacting
me about an item that is gone.

**Acceptance Criteria**

1. Given my active listing, when I tap "Mark as sold", then the detail screen shows a
   "Marked as sold" banner and the button changes to "Mark as available again".
2. Given my listing is sold, when another student browses or searches, then it does not
   appear.
3. Given my listing is sold, when I browse, then I still see it with a "SOLD" tag, dimmed,
   so I can reopen or delete it.
4. Given my sold listing, when I tap "Mark as available again", then it is active and
   visible to everyone again.
5. Given a sold listing, when its detail screen is shown to someone who is not the owner,
   then "Contact Seller" is not offered.

**Priority:** Must-have (MoSCoW)

**Related requirements:** PRODUCT.md sections 5.2 and 5.3 ("Browse all active listings");
ADR-0003

**Assumptions / dependencies:** "Sold" is a status on the listing, not a deletion, so
existing conversations and meetups for it are kept.

## US-010 - Delete my listing

**Story:** As a seller, I want to delete a listing I no longer want to offer, so that it
is removed from Hokie Trade completely.

**Acceptance Criteria**

1. Given my listing, when I tap "Delete listing", then I am asked to confirm with "Delete
   this listing? This can't be undone." and Cancel and Delete buttons.
2. Given the confirmation, when I tap Cancel, then nothing is deleted.
3. Given the confirmation, when I tap Delete, then I return to Browse and the listing no
   longer appears for anyone, in any search.
4. Given a listing is deleted, when a new listing is later posted, then the new listing
   starts with an empty conversation and does not inherit the deleted listing's messages
   or meetups.
5. Given a listing that is not mine, then I cannot delete it.

**Priority:** Must-have (MoSCoW)

**Related requirements:** PRODUCT.md section 5.2; ADR-0003

**Assumptions / dependencies:** Delete is permanent in this prototype (no undo or trash).
The confirmation is shown inside the screen rather than with `Alert`, so it behaves the
same on iOS, Android, and web.

## Non-Goals and Out of Scope

- Telling buyers who already messaged that the item sold.
- A "Profile" screen listing my active and sold items (PRODUCT.md section 5.7). For now,
  my own listings are tagged "Your listing" in Browse.
- An "Unavailable" status separate from "Sold".
- Undoing a delete.
- Server-side permission checks (Firestore rules, SYSTEM.md section 2); the prototype has
  no backend.

## Traceability

| Story | Design decision | Code | Tests (`tests/listing-management.test.cjs`) |
|-------|-----------------|------|---------------------------------------------|
| US-008 | ADR-0003: reuse `SellScreen` with `initial`; `updateListing` keeps identity | `src/listings/model.ts`, `SellScreen.tsx`, `App.tsx` | `draftFromListing round-trips...`, `updateListing saves...`, `updateListing rejects...`, `drops the condition...`, `only the owner can edit...` |
| US-009 | ADR-0003: `status` field + `browseListings` visibility rule | `src/listings/model.ts`, `App.tsx` | `marking sold hides...`, `only the owner can mark...` |
| US-010 | ADR-0003: owner-checked delete; conversation removed with it | `src/listings/model.ts`, `App.tsx` | `deleteListing removes only...` |
| All | ADR-0003: ownership by normalized email | `isOwner` | `a created listing is owned...`, `nobody owns seed listings...`, `integration: post, edit course, mark sold, reopen, and delete...` |
