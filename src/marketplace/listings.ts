import { CAMPUS_LOCATIONS } from '../meetups/model';

export type Category =
  | 'Textbooks' | 'Tutoring' | 'Class Supplies' | 'Dorm & Life'
  | 'Housing' | 'Game Day' | 'Apparel' | 'Rides';

export const CATEGORIES: { id: Category; emoji: string; tint: string }[] = [
  { id: 'Textbooks', emoji: '📚', tint: '#FCE9DA' },
  { id: 'Tutoring', emoji: '🧑‍🏫', tint: '#E4EEF8' },
  { id: 'Class Supplies', emoji: '🧪', tint: '#E6F3EA' },
  { id: 'Dorm & Life', emoji: '🛏️', tint: '#F1E7F6' },
  { id: 'Housing', emoji: '🏠', tint: '#FFF3D6' },
  { id: 'Game Day', emoji: '🏈', tint: '#F6DDE3' },
  { id: 'Apparel', emoji: '🧥', tint: '#E9E4F7' },
  { id: 'Rides', emoji: '🚗', tint: '#DFF1F1' },
];

export type Listing = {
  id: number;
  emoji: string;
  title: string;
  course: string;
  price: number;
  seller: string;
  desc: string;
  /** Set for listings the user posts; mock listings derive these below. */
  category?: Category;
  postedAt?: number;
  meetSpot?: string;
  mine?: boolean;
};

