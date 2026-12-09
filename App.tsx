import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet, Text, View, SafeAreaView, TextInput,
  TouchableOpacity, ScrollView,
} from 'react-native';
import MeetupChat, { chatId } from './src/meetups/MeetupChat';
import { conversationReducer, createConversation } from './src/meetups/model';
import type { Conversation, ConversationAction, Participant } from './src/meetups/model';
import ListingForm from './src/listings/ListingForm';
import {
  browseListings, categoryLabel, conditionLabel, createListing, deleteListing,
  draftFromListing, filterListings, isOwner, isSold, setListingSold, updateListing,
} from './src/listings/model';
import type { Listing, ListingDraft } from './src/listings/model';

const initialListings: Listing[] = [
  { id: 0, emoji: '📘', title: 'CS 3704 Software Engineering Textbook', course: 'CS 3704', price: 45, seller: 'Jordan Carter', desc: 'Used one semester, no highlighting, matches current edition.', category: 'textbook', condition: 'good' },
  { id: 1, emoji: '🛋️', title: 'Mini Fridge — dorm size', course: '', price: 60, seller: 'Maria Lopez', desc: '3.2 cu ft, barely used, pickup near West AJ.', category: 'dorm', condition: 'like-new' },
  { id: 2, emoji: '📐', title: 'MATH 2114 Notes + Old Exams', course: 'MATH 2114', price: 15, seller: 'Sam Patel', desc: 'Full semester of notes plus two practice exams, PDF delivery.', category: 'service' },
];

