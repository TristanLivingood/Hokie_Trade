/**
 * Pure listing logic: validation, creation, and search. No React imports, so
 * everything here is unit-testable with Node's built-in test runner.
 */

export const LISTING_CATEGORIES = [
  { id: 'textbook', label: 'Textbook' },
  { id: 'supplies', label: 'Supplies' },
  { id: 'dorm', label: 'Dorm Gear' },
  { id: 'service', label: 'Service' },
] as const;

export const LISTING_CONDITIONS = [
  { id: 'new', label: 'New' },
  { id: 'like-new', label: 'Like new' },
  { id: 'good', label: 'Good' },
  { id: 'fair', label: 'Fair' },
] as const;

export const LISTING_EMOJIS = ['📘', '📐', '🧪', '💻', '🎒', '🛋️', '💡', '🧺', '🚲', '🎓'] as const;

export type ListingCategory = (typeof LISTING_CATEGORIES)[number]['id'];
export type ListingCondition = (typeof LISTING_CONDITIONS)[number]['id'];

export type Listing = {
  id: number;
  emoji: string;
  title: string;
  course: string; // Normalized "DEPT 1234", or '' when not tied to a course.
  price: number;
  seller: string;
  desc: string;
  category?: ListingCategory;
  condition?: ListingCondition; // Omitted for services.
  createdAt?: number;
  updatedAt?: number;
  /** Normalized email of the student who posted it. Seed listings have none. */
  ownerEmail?: string;
  /** Missing means 'active'. Sold listings are hidden from other students. */
  status?: ListingStatus;
};

export type ListingStatus = 'active' | 'sold';

/** Raw form input. Everything is a string because it comes from TextInputs. */
export type ListingDraft = {
  title: string;
  course: string;
  price: string;
  category: string;
  condition: string;
  emoji: string;
  desc: string;
};

export type ListingField = keyof ListingDraft;
export type ListingErrors = Partial<Record<ListingField, string>>;

export type ValidListing = Omit<Listing, 'id' | 'seller' | 'createdAt' | 'updatedAt' | 'ownerEmail' | 'status'> & {
  category: ListingCategory;
};

export type ListingValidation =
  | { valid: true; value: ValidListing }
  | { valid: false; errors: ListingErrors };

export const TITLE_MIN = 3;
export const TITLE_MAX = 80;
export const DESC_MAX = 500;
export const PRICE_MAX = 10000;

const COURSE_PATTERN = /^([A-Za-z]{2,5})\s*-?\s*(\d{4})$/;
const PRICE_PATTERN = /^\$?\s*(\d+)(\.\d{1,2})?$/;

/** Courses are required for items that are tied to a class. */
export const courseRequired = (category: string) =>
  category === 'textbook' || category === 'supplies';

/** Services (tutoring, notes) have no physical condition. */
export const conditionRequired = (category: string) =>
  category !== '' && category !== 'service';

/** "cs3704", "CS-3704", " cs  3704 " -> "CS 3704". Returns null if not a course number. */
export function normalizeCourse(input: string): string | null {
  const match = COURSE_PATTERN.exec(input.trim());
  return match ? `${match[1].toUpperCase()} ${match[2]}` : null;
}

export function emptyListingDraft(): ListingDraft {
  return { title: '', course: '', price: '', category: '', condition: '', emoji: LISTING_EMOJIS[0], desc: '' };
}

/** Validates raw form input and returns either field errors or a normalized listing. */
export function validateListing(draft: ListingDraft): ListingValidation {
  const errors: ListingErrors = {};

  const title = draft.title.trim().replace(/\s+/g, ' ');
  if (!title) errors.title = 'Enter a title.';
  else if (title.length < TITLE_MIN) errors.title = `Title must be at least ${TITLE_MIN} characters.`;
  else if (title.length > TITLE_MAX) errors.title = `Title must be ${TITLE_MAX} characters or fewer.`;

  const category = LISTING_CATEGORIES.find(c => c.id === draft.category)?.id;
  if (!category) errors.category = 'Choose a category.';

  let course = '';
  if (draft.course.trim()) {
    const normalized = normalizeCourse(draft.course);
    if (normalized) course = normalized;
    else errors.course = 'Use a course number like CS 3704.';
  } else if (category && courseRequired(category)) {
    errors.course = 'Textbooks and supplies need a course number, like CS 3704.';
  }

  let price = NaN;
  const priceMatch = PRICE_PATTERN.exec(draft.price.trim());
  if (!draft.price.trim()) errors.price = 'Enter a price (0 for free).';
  else if (!priceMatch) errors.price = 'Enter a price in dollars, like 25 or 12.50.';
  else {
    price = Number(priceMatch[1] + (priceMatch[2] ?? ''));
    if (price > PRICE_MAX) errors.price = `Price must be $${PRICE_MAX.toLocaleString('en-US')} or less.`;
  }

  let condition: ListingCondition | undefined;
  if (category && conditionRequired(category)) {
    condition = LISTING_CONDITIONS.find(c => c.id === draft.condition)?.id;
    if (!condition) errors.condition = 'Choose the item condition.';
  }

  const emoji = LISTING_EMOJIS.find(e => e === draft.emoji);
  if (!emoji) errors.emoji = 'Choose an icon for your listing.';

  const desc = draft.desc.trim();
  if (desc.length > DESC_MAX) errors.desc = `Description must be ${DESC_MAX} characters or fewer.`;

  if (Object.keys(errors).length > 0 || !category || !emoji) return { valid: false, errors };
  return {
    valid: true,
    value: { title, course, price, category, ...(condition ? { condition } : {}), emoji, desc },
  };
}

