import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet, Text, View, SafeAreaView, TextInput,
  TouchableOpacity, ScrollView,
} from 'react-native';
import MeetupChat, { chatId } from './src/meetups/MeetupChat';
import { conversationReducer, createConversation } from './src/meetups/model';
import type { Conversation, ConversationAction, Participant } from './src/meetups/model';
import BrowseScreen, { BrowseFilters, DEFAULT_FILTERS } from './src/marketplace/BrowseScreen';
import MessagesScreen from './src/marketplace/MessagesScreen';
import ProfileScreen from './src/marketplace/ProfileScreen';
import SellScreen, { NewListing } from './src/marketplace/SellScreen';
import TabBar, { Tab } from './src/marketplace/TabBar';
import {
  INITIAL_SAVED_IDS, Listing, PAST_TRADES, TradeRecord, categoryOf, createMyListings, initials, listings, meetSpotOf, postedLabel, sellerRating, tintOf,
} from './src/marketplace/listings';
import { colors } from './src/marketplace/theme';

type Screen = 'login' | 'verify' | 'home' | 'sell' | 'detail' | 'thread' | 'rating';

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [tab, setTab] = useState<Tab>('browse');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [filters, setFilters] = useState<BrowseFilters>(DEFAULT_FILTERS);
  const [savedFilters, setSavedFilters] = useState<BrowseFilters>(DEFAULT_FILTERS);
  const [saved, setSaved] = useState<Set<number>>(() => new Set(INITIAL_SAVED_IDS));
  const [myListings, setMyListings] = useState<Listing[]>(() => createMyListings());
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [trades, setTrades] = useState<TradeRecord[]>(PAST_TRADES);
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

  const later = (fn: () => void, ms: number) => {
    const timer = setTimeout(() => { replyTimers.current.delete(timer); fn(); }, ms);
    replyTimers.current.add(timer);
  };

  const allListings = [...myListings, ...listings];

  const updateConversation = (listingId: number, action: ConversationAction) => {
    setConversations(previous => ({
      ...previous,
      [listingId]: conversationReducer(previous[listingId] ?? createConversation(), action),
    }));
  };

  const openListing = (l: Listing) => {
    setActiveListing(l);
    setScreen('detail');
  };

  const toggleSave = (id: number) => {
    setSaved(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const goHome = (next: Tab = tab) => {
    setTab(next);
    setScreen('home');
  };

  const recordTrade = (l: Listing) => {
    setTrades(previous => [{
      id: `trade-${Date.now()}`, emoji: l.emoji, title: l.title, role: 'Bought', with: l.seller,
      price: l.price, stars: rating || 5, when: 'Just now', spot: meetSpotOf(l),
    }, ...previous]);
    setToast('⭐ Thanks for rating! Trade added to your profile.');
    later(() => setToast(''), 2600);
    goHome('browse');
  };

  const postListing = (item: NewListing) => {
    const listing: Listing = {
      id: Math.max(999, ...myListings.map(m => m.id)) + 1,
      emoji: { Textbooks: '📘', Tutoring: '🧑‍🏫', 'Class Supplies': '🧪', 'Dorm & Life': '🛋️', Housing: '🏠', 'Game Day': '🏈', Apparel: '🧥', Rides: '🚗' }[item.category],
      title: item.title,
      course: item.course,
      price: item.price,
      seller: 'You',
      desc: item.desc,
      category: item.category,
      meetSpot: item.meetSpot,
      postedAt: Date.now(),
      mine: true,
    };
    setMyListings(previous => [listing, ...previous]);
    setFilters(DEFAULT_FILTERS);
    setToast('🎉 Listed! Verified Hokies can see it now.');
    later(() => setToast(''), 2600);
    goHome('browse');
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
    setLoading(true);
    later(() => setLoading(false), 1100);
    goHome('browse');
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

  // ---------- HOME (tabs) ----------
  if (screen === 'home') {
    const unread = allListings.filter(l => (conversations[l.id]?.messages.length ?? 0) > 0).length;
    return (
      <View style={styles.homeShell}>
        <SafeAreaView style={styles.homeTop} />
        <View style={{ flex: 1, backgroundColor: colors.cream }}>
          {tab === 'browse' || tab === 'saved' ? (
            <BrowseScreen
              key={tab}
              mode={tab}
              email={email}
              listings={allListings}
              saved={saved}
              filters={tab === 'browse' ? filters : savedFilters}
              loading={tab === 'browse' && loading}
              onChangeFilters={tab === 'browse' ? setFilters : setSavedFilters}
              onToggleSave={toggleSave}
              onOpen={openListing}
            />
          ) : null}
          {tab === 'messages' ? (
            <MessagesScreen
              listings={allListings}
              conversations={conversations}
              onOpen={l => { setActiveListing(l); setScreen('thread'); }}
              onBrowse={() => setTab('browse')}
            />
          ) : null}
          {tab === 'profile' ? (
            <ProfileScreen
              email={email}
              myListings={myListings}
              onOpen={openListing}
              saved={saved.size}
              trades={trades}
              onSignOut={() => { setCode(''); setScreen('login'); }}
            />
          ) : null}
          {toast ? (
            <View style={styles.toast} pointerEvents="none">
              <Text style={styles.toastText}>{toast}</Text>
            </View>
          ) : null}
        </View>
        <SafeAreaView style={{ backgroundColor: colors.white }}>
          <TabBar active={tab} unread={unread} onSelect={setTab} onSell={() => setScreen('sell')} />
        </SafeAreaView>
      </View>
    );
  }

  // ---------- SELL ----------
  if (screen === 'sell') {
    return (
      <SafeAreaView style={styles.browseContainer}>
        <SellScreen onCancel={() => goHome()} onPost={postListing} />
      </SafeAreaView>
    );
  }

  // ---------- DETAIL ----------
  if (screen === 'detail' && activeListing) {
    const l = activeListing;
    const seller = sellerRating(l.seller);
    const isSaved = saved.has(l.id);
    return (
      <SafeAreaView style={styles.browseContainer}>
        <View style={[styles.topbar, styles.detailBar]}>
          <TouchableOpacity onPress={() => goHome()}>
            <Text style={styles.backArrow}>← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => toggleSave(l.id)} accessibilityRole="button" accessibilityLabel={isSaved ? 'Remove from saved' : 'Save listing'}>
            <Text style={styles.backArrow}>{isSaved ? '♥ Saved' : '♡ Save'}</Text>
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          <View style={[styles.detailArt, { backgroundColor: tintOf(l) }]}>
            <Text style={{ fontSize: 84 }}>{l.emoji}</Text>
          </View>
          <View style={{ padding: 20 }}>
            <View style={styles.tagRow}>
              <View style={styles.tag}><Text style={styles.tagText}>{categoryOf(l)}</Text></View>
              {l.course ? <View style={[styles.tag, styles.tagMaroon]}><Text style={[styles.tagText, { color: colors.cream }]}>{l.course}</Text></View> : null}
              <Text style={styles.posted}>{postedLabel(l)}</Text>
            </View>
            <Text style={styles.detailTitle}>{l.title}</Text>
            <Text style={styles.detailPrice}>${l.price}</Text>
            <Text style={styles.detailDesc}>{l.desc}</Text>
            <View style={styles.meetRow}>
              <Text style={{ fontSize: 18 }}>📍</Text>
              <View style={{ marginLeft: 10 }}>
                <Text style={{ fontWeight: '700', color: colors.text }}>Suggested meetup: {meetSpotOf(l)}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>Public campus spot · plan it in the Meeting tab</Text>
              </View>
            </View>
            <View style={styles.sellerRow}>
              <View style={styles.avatar}>
                <Text style={{ color: '#FBF6F1', fontWeight: '800' }}>{initials(l.seller)}</Text>
              </View>
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={{ fontWeight: '700' }}>{l.seller}</Text>
                <Text style={{ color: '#6A5750', fontSize: 13 }}>✓ Verified @vt.edu</Text>
              </View>
              <Text style={styles.sellerStars}>
                <Text style={{ color: colors.orange }}>★</Text> {seller.stars}
                {seller.reviews ? <Text style={{ color: colors.muted, fontWeight: '400' }}> ({seller.reviews})</Text> : null}
              </Text>
            </View>
            {l.mine ? (
              <View style={styles.mineNote}><Text style={{ color: colors.green, fontWeight: '700' }}>✓ This is your listing. Buyers will message you here.</Text></View>
            ) : (
              <TouchableOpacity style={styles.btn} onPress={() => setScreen('thread')}>
                <Text style={styles.btnText}>Contact Seller</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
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
          <TouchableOpacity style={styles.btn} onPress={() => recordTrade(activeListing)}>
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
  detailTitle: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  detailPrice: { fontSize: 22, fontWeight: '800', color: '#7A1B3A', marginBottom: 12 },
  detailDesc: { fontSize: 15, color: '#3A2A26', lineHeight: 22, marginBottom: 16 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#E6D9CE', borderRadius: 14, padding: 14, marginBottom: 20 },
  homeShell: { flex: 1, backgroundColor: colors.cream },
  homeTop: { backgroundColor: colors.maroon },
  toast: {
    position: 'absolute', bottom: 16, left: 16, right: 16, backgroundColor: colors.text, borderRadius: 14,
    padding: 14, alignItems: 'center',
  },
  toastText: { color: colors.white, fontWeight: '700' },
  detailBar: { flexDirection: 'row', justifyContent: 'space-between' },
  detailArt: { height: 200, alignItems: 'center', justifyContent: 'center' },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  tag: { backgroundColor: '#F3ECE6', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  tagMaroon: { backgroundColor: colors.maroon },
  tagText: { fontSize: 12, fontWeight: '800', color: colors.text },
  posted: { color: colors.muted, fontSize: 12, marginLeft: 'auto' },
  meetRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF3E6', borderRadius: 14, padding: 14, marginBottom: 12,
  },
  sellerStars: { fontWeight: '800', color: colors.text },
  mineNote: { backgroundColor: '#E6F3EA', borderRadius: 12, padding: 14, alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#7A1B3A', alignItems: 'center', justifyContent: 'center' },
});
