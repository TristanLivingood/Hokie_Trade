/*
 * AI-generated tests (course AI policy attribution)
 * Tool: Claude Code (Claude Opus 5.5), December 2026.
 * Prompt: "Implement 'Create a listing': a '+ Sell' button on Browse opens a
 *   form with title, course number, price, category (textbook, supplies,
 *   dorm, service), condition and emoji/photo. New listings show up in Browse
 *   right away and can be searched by course number. Testable functions:
 *   validateListing(), createListing(), and the existing filter/search logic
 *   as an integration test."
 * Covers: US-005 through US-007 in docs/requirements/create-listing-user-stories.md
 *   and ADR-0002 in docs/design/ADR-0002-create-listing.md.
 * Reviewed and run by the team before committing; see the PR for the review.
 */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  validateListing, createListing, filterListings, normalizeCourse,
  sellerNameFromEmail, emptyListingDraft, TITLE_MAX, DESC_MAX,
} = require(process.env.HOKIE_LISTING_MODEL);

const now = Date.parse('2026-12-01T15:00:00Z');
const textbook = {
  ...emptyListingDraft(),
  title: 'Software Engineering textbook',
  course: 'CS 3704',
  price: '40',
  category: 'textbook',
  condition: 'good',
  emoji: '📘',
};
const seed = [
  { id: 0, emoji: '📘', title: 'CS 3704 Software Engineering Textbook', course: 'CS 3704', price: 45, seller: 'Jordan Carter', desc: 'Used one semester.' },
  { id: 1, emoji: '🛋️', title: 'Mini Fridge — dorm size', course: '', price: 60, seller: 'Maria Lopez', desc: 'Pickup near West AJ.' },
  { id: 2, emoji: '📐', title: 'MATH 2114 Notes + Old Exams', course: 'MATH 2114', price: 15, seller: 'Sam Patel', desc: 'PDF delivery.' },
];

// ---------- normalizeCourse ----------

test('normalizeCourse accepts common spellings and rejects non-course text', () => {
  for (const input of ['CS 3704', 'cs3704', ' cs  3704 ', 'CS-3704', 'cs - 3704']) {
    assert.equal(normalizeCourse(input), 'CS 3704', input);
  }
  assert.equal(normalizeCourse('math 2114'), 'MATH 2114');
  for (const input of ['', 'CS', '3704', 'CS 370', 'CS 37045', 'C 3704', 'COMPSCI 3704', 'CS3704x']) {
    assert.equal(normalizeCourse(input), null, input);
  }
});

// ---------- validateListing ----------

test('validateListing accepts a complete textbook and normalizes its fields', () => {
  const result = validateListing({ ...textbook, title: '  Software   Engineering textbook ', course: 'cs3704', price: '$12.50' });
  assert.equal(result.valid, true);
  assert.deepEqual(result.value, {
    title: 'Software Engineering textbook',
    course: 'CS 3704',
    price: 12.5,
    category: 'textbook',
    condition: 'good',
    emoji: '📘',
    desc: '',
  });
});

test('validateListing reports every missing required field at once', () => {
  const result = validateListing({ ...emptyListingDraft(), emoji: '' });
  assert.equal(result.valid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ['category', 'emoji', 'price', 'title']);
});

test('validateListing enforces title length bounds', () => {
  assert.equal(validateListing({ ...textbook, title: 'ab' }).errors.title.includes('at least'), true);
  assert.equal(validateListing({ ...textbook, title: 'x'.repeat(TITLE_MAX + 1) }).valid, false);
  assert.equal(validateListing({ ...textbook, title: 'x'.repeat(TITLE_MAX) }).valid, true);
});

test('validateListing requires a course number only for textbooks and supplies', () => {
  for (const category of ['textbook', 'supplies']) {
    const result = validateListing({ ...textbook, category, course: '' });
    assert.equal(result.valid, false, category);
    assert.ok(result.errors.course, category);
  }
  const dorm = validateListing({ ...textbook, category: 'dorm', course: '' });
  assert.equal(dorm.valid, true);
  assert.equal(dorm.value.course, '');
  assert.ok(validateListing({ ...textbook, category: 'dorm', course: 'not a course' }).errors.course);
});

test('validateListing accepts only non-negative dollar amounts up to the limit', () => {
  for (const price of ['0', '25', '25.5', '25.50', '$25', '10000']) {
    assert.equal(validateListing({ ...textbook, price }).valid, true, price);
  }
  for (const price of ['', '-5', 'abc', '12.345', '1e3', '10000.01', '25 dollars']) {
    const result = validateListing({ ...textbook, price });
    assert.equal(result.valid, false, price);
    assert.ok(result.errors.price, price);
  }
});

test('validateListing requires condition for physical items but not for services', () => {
  for (const category of ['textbook', 'supplies', 'dorm']) {
    assert.ok(validateListing({ ...textbook, category, condition: '' }).errors.condition, category);
  }
  const service = validateListing({ ...textbook, category: 'service', condition: 'good' });
  assert.equal(service.valid, true);
  assert.equal('condition' in service.value, false, 'services never store a condition');
  assert.ok(validateListing({ ...textbook, condition: 'mint' }).errors.condition);
});