export type CreateListingResult =
  | { ok: true; listing: Listing; listings: Listing[] }
  | { ok: false; errors: ListingErrors; listings: Listing[] };

/**
 * Validates the draft and, if valid, returns a new array with the listing
 * first (Browse shows newest first). The input array is never mutated.
 * `sellerEmail` becomes the owner; the display name is its VT username.
 */
export function createListing(
  listings: readonly Listing[],
  draft: ListingDraft,
  sellerEmail: string,
  now: number = Date.now(),
): CreateListingResult {
  const result = validateListing(draft);
  if (!result.valid) return { ok: false, errors: result.errors, listings: [...listings] };
  const id = listings.reduce((max, l) => Math.max(max, l.id), -1) + 1;
  const ownerEmail = normalizeEmail(sellerEmail);
  const listing: Listing = {
    ...result.value,
    id,
    seller: sellerNameFromEmail(sellerEmail),
    createdAt: now,
    status: 'active',
    ...(ownerEmail ? { ownerEmail } : {}),
  };
  return { ok: true, listing, listings: [listing, ...listings] };
}

// ---------- Seller actions: edit, mark sold, delete ----------

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Only the student who posted a listing may change it. Seed listings have no owner. */
export function isOwner(listing: Listing, viewerEmail: string): boolean {
  const viewer = normalizeEmail(viewerEmail);
  return !!viewer && !!listing.ownerEmail && listing.ownerEmail === viewer;
}

export const isSold = (listing: Listing) => listing.status === 'sold';

export type ListingMutation =
  | { ok: true; listings: Listing[]; listing?: Listing }
  | { ok: false; reason: 'not-found' | 'not-owner' | 'invalid'; errors?: ListingErrors; listings: Listing[] };

function findOwned(listings: readonly Listing[], id: number, viewerEmail: string) {
  const listing = listings.find(l => l.id === id);
  if (!listing) return { reason: 'not-found' as const };
  if (!isOwner(listing, viewerEmail)) return { reason: 'not-owner' as const };
  return { listing };
}

/** Turns a saved listing back into form input so the edit form can be prefilled. */
export function draftFromListing(listing: Listing): ListingDraft {
  return {
    title: listing.title,
    course: listing.course,
    price: String(listing.price),
    category: listing.category ?? '',
    condition: listing.condition ?? '',
    emoji: listing.emoji,
    desc: listing.desc,
  };
}

/**
 * Replaces the editable fields of an owned listing. Identity (id, seller,
 * owner), creation time, status, and its position in Browse are kept.
 */
export function updateListing(
  listings: readonly Listing[],
  id: number,
  draft: ListingDraft,
  viewerEmail: string,
  now: number = Date.now(),
): ListingMutation {
  const found = findOwned(listings, id, viewerEmail);
  if (!found.listing) return { ok: false, reason: found.reason, listings: [...listings] };
  const result = validateListing(draft);
  if (!result.valid) return { ok: false, reason: 'invalid', errors: result.errors, listings: [...listings] };
  const { id: keepId, seller, createdAt, ownerEmail, status } = found.listing;
  // Built from scratch so a field cleared in the form (e.g. condition when
  // switching to Service) does not linger from the old version.
  const listing: Listing = { ...result.value, id: keepId, seller, createdAt, ownerEmail, status, updatedAt: now };
  return { ok: true, listing, listings: listings.map(l => (l.id === id ? listing : l)) };
}

/** Marks an owned listing sold, or (sold = false) puts it back on sale. */
export function setListingSold(
  listings: readonly Listing[],
  id: number,
  sold: boolean,
  viewerEmail: string,
  now: number = Date.now(),
): ListingMutation {
  const found = findOwned(listings, id, viewerEmail);
  if (!found.listing) return { ok: false, reason: found.reason, listings: [...listings] };
  const listing: Listing = { ...found.listing, status: sold ? 'sold' : 'active', updatedAt: now };
  return { ok: true, listing, listings: listings.map(l => (l.id === id ? listing : l)) };
}

/** Removes an owned listing. */
export function deleteListing(
  listings: readonly Listing[],
  id: number,
  viewerEmail: string,
): ListingMutation {
  const found = findOwned(listings, id, viewerEmail);
  if (!found.listing) return { ok: false, reason: found.reason, listings: [...listings] };
  return { ok: true, listings: listings.filter(l => l.id !== id) };
}

/** What Browse shows a viewer: every active listing plus their own sold ones. */
export function browseListings(listings: readonly Listing[], viewerEmail: string): Listing[] {
  return listings.filter(l => !isSold(l) || isOwner(l, viewerEmail));
}

const compact = (text: string) => text.toLowerCase().replace(/[\s-]+/g, '');

/**
 * Case- and spacing-insensitive search over course number, title, and
 * description, so "cs3704", "CS 3704", and "cs-3704" find the same listings.
 */
export function filterListings(listings: readonly Listing[], query: string): Listing[] {
  const needle = compact(query);
  if (!needle) return [...listings];
  return listings.filter(l =>
    compact(l.course).includes(needle) ||
    compact(l.title).includes(needle) ||
    compact(l.desc).includes(needle)
  );
}

/** Derives a display name from a VT email, e.g. "jdoe22@vt.edu" -> "jdoe22". */
export function sellerNameFromEmail(email: string): string {
  const local = email.trim().split('@')[0];
  return local || 'Verified student';
}

export const categoryLabel = (id?: string) => LISTING_CATEGORIES.find(c => c.id === id)?.label ?? '';
export const conditionLabel = (id?: string) => LISTING_CONDITIONS.find(c => c.id === id)?.label ?? '';