export const listings: Listing[] = [
  { id: 0, emoji: '📘', title: 'CS 3704 Software Engineering Textbook', course: 'CS 3704', price: 45, seller: 'Jordan Carter', desc: 'Used one semester, no highlighting, matches current edition.' },
  { id: 1, emoji: '🛋️', title: 'Mini Fridge — dorm size', course: '', price: 60, seller: 'Maria Lopez', desc: '3.2 cu ft, barely used, pickup near West AJ.' },
  { id: 2, emoji: '📐', title: 'MATH 2114 Notes + Old Exams', course: 'MATH 2114', price: 15, seller: 'Sam Patel', desc: 'Full semester of notes plus two practice exams, PDF delivery.' },
  { id: 22, emoji: '🎨', title: 'ART 1104 Drawing Supply Kit', course: 'ART 1104', price: 22, seller: 'Isabella Gray', desc: 'Sketchbook, charcoal set, graphite pencils, kneaded erasers. Barely used.' },
  { id: 45, emoji: '👔', title: 'Career Fair Suit (Men’s 40R)', course: '', price: 60, seller: 'Aiden Clark', desc: 'Navy suit, worn once at the Engineering Expo. Tailored and dry cleaned.' },
  { id: 21, emoji: '📒', title: 'CS 3214 Computer Systems Textbook', course: 'CS 3214', price: 50, seller: 'Sofia Rivera', desc: 'Bryant & O’Hallaron 3rd edition. Must-have for the shell and malloc projects.' },
  { id: 50, emoji: '🛋️', title: 'Futon for Off-Campus Apartment', course: '', price: 45, seller: 'Maria Lopez', desc: 'Moving out of my Main Street apartment. You pick up, I help carry.' },
  { id: 20, emoji: '📘', title: 'ISE 2214 Manufacturing Processes Lab Kit', course: 'ISE 2214', price: 28, seller: 'Marcus Johnson', desc: 'Calipers, safety glasses, and lab notebook. Everything on the supply list.' },
  { id: 18, emoji: '🎟️', title: 'VT Football Student Ticket — Homecoming', course: '', price: 30, seller: 'Tyler Adams', desc: 'Transfer through the VT ticket portal. Go Hokies!' },
  { id: 34, emoji: '🥽', title: 'BIOL 1115 Lab Kit with Dissection Tools', course: 'BIOL 1115', price: 18, seller: 'Leah Morgan', desc: 'Scalpel, probes, forceps, and pins in a zip case. Cleaned and sanitized.' },
  { id: 33, emoji: '🧬', title: 'BIOL 1105 Principles of Biology Textbook', course: 'BIOL 1105', price: 35, seller: 'Caleb Turner', desc: 'Campbell Biology 12th edition, some highlighting in early chapters.' },
  { id: 39, emoji: '🧑‍🏫', title: 'ENGE 1216 MATLAB Help Sessions', course: 'ENGE 1216', price: 18, seller: 'Aiden Clark', desc: 'Engineering junior, help with MATLAB scripts and plotting assignments.' },
  { id: 49, emoji: '🚗', title: 'Ride to Roanoke Airport (ROA) at Break', course: '', price: 20, seller: 'Camila Torres', desc: 'Driving to ROA before Thanksgiving break. Room for two plus luggage.' },
  { id: 42, emoji: '📘', title: 'HIST 1116 US History Textbook', course: 'HIST 1116', price: 20, seller: 'Owen Baker', desc: 'Paperback, good condition, used for one semester.' },
  { id: 8, emoji: '📓', title: 'ECON 2005 Principles of Microeconomics', course: 'ECON 2005', price: 30, seller: 'Noah Bennett', desc: 'Mankiw 9th edition, a few highlighted pages. Includes my chapter summaries.' },
  { id: 35, emoji: '📒', title: 'ECON 2006 Macroeconomics Study Guide', course: 'ECON 2006', price: 8, seller: 'Noah Bennett', desc: 'Chapter outlines and practice tests. Helped me get an A.' },
  { id: 47, emoji: '🏈', title: 'Lane Stadium Seat Cushion', course: '', price: 10, seller: 'Owen Baker', desc: 'Folding stadium seat with back support, VT logo. Saves you on the bleachers.' },
  { id: 15, emoji: '🏠', title: 'Summer Sublease — Terrace View', course: '', price: 475, seller: 'Kevin Huang', desc: 'Furnished room May–August, walk to campus. Great for summer classes.' },
  { id: 29, emoji: '🧑‍🏫', title: 'MATH 2114 Linear Algebra Tutoring', course: 'MATH 2114', price: 20, seller: 'Sam Patel', desc: 'Help with eigenvalues, proofs, and exam review. Newman Library, weeknights.' },
  { id: 40, emoji: '📙', title: 'ESM 2104 Statics Textbook', course: 'ESM 2104', price: 36, seller: 'Brandon Lewis', desc: 'Hibbeler 14th edition, includes my worked homework solutions.' },
  { id: 51, emoji: '🛹', title: 'Longboard for Crossing the Drillfield', course: '', price: 40, seller: 'Marcus Johnson', desc: 'Smooth wheels, fast enough to make a 10 minute class change from McBryde to Torgersen.' },
  { id: 26, emoji: '🧑‍🏫', title: 'CS 2114 Project Debugging Help', course: 'CS 2114', price: 20, seller: 'Ethan Brooks', desc: 'Stuck on a project? I will walk through your code with you at Torgersen Hall.' },
  { id: 24, emoji: '📗', title: 'CS 2505 Computer Organization I Textbook', course: 'CS 2505', price: 40, seller: 'Liam Walsh', desc: 'Patt & Patel, clean copy. Covers everything through the C and assembly units.' },
  { id: 53, emoji: '🦃', title: 'HokieBird Plush + VT Spirit Bundle', course: '', price: 15, seller: 'Megan Scott', desc: 'Plush HokieBird, VT flag, and two game day rally towels.' },
  { id: 32, emoji: '🧑‍🏫', title: 'CHEM 2535 Organic Chemistry Tutoring', course: 'CHEM 2535', price: 25, seller: 'Nina Patel', desc: 'Pre-med senior, A in Orgo I and II. Mechanisms explained step by step.' },
  { id: 14, emoji: '🏠', title: 'Spring Sublease — Foxridge 4BR', course: '', price: 550, seller: 'Ben Carter', desc: 'One room in a 4BR, utilities included. Blacksburg Transit stop right outside.' },
  { id: 23, emoji: '🧑‍🏫', title: 'CHEM 1035 Exam Review Sessions', course: 'CHEM 1035', price: 15, seller: 'Jordan Carter', desc: 'Group review before each exam, practice problems included. Squires Student Center.' },
  { id: 19, emoji: '🧥', title: 'VT North Face Rain Jacket (M)', course: '', price: 45, seller: 'Emily Park', desc: 'Maroon with orange VT logo. Perfect for walking across the Drillfield in the rain.' },
  { id: 43, emoji: '🗣️', title: 'SPAN 1105 Spanish Conversation Practice', course: 'SPAN 1105', price: 15, seller: 'Camila Torres', desc: 'Native speaker, 45 minute conversation sessions before oral exams.' },
  { id: 4, emoji: '🧮', title: 'TI-84 Plus CE Graphing Calculator', course: 'MATH 1225', price: 70, seller: 'Priya Nair', desc: 'Works perfectly, comes with charging cable and slide cover. Allowed on math exams.' },
  { id: 12, emoji: '🎖️', title: 'Corps of Cadets Uniform Care Kit', course: '', price: 25, seller: 'Ryan Foster', desc: 'Shoe shine kit, brass polish, and lint rollers. Everything a VTCC freshman needs.' },
  { id: 9, emoji: '🧑‍🏫', title: 'MATH 1226 Calc II Tutoring', course: 'MATH 1226', price: 18, seller: 'Grace Liu', desc: 'Math major, help with series, integrals, and exam prep. Evenings and weekends.' },
  { id: 13, emoji: '🧡', title: 'Game Day Overalls — Maroon & Orange', course: '', price: 20, seller: 'Olivia Reed', desc: 'Painted VT overalls for Lane Stadium. Ready for Enter Sandman.' },
  { id: 25, emoji: '📘', title: 'CS 3114 Data Structures Notes Bundle', course: 'CS 3114', price: 12, seller: 'Ava Mitchell', desc: 'Typed notes for every lecture plus my project design docs. PDF delivery.' },
  { id: 30, emoji: '📓', title: 'PHYS 2306 Lab Manual', course: 'PHYS 2306', price: 15, seller: 'Hannah Wright', desc: 'Current semester lab manual, no pages torn out.' },
  { id: 6, emoji: '📕', title: 'PHYS 2305 University Physics (Young & Freedman)', course: 'PHYS 2305', price: 55, seller: 'Hannah Wright', desc: '15th edition hardcover with Mastering Physics code already used. Clean pages.' },
  { id: 27, emoji: '📕', title: 'MATH 2204 Multivariable Calculus Textbook', course: 'MATH 2204', price: 38, seller: 'Zoe Hernandez', desc: 'Stewart 8th edition, minor wear on cover. All pages intact.' },
  { id: 5, emoji: '🧪', title: 'CHEM 1035 Lab Goggles + Lab Coat', course: 'CHEM 1035', price: 20, seller: 'Lucas Kim', desc: 'Size M coat, splash goggles meet lab requirements. Used one semester.' },
  { id: 46, emoji: '🏀', title: 'Student Basketball Ticket — vs UVA', course: '', price: 25, seller: 'Tyler Adams', desc: 'Cassell Coliseum, Commonwealth Clash. Transfer through the VT ticket portal.' },
  { id: 7, emoji: '🧑‍🏫', title: 'CS 1114 Tutoring — 1 hour sessions', course: 'CS 1114', price: 20, seller: 'Aisha Thompson', desc: 'CS junior, TA-style help with Java basics and project debugging. Meet at Newman Library.' },
  { id: 17, emoji: '🛏️', title: 'Bed Risers + Twin XL Sheets', course: '', price: 15, seller: 'Jasmine Cole', desc: 'Fits VT residence hall beds. Extra storage space under your bed.' },
  { id: 37, emoji: '📗', title: 'PSYC 1004 Intro to Psychology Textbook', course: 'PSYC 1004', price: 28, seller: 'Madison Hall', desc: 'Myers 13th edition, great shape. Pickup at Squires.' },
  { id: 10, emoji: '📙', title: 'STAT 3005 Statistical Methods Textbook', course: 'STAT 3005', price: 25, seller: 'Daniel Ortiz', desc: 'Like new, never written in. Required for Statistical Methods this semester.' },
  { id: 28, emoji: '📙', title: 'MATH 1225 Calculus I Workbook', course: 'MATH 1225', price: 10, seller: 'Mason Price', desc: 'Practice problem workbook, only first two chapters filled in.' },
  { id: 38, emoji: '📕', title: 'ENGE 1215 Foundations of Engineering Kit', course: 'ENGE 1215', price: 30, seller: 'Jacob Lee', desc: 'Arduino board, breadboard, sensors, and jumper wires from the class kit.' },
  { id: 11, emoji: '👗', title: 'Ring Dance Formal Dress (size 6)', course: '', price: 55, seller: 'Chloe Martin', desc: 'Worn once to Ring Dance junior year. Dry cleaned, maroon satin.' },
  { id: 41, emoji: '📓', title: 'ENGL 1106 First-Year Writing Reader', course: 'ENGL 1106', price: 9, seller: 'Ella Young', desc: 'Required reader, a few notes in the margins.' },
  { id: 3, emoji: '📗', title: 'CS 2114 Data Structures & Algorithms in Java', course: 'CS 2114', price: 35, seller: 'Ethan Brooks', desc: '6th edition, light pencil notes in chapters 3–5. Great for the BST and heap projects.' },
  { id: 44, emoji: '🎓', title: 'VT Graduation Cap & Gown (Bachelor’s)', course: '', price: 30, seller: 'Abigail King', desc: 'Maroon gown, fits 5 ft 6 in to 5 ft 8 in. Worn once at commencement in Lane Stadium.' },
  { id: 48, emoji: '🧥', title: 'Winter Coat + Snow Boots (M / 9)', course: '', price: 50, seller: 'Lily Evans', desc: 'Blacksburg winters are no joke. Kept me warm walking past Burruss Hall.' },
  { id: 36, emoji: '📘', title: 'ACIS 2115 Accounting Principles Textbook', course: 'ACIS 2115', price: 42, seller: 'Rachel Kim', desc: 'Loose-leaf edition in a binder. Matches the current syllabus.' },
  { id: 16, emoji: '🚲', title: 'Hybrid Bike — great for campus', course: '', price: 120, seller: 'Megan Scott', desc: 'Medium frame, new tires and lock included. Rides well on the Huckleberry Trail.' },
  { id: 31, emoji: '🧪', title: 'CHEM 1036 General Chemistry II Textbook', course: 'CHEM 1036', price: 45, seller: 'Lucas Kim', desc: 'Tro 5th edition, comes with a used access code (book only).' },
  { id: 52, emoji: '📦', title: 'Move-Out Boxes + Packing Tape', course: '', price: 5, seller: 'Leah Morgan', desc: 'About 15 boxes from move-out week. Free tape. Pickup at Pritchard Hall.' },
];