type Screen = 'login' | 'verify' | 'browse' | 'detail' | 'thread' | 'rating';

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [code, setCode] = useState('');
  const [query, setQuery] = useState('');
  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [form, setForm] = useState<'closed' | 'create' | 'edit'>('closed');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // Store the id, not a copy, so edits and status changes show on the detail screen.
  const [activeId, setActiveId] = useState<number | null>(null);
  const activeListing = listings.find(l => l.id === activeId) ?? null;
  const [conversations, setConversations] = useState<Record<number, Conversation>>(() =>
    Object.fromEntries(initialListings.map(listing => [listing.id, createConversation()]))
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
      [listingId]: conversationReducer(previous[listingId] ?? createConversation(), action),
    }));
  };

  const filtered = filterListings(browseListings(listings, email), query);

  // Returns field errors to the form, or closes it after saving.
  const submitListing = (draft: ListingDraft) => {
    if (form === 'edit' && activeListing) {
      const result = updateListing(listings, activeListing.id, draft, email);
      if (!result.ok) return result.errors;
      setListings(result.listings);
      setForm('closed');
      return;
    }
    const result = createListing(listings, draft, email);
    if (!result.ok) return result.errors;
    setListings(result.listings);
    setConversations(previous => ({ ...previous, [result.listing.id]: createConversation() }));
    setForm('closed');
  };

  const toggleSold = (listing: Listing) => {
    const result = setListingSold(listings, listing.id, !isSold(listing), email);
    if (result.ok) setListings(result.listings);
  };

  const removeListing = (listing: Listing) => {
    const result = deleteListing(listings, listing.id, email);
    if (!result.ok) return;
    setListings(result.listings);
    // Drop its conversation too, so a future listing can never inherit it.
    setConversations(({ [listing.id]: _removed, ...rest }) => rest);
    setConfirmingDelete(false);
    setActiveId(null);
    setScreen('browse');
  };

  const openListing = (l: Listing) => {
    setActiveId(l.id);
    setConfirmingDelete(false);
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
    setScreen('verify');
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
            style={styles.field}
            placeholder="123456"
            placeholderTextColor="#D9B9A6"
            keyboardType="number-pad"
            value={code}
            onChangeText={setCode}
            maxLength={6}
          />
          <TouchableOpacity style={styles.btn} onPress={() => setScreen('browse')}>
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
        <View style={[styles.topbar, styles.topbarRow]}>
          <Text style={styles.wordmarkSmall}>Hokie<Text style={{ color: '#F2A65A' }}>Trade</Text></Text>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Sell an item"
            style={styles.sellBtn} onPress={() => setForm('create')}>
            <Text style={styles.sellBtnText}>+ Sell</Text>
          </TouchableOpacity>
        </View>
        <View style={{ padding: 20, flex: 1 }}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search course number, e.g. CS 3704"
            value={query}
            onChangeText={setQuery}
          />
          <ScrollView style={{ marginTop: 16 }}>
            {filtered.length === 0 ? (
              <Text style={styles.emptyText}>No listings match “{query}”. Try another course number.</Text>
            ) : null}
            {filtered.map(l => (
              <TouchableOpacity key={l.id} style={[styles.card, isSold(l) && styles.cardSold]} onPress={() => openListing(l)}>
                <Text style={{ fontSize: 28 }}>{l.emoji}</Text>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  {isOwner(l, email) || isSold(l) ? (
                    <View style={styles.tagRow}>
                      {isOwner(l, email) ? <Text style={styles.tagOwn}>Your listing</Text> : null}
                      {isSold(l) ? <Text style={styles.tagSold}>SOLD</Text> : null}
                    </View>
                  ) : null}
                  <Text style={styles.cardTitle}>{l.title}</Text>
                  <Text style={styles.cardMeta}>
                    {[l.course, categoryLabel(l.category), l.seller].filter(Boolean).join(' · ')}
                  </Text>
                  <Text style={styles.cardPrice}>{formatPrice(l.price)}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        {form === 'create' ? <ListingForm onClose={() => setForm('closed')} onSubmit={submitListing} /> : null}
      </SafeAreaView>
    );
  }

  // ---------- DETAIL ----------
  if (screen === 'detail' && activeListing) {
    const owner = isOwner(activeListing, email);
    return (
      <SafeAreaView style={styles.browseContainer}>
        <View style={styles.topbar}>
          <TouchableOpacity onPress={() => setScreen('browse')}>
            <Text style={styles.backArrow}>← Back</Text>
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Text style={{ fontSize: 64, textAlign: 'center', marginBottom: 16 }}>{activeListing.emoji}</Text>
          {isSold(activeListing) ? (
            <Text accessibilityRole="text" style={styles.soldBanner}>
              Marked as sold · {owner ? 'hidden from other students' : 'no longer available'}
            </Text>
          ) : null}
          <Text style={styles.detailTitle}>{activeListing.title}</Text>
          <Text style={styles.detailPrice}>{formatPrice(activeListing.price)}</Text>
          <Text style={styles.cardMeta}>
            {[activeListing.course, categoryLabel(activeListing.category), conditionLabel(activeListing.condition)]
              .filter(Boolean).join(' · ')}
          </Text>
          {activeListing.desc ? <Text style={[styles.detailDesc, { marginTop: 8 }]}>{activeListing.desc}</Text> : null}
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
          {owner ? (
            <View>
              <Text style={styles.ownerLabel}>MANAGE YOUR LISTING</Text>
              <TouchableOpacity accessibilityRole="button" style={styles.btn} onPress={() => setForm('edit')}>
                <Text style={styles.btnText}>Edit listing</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" style={styles.btnOutline} onPress={() => toggleSold(activeListing)}>
                <Text style={styles.btnOutlineText}>{isSold(activeListing) ? 'Mark as available again' : 'Mark as sold'}</Text>
              </TouchableOpacity>
              {confirmingDelete ? (
                <View accessibilityRole="alert" style={styles.confirmBox}>
                  <Text style={styles.confirmText}>Delete this listing? This can’t be undone.</Text>
                  <View style={styles.confirmRow}>
                    <TouchableOpacity accessibilityRole="button" style={styles.confirmCancel} onPress={() => setConfirmingDelete(false)}>
                      <Text style={styles.btnOutlineText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity accessibilityRole="button" style={styles.confirmDelete} onPress={() => removeListing(activeListing)}>
                      <Text style={styles.btnText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity accessibilityRole="button" style={styles.deleteLink} onPress={() => setConfirmingDelete(true)}>
                  <Text style={styles.deleteLinkText}>Delete listing</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : isSold(activeListing) ? null : (
            <TouchableOpacity style={styles.btn} onPress={() => setScreen('thread')}>
              <Text style={styles.btnText}>Contact Seller</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
        {form === 'edit' ? (
          <ListingForm initial={draftFromListing(activeListing)} onClose={() => setForm('closed')} onSubmit={submitListing} />
        ) : null}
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
          conversation={conversations[listingId] ?? createConversation()}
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

const formatPrice = (price: number) =>
  price === 0 ? 'Free' : `$${Number.isInteger(price) ? price : price.toFixed(2)}`;

const styles = StyleSheet.create({
  topbarRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sellBtn: { backgroundColor: '#E5751F', minHeight: 40, paddingHorizontal: 16, borderRadius: 20, justifyContent: 'center' },
  sellBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  emptyText: { color: '#6A5750', fontSize: 14, textAlign: 'center', marginTop: 24 },
  cardSold: { opacity: 0.6 },
  tagRow: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  tagOwn: { fontSize: 11, fontWeight: '800', color: '#7A1B3A', backgroundColor: '#F5E8EE', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  tagSold: { fontSize: 11, fontWeight: '800', color: '#fff', backgroundColor: '#6A5750', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  soldBanner: { backgroundColor: '#F2ECE4', color: '#3A2A26', fontWeight: '700', textAlign: 'center', padding: 10, borderRadius: 10, marginBottom: 12 },
  ownerLabel: { fontSize: 12, letterSpacing: 1, fontWeight: '800', color: '#6A5750' },
  btnOutline: { borderWidth: 2, borderColor: '#7A1B3A', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  btnOutlineText: { color: '#7A1B3A', fontWeight: '700', fontSize: 16 },
  deleteLink: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  deleteLinkText: { color: '#962D16', fontWeight: '700', fontSize: 15 },
  confirmBox: { backgroundColor: '#FBE6DF', borderRadius: 12, padding: 14, marginTop: 12 },
  confirmText: { color: '#962D16', fontWeight: '700', fontSize: 14 },
  confirmRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  confirmCancel: { flex: 1, minHeight: 46, borderRadius: 10, borderWidth: 2, borderColor: '#7A1B3A', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  confirmDelete: { flex: 1, minHeight: 46, borderRadius: 10, backgroundColor: '#962D16', alignItems: 'center', justifyContent: 'center' },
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
