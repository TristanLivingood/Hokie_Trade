import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet, Text, View, SafeAreaView, TextInput,
  TouchableOpacity, ScrollView,
} from 'react-native';
import MeetupChat, { chatId } from './src/meetups/MeetupChat';
import { conversationReducer, createConversation } from './src/meetups/model';
import type { Conversation, ConversationAction, Participant } from './src/meetups/model';

type Listing = {
  id: number;
  emoji: string;
  title: string;
  course: string;
  price: number;
  seller: string;
  desc: string;
};

const listings: Listing[] = [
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

type Screen = 'login' | 'verify' | 'browse' | 'detail' | 'thread' | 'rating';

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [query, setQuery] = useState('');
  const [activeListing, setActiveListing] = useState<Listing | null>(null);
  const [conversations, setConversations] = useState<Record<number, Conversation>>(() =>
    Object.fromEntries(listings.map(listing => [listing.id, createConversation()]))
  );
  const replyTimers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const [rating, setRating] = useState(0);

  useEffect(() => {
    const timers = replyTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const updateConversation = (listingId: number, action: ConversationAction) => {
    setConversations(previous => ({
      ...previous,
      [listingId]: conversationReducer(previous[listingId], action),
    }));
  };

  const filtered = listings.filter(l =>
    !query ||
    l.course.toLowerCase().includes(query.toLowerCase()) ||
    l.title.toLowerCase().includes(query.toLowerCase())
  );

  const openListing = (l: Listing) => {
    setActiveListing(l);
    setScreen('detail');
  };

  const sendMessage = (listingId: number, from: Participant, text: string) => {
    updateConversation(listingId, { type: 'message', id: chatId(), from, text });
    if (from !== 'buyer') return;
    // Capture the listing and sender now. Navigating to another chat or
    // switching demo roles must never redirect this scripted reply.
    const timer = setTimeout(() => {
      updateConversation(listingId, {
        type: 'message', id: chatId(), from: 'seller',
        text: 'Thanks! Use a meetup proposal to confirm a place and time.',
      });
      replyTimers.current.delete(timer);
    }, 600);
    replyTimers.current.add(timer);
  };

  const handleSendCode = () => {
    if (!email.toLowerCase().endsWith('@vt.edu')) {
      setEmailError('Enter a VT email ending in @vt.edu to get a code.');
      return;
    }
    setEmailError('');
    setCode('');
    setCodeError('');
    setScreen('verify');
  };

  // Demo only: any 6-digit code is accepted (no email is actually sent).
  const handleVerify = () => {
    if (!/^\d{6}$/.test(code)) {
      setCodeError('Enter the 6-digit code from your email.');
      return;
    }
    setCodeError('');
    setScreen('browse');
  };

  // ---------- LOGIN ----------
  if (screen === 'login') {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <View style={styles.hero}>
          <Text style={styles.wordmark}>Hokie<Text style={{ color: '#F2A65A' }}>Trade</Text></Text>
          <Text style={styles.tagline}>Buy, sell, and trade with verified VT students.</Text>

          <Text style={styles.fieldLabel}>VT Email</Text>
          <TextInput
            style={[styles.field, emailError ? styles.fieldError : null]}
            placeholder="yourname@vt.edu"
            placeholderTextColor="#D9B9A6"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={(t) => { setEmail(t); if (emailError) setEmailError(''); }}
          />
          <Text style={styles.hint}>Must end in @vt.edu — that’s how we verify you’re a Hokie.</Text>
          {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

          <TouchableOpacity style={styles.btn} onPress={handleSendCode}>
            <Text style={styles.btnText}>Send code</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ---------- VERIFY CODE ----------
  if (screen === 'verify') {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <View style={styles.hero}>
          <Text style={styles.wordmark}>Check your inbox</Text>
          <Text style={styles.tagline}>We sent a 6-digit code to {email}.</Text>
          <Text style={styles.fieldLabel}>Verification code</Text>
          <TextInput
            style={[styles.field, codeError ? styles.fieldError : null]}
            placeholder="••••••"
            placeholderTextColor="#D9B9A6"
            keyboardType="number-pad"
            secureTextEntry
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            value={code}
            onChangeText={(t) => { setCode(t.replace(/\D/g, '')); if (codeError) setCodeError(''); }}
            maxLength={6}
          />
          {codeError ? <Text style={styles.errorText}>{codeError}</Text> : null}
          <TouchableOpacity style={styles.btn} onPress={handleVerify}>
            <Text style={styles.btnText}>Verify</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setScreen('login')}>
            <Text style={styles.linkText}>← Use a different email</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ---------- BROWSE ----------
  if (screen === 'browse') {
    return (
      <SafeAreaView style={styles.browseContainer}>
        <View style={styles.topbar}>
          <Text style={styles.wordmarkSmall}>Hokie<Text style={{ color: '#F2A65A' }}>Trade</Text></Text>
        </View>
        <View style={{ padding: 20, flex: 1 }}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search course number, e.g. CS 3704"
            value={query}
            onChangeText={setQuery}
          />
          <Text style={[styles.cardMeta, { marginTop: 12 }]}>
            {query
              ? `${filtered.length} ${filtered.length === 1 ? 'listing' : 'listings'} for “${query}”`
              : '99+ listings from verified Hokies'}
          </Text>
          <ScrollView style={{ marginTop: 8 }}>
            {filtered.length === 0 ? (
              <Text style={[styles.cardMeta, { textAlign: 'center', marginTop: 24 }]}>
                No listings match “{query}” yet. Try a course number like CS 3704.
              </Text>
            ) : null}
            {filtered.map(l => (
              <TouchableOpacity key={l.id} style={styles.card} onPress={() => openListing(l)}>
                <Text style={{ fontSize: 28 }}>{l.emoji}</Text>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={styles.cardTitle}>{l.title}</Text>
                  <Text style={styles.cardMeta}>{l.seller}</Text>
                  <Text style={styles.cardPrice}>${l.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  // ---------- DETAIL ----------
  if (screen === 'detail' && activeListing) {
    return (
      <SafeAreaView style={styles.browseContainer}>
        <View style={styles.topbar}>
          <TouchableOpacity onPress={() => setScreen('browse')}>
            <Text style={styles.backArrow}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={{ padding: 20 }}>
          <Text style={{ fontSize: 64, textAlign: 'center', marginBottom: 16 }}>{activeListing.emoji}</Text>
          <Text style={styles.detailTitle}>{activeListing.title}</Text>
          <Text style={styles.detailPrice}>${activeListing.price}</Text>
          <Text style={styles.detailDesc}>{activeListing.desc}</Text>
          <View style={styles.sellerRow}>
            <View style={styles.avatar}>
              <Text style={{ color: '#FBF6F1', fontWeight: '800' }}>
                {activeListing.seller.split(' ').map(n => n[0]).join('')}
              </Text>
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={{ fontWeight: '700' }}>{activeListing.seller}</Text>
              <Text style={{ color: '#6A5750', fontSize: 13 }}>✓ Verified @vt.edu</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.btn} onPress={() => setScreen('thread')}>
            <Text style={styles.btnText}>Contact Seller</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ---------- MESSAGE THREAD ----------
  if (screen === 'thread' && activeListing) {
    const listingId = activeListing.id;
    return (
      <SafeAreaView style={styles.browseContainer}>
        <MeetupChat
          key={listingId}
          seller={activeListing.seller}
          listingTitle={activeListing.title}
          conversation={conversations[listingId]}
          onAction={action => updateConversation(listingId, action)}
          onSendMessage={(from, text) => sendMessage(listingId, from, text)}
          onBack={() => setScreen('detail')}
          onComplete={() => { setRating(0); setScreen('rating'); }}
        />
      </SafeAreaView>
    );
  }

  // ---------- RATING ----------
  if (screen === 'rating' && activeListing) {
    return (
      <SafeAreaView style={styles.browseContainer}>
        <View style={styles.topbar}>
          <Text style={styles.wordmarkSmall}>Rate your trade</Text>
        </View>
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text style={{ fontWeight: '700', marginTop: 20 }}>
            How was your trade with {activeListing.seller}?
          </Text>
          <View style={{ flexDirection: 'row', marginVertical: 20 }}>
            {[1, 2, 3, 4, 5].map(n => (
              <TouchableOpacity key={n} onPress={() => setRating(n)}>
                <Text style={{ fontSize: 36, color: n <= rating ? '#F2A65A' : '#E6D9CE' }}>★</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.btn} onPress={() => setScreen('browse')}>
            <Text style={styles.btnText}>Submit Rating</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  loginContainer: { flex: 1, backgroundColor: '#7A1B3A' },
  hero: { flex: 1, justifyContent: 'center', padding: 32, gap: 6 },
  wordmark: { fontSize: 34, fontWeight: '800', color: '#FBF6F1', marginBottom: 4 },
  wordmarkSmall: { fontSize: 20, fontWeight: '800', color: '#FBF6F1' },
  tagline: { fontSize: 15, color: '#F0DCC9', marginBottom: 18 },
  fieldLabel: { fontSize: 13, color: '#F0DCC9', marginBottom: 6 },
  field: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 12,
    padding: 14,
    color: '#FBF6F1',
    fontSize: 16,
  },
  fieldError: { borderColor: '#E5751F' },
  hint: { fontSize: 12, color: '#D9B9A6', marginTop: 6 },
  errorText: { fontSize: 12, color: '#F2A65A', marginTop: 6, fontWeight: '700' },
  btn: { backgroundColor: '#E5751F', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 18 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  linkText: { color: '#F0DCC9', fontSize: 13, textAlign: 'center', marginTop: 16 },
  browseContainer: { flex: 1, backgroundColor: '#FBF6F1' },
  topbar: { backgroundColor: '#7A1B3A', padding: 20 },
  backArrow: { color: '#FBF6F1', fontWeight: '700' },
  searchInput: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E6D9CE', borderRadius: 12, padding: 14, fontSize: 15 },
  card: { flexDirection: 'row', backgroundColor: '#fff', borderWidth: 1, borderColor: '#E6D9CE', borderRadius: 16, padding: 14, marginBottom: 12, alignItems: 'center' },
  cardTitle: { fontWeight: '700', fontSize: 15 },
  cardMeta: { color: '#6A5750', fontSize: 13, marginTop: 2 },
  cardPrice: { color: '#7A1B3A', fontWeight: '800', fontSize: 15, marginTop: 4 },
  detailTitle: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  detailPrice: { fontSize: 22, fontWeight: '800', color: '#7A1B3A', marginBottom: 12 },
  detailDesc: { fontSize: 15, color: '#3A2A26', lineHeight: 22, marginBottom: 16 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#E6D9CE', borderRadius: 14, padding: 14, marginBottom: 20 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#7A1B3A', alignItems: 'center', justifyContent: 'center' },
});