const HOUR = 3_600_000;

/** The signed-in demo user's own listings, shown with "Your listing" and on Profile. */
export function createMyListings(now = Date.now()): Listing[] {
  return [
    {
      id: 1000, emoji: '📗', title: 'CS 2506 Computer Organization II Notes', course: 'CS 2506', price: 10,
      seller: 'You', desc: 'My typed notes and pipeline diagrams from last semester. Helped a lot on the MIPS projects.',
      category: 'Textbooks', meetSpot: 'Newman Library', postedAt: now - 3 * HOUR, mine: true,
    },
    {
      id: 1001, emoji: '🧑‍🏫', title: 'MATH 2534 Discrete Math Tutoring', course: 'MATH 2534', price: 15,
      seller: 'You', desc: 'Proofs, induction, and set theory help before exams. One hour sessions, weeknights.',
      category: 'Tutoring', meetSpot: 'Squires Student Center', postedAt: now - 26 * HOUR, mine: true,
    },
    {
      id: 1002, emoji: '🛏️', title: 'Maroon Twin XL Comforter Set', course: '', price: 18,
      seller: 'You', desc: 'Comforter, sheets, and two pillowcases. Fits VT residence hall beds, washed and folded.',
      category: 'Dorm & Life', meetSpot: 'Drillfield', postedAt: now - 50 * HOUR, mine: true,
    },
  ];
}

