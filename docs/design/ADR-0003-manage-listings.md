# ADR-0003: Let sellers edit, mark sold, and delete their own listings

- **Status:** Accepted
- **Date:** 2026-12-09
- **Deciders:** Hokie Trade team (Build, System Architect)

> **Update (Dec 13, 2026):** merged into the redesigned marketplace UI (`demo/live-demo-polish`).
> Editing uses the full-screen `src/marketplace/SellScreen.tsx` (opened from the **Sell** button
> in the tab bar), categories are the redesign's eight (Textbooks, Tutoring, Class Supplies,
> Dorm & Life, Housing, Game Day, Apparel, Rides), and each listing has a preferred campus meetup
> spot. Rules below are stated for the merged version.

## Context

ADR-0002 let students post listings, but once posted a listing could never change.
PRODUCT.md section 5.2 also requires "Edit / delete own listings" and "Mark a listing as
Sold", and section 5.3 says Browse shows *active* listings. To support that we needed:

1. A way to know **who owns** a listing. Listings only stored a display name (`seller`),
   which is not unique.
2. A **status** so a sold listing can be hidden without losing its conversation.
3. The detail screen to **reflect edits right away**. `App` used to store a *copy* of the
   open listing (`activeListing`), which would go stale after an edit.
4. **Safe deletes.** Listing IDs are `max + 1`, so deleting the newest listing and
   posting again reuses its ID. Without cleanup, the new listing would inherit the old
   conversation.

Constraints are the same as ADR-0001 and ADR-0002: no backend, no router, no new
dependencies, and logic kept in pure `.ts` files so the Node test runner can cover it.

## Decision

1. **Ownership by normalized email.** `createListing(listings, draft, sellerEmail, now)`
   now takes the signed-in email, stores `ownerEmail` (trimmed and lowercased), and
   derives `seller` from it. `isOwner(listing, viewerEmail)` is the only ownership check.
   Seed listings have no `ownerEmail`, so nobody can change them.
2. **Status field.** `Listing.status?: 'active' | 'sold'` (missing means active, so old
   data still works). `setListingSold(listings, id, sold, viewer, now)` switches it both
   ways.
3. **Visibility rule in one function.** `browseListings(listings, viewer)` returns every
   active listing plus the viewer's own sold ones. Browse runs
   `filterListings(browseListings(...), query)`, so search and visibility can each be
   tested separately.
4. **Owner-checked mutations.** `updateListing`, `setListingSold`, and `deleteListing` all
   return `{ ok: true, listings, listing? }` or
   `{ ok: false, reason: 'not-found' | 'not-owner' | 'invalid', errors?, listings }`. They
   never change their input. The UI hides controls from non-owners, but these functions
   are what actually enforce it, the same approach ADR-0001 used for the meetup reducer.
5. **Edits keep identity.** `updateListing` re-validates with `validateListing`, keeps
   `id`, `seller`, `ownerEmail`, `postedAt`, and `status`, sets `updatedAt`, and keeps the
   listing in the same place in Browse. The listing is rebuilt from the validated fields,
   so a field the new category doesn't use (such as condition for Tutoring) is removed.
6. **Reuse the form.** `SellScreen` takes an optional `initial` draft
   (`draftFromListing(listing)`). If it is given, the form is in edit mode ("Edit
   listing" / "Save changes").
7. **Store the open listing's ID, not a copy.** `App` stores `activeId` and looks up
   `activeListing` from `listings` on every render, so edits and status changes show
   immediately and a deleted listing can't be shown.
8. **Delete removes the conversation too**, and asks for confirmation inside the screen
   (not `Alert.alert`, which does nothing on react-native-web).

### Seller actions on the detail screen

```
Detail screen
 ├─ isOwner(listing, email)?
 │   ├─ yes → MANAGE YOUR LISTING
 │   │        [Edit listing] → SellScreen(initial) → updateListing
 │   │        [Mark as sold | Mark as available again] → setListingSold
 │   │        Delete listing → confirm → deleteListing + drop conversation → Browse
 │   └─ no  → sold? nothing : [Contact Seller]
Browse = filterListings(browseListings(listings, email), query)
```

## Consequences

- **Positive:** Completes PRODUCT.md section 5.2. Ownership, visibility, and every
  mutation are unit-tested without a simulator. Sold listings keep their conversations,
  so ratings and meetups are not lost. The `{ ok, reason }` result has the same shape a
  Firestore call that can fail would need.
- **Negative:** Ownership is only as trustworthy as the simulated login: anyone who types
  the same email "owns" those listings. Real enforcement needs Firebase Auth UIDs and
  Firestore security rules (SYSTEM.md section 2). Delete cannot be undone. The seller sees
  "Your listing" in Browse rather than on a Profile screen.
- **Follow-ups:**
  1. Replace `ownerEmail` with the Firebase Auth `uid` and enforce it in Firestore rules.
  2. Profile screen with active and sold tabs (PRODUCT.md section 5.7).
  3. Tell buyers in open conversations when a listing is marked sold.
  4. Stop reusing IDs (Firestore document IDs, or a counter that only goes up).

## Alternatives Considered

| Alternative | Why rejected |
|-------------|--------------|
| Identify the owner by `seller` display name | Not unique (two "jsmith" accounts on different domains, or edited names). |
| Treat "sold" as delete | Loses the conversation, meetup history, and rating context. PRODUCT.md lists them as separate features. |
| Hide sold listings from the seller too | The seller would have no way to reopen or delete a sold listing without a Profile screen. |
| A separate `EditListingForm` | Would duplicate the create form and risk different rules; an `initial` prop is enough. |
| Confirm deletes with `Alert.alert` | Does nothing on react-native-web, so the delete would happen without a prompt or not at all, depending on the platform. |
| Leave the conversation when deleting | A newly posted listing that reuses the ID would show another seller's messages. |

## Links

- Requirements: [US-008 through US-010](../requirements/manage-listing-user-stories.md)
- Builds on: [ADR-0002](ADR-0002-create-listing.md)
- Product context: `PRODUCT.md` sections 5.2, 5.3, 5.7; `SYSTEM.md` section 2
- Tests: `tests/listing-management.test.cjs`