test('validateListing rejects unknown categories, icons, and long descriptions', () => {
  assert.ok(validateListing({ ...textbook, category: 'electronics' }).errors.category);
  assert.ok(validateListing({ ...textbook, emoji: '💣' }).errors.emoji);
  assert.ok(validateListing({ ...textbook, desc: 'x'.repeat(DESC_MAX + 1) }).errors.desc);
  assert.equal(validateListing({ ...textbook, desc: 'x'.repeat(DESC_MAX) }).valid, true);
});

// ---------- createListing ----------

test('createListing prepends a new listing with the next id, seller, and timestamp', () => {
  const result = createListing(seed, textbook, 'hokie22', now);
  assert.equal(result.ok, true);
  assert.equal(result.listing.id, 3);
  assert.equal(result.listing.seller, 'hokie22');
  assert.equal(result.listing.createdAt, now);
  assert.equal(result.listing.course, 'CS 3704');
  assert.equal(result.listings[0], result.listing, 'newest listing is first');
  assert.equal(result.listings.length, seed.length + 1);
});

test('createListing never mutates the input and returns errors for invalid drafts', () => {
  const before = JSON.stringify(seed);
  const ok = createListing(seed, textbook, 'hokie22', now);
  const bad = createListing(seed, { ...textbook, price: '-1' }, 'hokie22', now);
  assert.equal(JSON.stringify(seed), before);
  assert.notEqual(ok.listings, seed);
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.price);
  assert.deepEqual(bad.listings, seed);
});

test('createListing assigns unique ids across repeated posts and into an empty list', () => {
  assert.equal(createListing([], textbook, 'a', now).listing.id, 0);
  let listings = seed;
  const ids = new Set(seed.map(l => l.id));
  for (let i = 0; i < 5; i += 1) {
    const result = createListing(listings, textbook, 'a', now + i);
    assert.equal(ids.has(result.listing.id), false);
    ids.add(result.listing.id);
    listings = result.listings;
  }
});

test('sellerNameFromEmail uses the VT username and falls back safely', () => {
  assert.equal(sellerNameFromEmail('hokie22@vt.edu'), 'hokie22');
  assert.equal(sellerNameFromEmail(''), 'Verified student');
  assert.equal(createListing(seed, textbook, '   ', now).listing.seller, 'Verified student');
});

// ---------- filterListings ----------

test('filterListings matches course, title, and description regardless of case or spacing', () => {
  assert.deepEqual(filterListings(seed, '').map(l => l.id), [0, 1, 2]);
  assert.deepEqual(filterListings(seed, '   ').map(l => l.id), [0, 1, 2]);
  for (const query of ['CS 3704', 'cs3704', 'Cs-3704']) {
    assert.deepEqual(filterListings(seed, query).map(l => l.id), [0], query);
  }
  assert.deepEqual(filterListings(seed, 'fridge').map(l => l.id), [1]);
  assert.deepEqual(filterListings(seed, 'west aj').map(l => l.id), [1]);
  assert.deepEqual(filterListings(seed, 'CHEM 1035'), []);
});

// ---------- Integration: create -> search (US-006) ----------

test('integration: a new listing is immediately findable by any spelling of its course', () => {
  const draft = { ...textbook, title: 'Used SE textbook', course: 'cs3704', desc: '' };
  const { ok, listing, listings } = createListing(seed, draft, sellerNameFromEmail('hokie22@vt.edu'), now);
  assert.equal(ok, true);

  for (const query of ['CS 3704', 'cs3704', 'CS-3704']) {
    const results = filterListings(listings, query);
    assert.deepEqual(results.map(l => l.id), [listing.id, 0], query);
  }
  assert.equal(filterListings(listings, 'MATH 2114').some(l => l.id === listing.id), false);
});

test('integration: an invalid post leaves search results unchanged', () => {
  const result = createListing(seed, { ...textbook, course: '' }, 'hokie22', now);
  assert.equal(result.ok, false);
  assert.deepEqual(filterListings(result.listings, 'CS 3704').map(l => l.id), [0]);
});

test('integration: several posts across categories each appear under their own course', () => {
  let listings = seed;
  const posts = [
    { ...textbook, title: 'Lab goggles', category: 'supplies', course: 'CHEM 1035', condition: 'new', emoji: '🧪' },
    { ...textbook, title: 'Desk lamp', category: 'dorm', course: '', condition: 'fair', emoji: '💡' },
    { ...textbook, title: 'Calc tutoring', category: 'service', course: 'math2114', condition: '', price: '0', emoji: '🎓' },
  ];
  for (const post of posts) {
    const result = createListing(listings, post, 'hokie22', now);
    assert.equal(result.ok, true, post.title);
    listings = result.listings;
  }
  assert.deepEqual(listings.slice(0, 3).map(l => l.title), ['Calc tutoring', 'Desk lamp', 'Lab goggles']);
  assert.deepEqual(filterListings(listings, 'chem1035').map(l => l.title), ['Lab goggles']);
  assert.deepEqual(filterListings(listings, 'MATH 2114').map(l => l.title), ['Calc tutoring', 'MATH 2114 Notes + Old Exams']);
  assert.deepEqual(filterListings(listings, 'lamp').map(l => l.title), ['Desk lamp']);
});