/** Listings the demo user has already saved when they sign in. */
export const INITIAL_SAVED_IDS = [4, 14, 46, 21, 16];

export type TradeRecord = {
  id: string;
  emoji: string;
  title: string;
  role: 'Bought' | 'Sold';
  with: string;
  price: number;
  stars: number;
  when: string;
  spot: string;
};

/** The demo user's past trades, newest first. */
export const PAST_TRADES: TradeRecord[] = [
  { id: 't1', emoji: '📘', title: 'CS 2114 Data Structures Textbook', role: 'Sold', with: 'Aisha Thompson', price: 30, stars: 5, when: 'Nov 18', spot: 'Newman Library' },
  { id: 't2', emoji: '🎟️', title: 'VT vs Virginia Football Ticket', role: 'Bought', with: 'Tyler Adams', price: 35, stars: 5, when: 'Nov 12', spot: 'Squires Student Center' },
  { id: 't3', emoji: '🧮', title: 'TI-84 Plus Calculator', role: 'Sold', with: 'Mason Price', price: 60, stars: 5, when: 'Oct 29', spot: 'Drillfield' },
  { id: 't4', emoji: '🪑', title: 'Desk Chair for West AJ', role: 'Bought', with: 'Ryan Foster', price: 25, stars: 4, when: 'Oct 3', spot: 'Squires Student Center' },
  { id: 't5', emoji: '🧑‍🏫', title: 'CS 1114 Tutoring Session', role: 'Sold', with: 'Ella Young', price: 20, stars: 5, when: 'Sep 21', spot: 'Newman Library' },
  { id: 't6', emoji: '🧥', title: 'VT Rain Jacket', role: 'Bought', with: 'Emily Park', price: 40, stars: 5, when: 'Sep 9', spot: 'Drillfield' },
  { id: 't7', emoji: '📦', title: 'Move-In Storage Bins', role: 'Bought', with: 'Leah Morgan', price: 12, stars: 5, when: 'Aug 22', spot: 'Squires Student Center' },
];

