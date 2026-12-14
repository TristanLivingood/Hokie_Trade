# ADR-0002: Create listings with a pure listing model and a modal form on Browse

- **Status:** Accepted
- **Date:** 2026-12-09
- **Deciders:** Hokie Trade team (Build, System Architect)

> **Update (Dec 13, 2026):** merged into the redesigned marketplace UI (`demo/live-demo-polish`).
> The form is now the full-screen `src/marketplace/SellScreen.tsx` (opened from the **Sell** button
> in the tab bar), categories are the redesign's eight (Textbooks, Tutoring, Class Supplies,
> Dorm & Life, Housing, Game Day, Apparel, Rides), and each listing has a preferred campus meetup
> spot. Rules below are stated for the merged version.

## Context

Selling is the main purpose of Hokie Trade (PRODUCT.md section 5.2), but the prototype
could not create listings. `App.tsx` held a hard-coded `const listings` array and searched
it with an inline `.filter()` that compared lowercase substrings. This caused three
problems:

1. There was no way to add a listing, so the "sell" half of the marketplace was missing.
2. Search depended on exact spacing: a listing stored as "CS 3704" did not match "cs3704".
3. Conversations were created once at startup for the fixed listing IDs, so a listing
   added later would have no conversation.

Constraints:

- **No new infrastructure:** the prototype has no router (`App.tsx` uses a `Screen` enum),
  no backend, and in-memory state. ADR-0001 made the same choice.
- **Testability:** the CI pipeline (`npm test`) compiles pure `.ts` modules and runs
  Node's built-in test runner without rendering React Native, so testable logic must live
  outside `.tsx` files.
- **Expo Go:** adding a native module such as `expo-image-picker` would mean the team can
  no longer demo in Expo Go and would need a development build.

## Decision

1. **Add a pure module `src/listings/model.ts`** that owns the `Listing` type and three
   functions:
   - `validateListing(draft) -> { valid: true, value } | { valid: false, errors }` takes
     raw string input from the form and returns either a normalized listing or one error
     message per field. All listing rules live here.
   - `createListing(listings, draft, seller, now) -> { ok, listing?, errors?, listings }`
     validates the draft, gives the listing the next numeric ID, and returns a **new**
     array with the listing first. It never changes the input array.
   - `filterListings(listings, query)` lowercases and removes spaces and hyphens from both
     the query and the listing's course, title, and description before comparing them.
2. **Normalize the course number when the listing is saved** (`normalizeCourse`:
   "cs-3704" becomes "CS 3704") so the display is consistent, **and** compare loosely when
   searching, so data that was never normalized (such as the seed listings) still matches.
3. **Move listings into `App` state** (`useState<Listing[]>`). After a successful
   `createListing`, `App` stores the new array and adds a conversation for the new ID.
   `updateConversation` and the thread screen fall back to `createConversation()` if a
   listing has no conversation yet.
4. **Show the form as its own screen** (`src/marketplace/SellScreen.tsx` after the merge;
   originally a `ListingForm` modal), opened from the "Sell" button in the tab bar. It is only mounted while
   open, so cancelling throws the draft away. The form calls `onSubmit(draft)` and
   displays any errors returned; it does not repeat the validation rules.
5. **Use a category icon instead of photo upload** for now. A draft with no `emoji` gets
   its category's icon. The `emoji` field is where a photo URL would go later.

### Data flow

```
Tab bar "Sell" ──> SellScreen (local draft state)
                         │ onSubmit(draft)
                         v
                    App.submitListing
                         │ createListing(listings, draft, email)   (owner + seller name; see ADR-0003)
                         │      └─ validateListing(draft)
                         ├── errors ──> returned to SellScreen, shown per field
                         └── ok ──> setListings(new array)
                                    setConversations({ ..., [id]: createConversation() })
                                    close modal
Browse search ──> filterListings(listings, query) ──> cards (newest first)
```

### Validation rules (from `validateListing`)

| Field | Rule |
|-------|------|
| title | required, 3-80 characters after trimming and collapsing spaces |
| category | one of `textbook`, `supplies`, `dorm`, `service` |
| course | required for textbook/supplies; if present must match `DEPT 1234` (2-5 letters, 4 digits) |
| price | required; `0`-`10000`, up to 2 decimals, optional leading `$` |
| condition | required for physical items (not `service`); one of new / like-new / good / fair |
| emoji | optional; defaults to the category's icon |
| meetSpot | optional; one of the `CAMPUS_LOCATIONS` names |
| desc | optional, 500 characters max |

## Consequences

- **Positive:** Students can now sell, which completes the MVP core loop of list, browse,
  contact, meet, and rate. All rules are unit-tested without a simulator. Course search
  works regardless of how people type the course number. The model's signatures match
  what a Firestore-backed version would need, so moving to a backend mostly means
  replacing the `setListings` call.
- **Negative:** Listings still disappear when the app reloads. IDs are local
  (`max + 1`) and would clash across devices; Firestore document IDs will replace them.
  An emoji is not as informative as a real photo. Search scans every listing, which is fine
  for a prototype but would need an index or pagination (SYSTEM.md section 5) when there
  are many listings.
- **Follow-ups:**
  1. Photo upload with `expo-image-picker` and Firebase Storage (needs a development build).
  2. Edit, delete, and mark-as-sold for your own listings (PRODUCT.md section 5.2). Done in ADR-0003.
  3. Category filter chips on Browse (PRODUCT.md section 5.3).
  4. Save to the Firestore `listings` collection (SYSTEM.md section 3).

## Alternatives Considered

| Alternative | Why rejected |
|-------------|--------------|
| A new `sell` screen in the `Screen` enum | A full-screen route loses Browse context and adds more navigation to `App.tsx`; a modal matches the existing `MeetupForm` pattern. |
| Validate in the form component | Rules in a `.tsx` file cannot run in the Node test runner, and the form and `createListing` could end up with different rules. |
| Only normalize when saving and keep exact substring search | Existing or imported data that was not normalized would silently stop matching. Comparing loosely on search is cheap and more reliable. |
| Add `expo-image-picker` now | It is a native module, so the team would lose Expo Go demos right before the deadline. Deferred to a follow-up. |
| A state library (Redux/Zustand) for listings | One array in `App` state is enough; a new dependency adds cost without meeting any requirement. |

## Links

- Requirements: [US-005 through US-007](../requirements/create-listing-user-stories.md)
- Related design: [ADR-0001](ADR-0001-meetup-tab.md) (same in-memory, no-router constraints)
- Product context: `PRODUCT.md` sections 5.2 and 5.3; `SYSTEM.md` sections 3 and 4
- Tests: `tests/listings.test.cjs`
