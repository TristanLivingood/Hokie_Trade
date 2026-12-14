/*
 * AI-generated tests (course AI policy attribution)
 * Tool: Claude Code (Claude Opus 5.5), December 2026.
 * Prompt: "From seller side, be able to mark item as sold or delete the
 *   listing or edit it"
 * Covers: US-008 through US-010 in docs/requirements/manage-listing-user-stories.md
 *   and ADR-0003 in docs/design/ADR-0003-manage-listings.md.
 * Updated with Claude Code when merging into the redesigned UI. Prompt: "merge
 *   these so it has all the features and the new ui is in" (category names
 *   now match the redesign; createdAt was renamed postedAt).
 * Reviewed and run by the team before committing; see the PR for the review.
 */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  createListing, updateListing, setListingSold, deleteListing, draftFromListing,
  browseListings, filterListings, isOwner, isSold, emptyListingDraft,
} = require(process.env.HOKIE_LISTING_MODEL);

const now = Date.parse('2026-12-01T15:00:00Z');
const later = now + 60_000;
const me = 'Hokie22@vt.edu';
const other = 'someone@vt.edu';
const textbook = {
  ...emptyListingDraft(),
  title: 'Software Engineering textbook',
  course: 'CS 3704',
  price: '40',
  category: 'Textbooks',
  condition: 'good',
  emoji: '📘',
};
const seed = [
  { id: 0, emoji: '📘', title: 'CS 3704 Software Engineering Textbook', course: 'CS 3704', price: 45, seller: 'Jordan Carter', desc: '' },
];

/** Seed + one listing owned by `me`. */
function withMine(draft = textbook) {
  const result = createListing(seed, draft, me, now);
  assert.equal(result.ok, true);
  return { listings: result.listings, mine: result.listing };
}

// ---------- Ownership ----------

test('a created listing is owned by the poster, case-insensitively, and starts active', () => {
  const { mine } = withMine();
  assert.equal(mine.ownerEmail, 'hokie22@vt.edu');
  assert.equal(mine.seller, 'Hokie22');
  assert.equal(mine.status, 'active');
  assert.equal(isOwner(mine, 'hokie22@vt.edu'), true);
  assert.equal(isOwner(mine, '  HOKIE22@VT.EDU '), true);
  assert.equal(isOwner(mine, other), false);
  assert.equal(isOwner(mine, ''), false);
});

test('nobody owns seed listings, so nobody can change them', () => {
  assert.equal(isOwner(seed[0], me), false);
  assert.equal(updateListing(seed, 0, textbook, me, now).reason, 'not-owner');
  assert.equal(setListingSold(seed, 0, true, me, now).reason, 'not-owner');
  assert.equal(deleteListing(seed, 0, me).reason, 'not-owner');
});

// ---------- Edit (US-008) ----------

test('draftFromListing round-trips a saved listing back into form input', () => {
  const { mine } = withMine({ ...textbook, price: '12.50', desc: 'Some notes' });
  assert.deepEqual(draftFromListing(mine), { ...textbook, price: '12.5', desc: 'Some notes' });
  assert.deepEqual(draftFromListing(seed[0]).category, '');
});

test('updateListing saves new details but keeps identity, owner, status, and position', () => {
  const { listings, mine } = withMine();
  const result = updateListing(listings, mine.id, { ...textbook, title: 'SE textbook, 2nd ed', price: '35' }, me, later);
  assert.equal(result.ok, true);
  const saved = result.listings[0];
  assert.equal(saved.id, mine.id);
  assert.equal(saved.title, 'SE textbook, 2nd ed');
  assert.equal(saved.price, 35);
  assert.equal(saved.seller, mine.seller);
  assert.equal(saved.ownerEmail, mine.ownerEmail);
  assert.equal(saved.postedAt, now);
  assert.equal(saved.updatedAt, later);
  assert.equal(saved.status, 'active');
  assert.deepEqual(result.listings.map(l => l.id), listings.map(l => l.id), 'order unchanged');
  assert.equal(listings[0].title, textbook.title, 'input not mutated');
});