/** Shown in the "Popular at VT this week" carousel. */
export const FEATURED_IDS = [0, 46, 14, 4, 18, 7, 49];

const APPAREL = new Set([11, 12, 13, 19, 44, 45, 48]);
const GAME_DAY = new Set([18, 46, 47, 53]);

export function categoryOf(l: Listing): Category {
  if (l.category) return l.category;
  if (/Tutoring|Help|Review Sessions|Conversation Practice/i.test(l.title)) return 'Tutoring';
  if (/Sublease/i.test(l.title)) return 'Housing';
  if (/^Ride /i.test(l.title)) return 'Rides';
  if (GAME_DAY.has(l.id)) return 'Game Day';
  if (APPAREL.has(l.id)) return 'Apparel';
  if (l.course) {
    return /Textbook|Notes|Study Guide|Workbook|Reader|Manual|Data Structures/i.test(l.title)
      ? 'Textbooks' : 'Class Supplies';
  }
  return 'Dorm & Life';
}

export function tintOf(l: Listing): string {
  return CATEGORIES.find(c => c.id === categoryOf(l))?.tint ?? '#F3ECE6';
}

function hash(text: string): number {
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/** Mock seller reputation, stable for each seller name. */
export function sellerRating(seller: string): { stars: string; reviews: number } {
  if (seller === 'You') return { stars: 'New', reviews: 0 };
  const h = hash(seller);
  return { stars: (4.5 + (h % 6) / 10).toFixed(1), reviews: 3 + (h % 38) };
}

const START = Date.now();

/** Mock post time: the original three are newest, the rest spread over four days. */
export function postedAt(l: Listing): number {
  if (l.postedAt) return l.postedAt;
  const minutesAgo = l.id < 3 ? 5 + l.id * 40 : (l.id * 137) % 5760 + 130;
  return START - minutesAgo * 60_000;
}

export function postedLabel(l: Listing, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - postedAt(l)) / 60_000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 2880) return 'Yesterday';
  return `${Math.floor(minutes / 1440)}d ago`;
}

export function meetSpotOf(l: Listing): string {
  return l.meetSpot ?? CAMPUS_LOCATIONS[l.id % CAMPUS_LOCATIONS.length].name;
}

export function initials(name: string): string {
  return name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(n => n[0].toUpperCase()).join('');
}