test('updateListing rejects invalid details with field errors and changes nothing', () => {
  const { listings, mine } = withMine();
  const result = updateListing(listings, mine.id, { ...textbook, price: '-3', title: '' }, me, later);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'invalid');
  assert.deepEqual(Object.keys(result.errors).sort(), ['price', 'title']);
  assert.deepEqual(result.listings, listings);
});

test('updateListing drops the condition when a listing is changed to tutoring', () => {
  const { listings, mine } = withMine();
  const result = updateListing(listings, mine.id, { ...textbook, category: 'Tutoring' }, me, later);
  assert.equal(result.ok, true);
  assert.equal('condition' in result.listing, false);
});

test('only the owner can edit, and unknown ids are reported', () => {
  const { listings, mine } = withMine();
  assert.equal(updateListing(listings, mine.id, textbook, other, later).reason, 'not-owner');
  assert.equal(updateListing(listings, 999, textbook, me, later).reason, 'not-found');
});

// ---------- Mark as sold (US-009) ----------

test('marking sold hides the listing from others but not from the seller, and can be undone', () => {
  const { listings, mine } = withMine();
  const sold = setListingSold(listings, mine.id, true, me, later);
  assert.equal(sold.ok, true);
  assert.equal(isSold(sold.listing), true);
  assert.equal(sold.listing.updatedAt, later);

  assert.equal(browseListings(sold.listings, other).some(l => l.id === mine.id), false);
  assert.equal(browseListings(sold.listings, me).some(l => l.id === mine.id), true);

  const reopened = setListingSold(sold.listings, mine.id, false, me, later + 1);
  assert.equal(reopened.listing.status, 'active');
  assert.equal(browseListings(reopened.listings, other).some(l => l.id === mine.id), true);
});

test('only the owner can mark a listing sold', () => {
  const { listings, mine } = withMine();
  const result = setListingSold(listings, mine.id, true, other, later);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'not-owner');
  assert.equal(isSold(result.listings[0]), false);
});

// ---------- Delete (US-010) ----------

test('deleteListing removes only the owner’s listing without mutating the input', () => {
  const { listings, mine } = withMine();
  const result = deleteListing(listings, mine.id, me);
  assert.equal(result.ok, true);
  assert.deepEqual(result.listings.map(l => l.id), [0]);
  assert.equal(listings.length, 2, 'input not mutated');
  assert.equal(deleteListing(listings, mine.id, other).reason, 'not-owner');
  assert.equal(deleteListing(result.listings, mine.id, me).reason, 'not-found', 'second delete is a no-op');
});

// ---------- Integration: the full seller lifecycle with search ----------

test('integration: post, edit course, mark sold, reopen, and delete as seen through search', () => {
  const visible = (listings, viewer, query) =>
    filterListings(browseListings(listings, viewer), query).map(l => l.title);

  let { listings, mine } = withMine();
  assert.deepEqual(visible(listings, other, 'cs3704'), [textbook.title, seed[0].title]);

  // Edit: move the listing to a different course. Search follows the edit.
  listings = updateListing(listings, mine.id, { ...textbook, course: 'math 2114', title: 'Linear algebra book' }, me, later).listings;
  assert.deepEqual(visible(listings, other, 'cs3704'), [seed[0].title]);
  assert.deepEqual(visible(listings, other, 'MATH 2114'), ['Linear algebra book']);

  // Sold: buyers can no longer find it, the seller still can.
  listings = setListingSold(listings, mine.id, true, me, later).listings;
  assert.deepEqual(visible(listings, other, 'MATH 2114'), []);
  assert.deepEqual(visible(listings, me, 'MATH 2114'), ['Linear algebra book']);

  // Reopen, then delete: gone for everyone.
  listings = setListingSold(listings, mine.id, false, me, later).listings;
  assert.deepEqual(visible(listings, other, 'MATH 2114'), ['Linear algebra book']);
  listings = deleteListing(listings, mine.id, me).listings;
  assert.deepEqual(visible(listings, me, 'MATH 2114'), []);
  assert.deepEqual(visible(listings, other, ''), [seed[0].title]);
});
