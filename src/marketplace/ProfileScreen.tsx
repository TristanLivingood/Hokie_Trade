import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from './theme';
import { Listing, TradeRecord, initials, postedLabel, tintOf } from './listings';
import { formatPrice, isSold } from '../listings/model';

type Props = {
  email: string;
  myListings: Listing[];
  onOpen: (listing: Listing) => void;
  saved: number;
  trades: TradeRecord[];
  onSignOut: () => void;
};

export default function ProfileScreen({ email, myListings, onOpen, saved, trades, onSignOut }: Props) {
  const name = email.split('@')[0] || 'Hokie';
  const rated = trades.filter(t => t.stars > 0);
  const average = rated.length ? (rated.reduce((sum, t) => sum + t.stars, 0) / rated.length).toFixed(1) : 'New';
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={styles.hero}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{initials(name) || 'H'}</Text></View>
        <Text style={styles.name}>{name}</Text>
        <View style={styles.verified}><Text style={styles.verifiedText}>✓ Verified Hokie · {email}</Text></View>
        <Text style={styles.bio}>Computer Science · Class of 2027 · Member since Aug 2025</Text>
        <Text style={styles.ratingLine}>
          <Text style={{ color: colors.orangeSoft }}>★</Text> {average} seller rating · {rated.length} reviews
        </Text>
      </View>
      <View style={styles.stats}>
        <Stat value={myListings.length} label="Listed" />
        <Stat value={saved} label="Saved" />
        <Stat value={trades.length} label="Trades" />
      </View>
      <Text style={styles.section}>Your listings</Text>
      {myListings.length === 0 ? (
        <Text style={styles.none}>Nothing listed yet. Tap ＋ Sell to post something.</Text>
      ) : myListings.map(l => (
        <TouchableOpacity key={l.id} style={styles.listing} onPress={() => onOpen(l)}>
          <View style={[styles.art, { backgroundColor: tintOf(l) }]}><Text style={{ fontSize: 24 }}>{l.emoji}</Text></View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.listingTitle} numberOfLines={1}>{l.title}</Text>
            <Text style={styles.listingMeta}>{formatPrice(l.price)} · {postedLabel(l)}</Text>
          </View>
          {isSold(l) ? (
            <View style={styles.soldTag}><Text style={styles.soldText}>Sold</Text></View>
          ) : (
            <View style={styles.active}><Text style={styles.activeText}>Active</Text></View>
          )}
        </TouchableOpacity>
      ))}
      <Text style={styles.section}>Trade history</Text>
      {trades.map(t => (
        <View key={t.id} style={styles.listing}>
          <View style={[styles.art, { backgroundColor: '#F3ECE6' }]}><Text style={{ fontSize: 24 }}>{t.emoji}</Text></View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.listingTitle} numberOfLines={1}>{t.title}</Text>
            <Text style={styles.listingMeta} numberOfLines={1}>
              {t.role} {t.role === 'Sold' ? 'to' : 'from'} {t.with} · {t.when}
            </Text>
            <Text style={styles.listingMeta} numberOfLines={1}>📍 {t.spot}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[styles.tradePrice, t.role === 'Sold' && { color: colors.green }]}>
              {t.role === 'Sold' ? '+' : '−'}${t.price}
            </Text>
            <Text style={{ color: colors.orange, fontSize: 12 }}>{'★'.repeat(t.stars)}</Text>
          </View>
        </View>
      ))}
      <View style={styles.card}>
        <Row icon="🛡️" text="Only @vt.edu students can message you" />
        <Row icon="📍" text="Meet at 14 public VT spots, from Newman to the Duck Pond" />
        <Row icon="⭐" text="Rate every trade to build trust" />
      </View>
      <TouchableOpacity style={styles.signOut} onPress={onSignOut}>
        <Text style={styles.signOutText}>Sign out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Row({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.row}>
      <Text style={{ fontSize: 18, width: 30 }}>{icon}</Text>
      <Text style={{ color: colors.text, flex: 1 }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.maroon, alignItems: 'center', paddingTop: 24, paddingBottom: 48,
    borderBottomLeftRadius: 26, borderBottomRightRadius: 26,
  },
  avatar: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: colors.orange, alignItems: 'center',
    justifyContent: 'center', borderWidth: 4, borderColor: colors.cream,
  },
  avatarText: { color: colors.white, fontSize: 30, fontWeight: '800' },
  name: { color: colors.cream, fontSize: 22, fontWeight: '800', marginTop: 10 },
  verified: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginTop: 6 },
  verifiedText: { color: colors.creamText, fontSize: 12, fontWeight: '600' },
  stats: {
    flexDirection: 'row', backgroundColor: colors.white, marginHorizontal: 16, marginTop: -28, borderRadius: 18,
    paddingVertical: 14, borderWidth: 1, borderColor: colors.border, elevation: 3,
    shadowColor: '#5E1129', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.maroon },
  statLabel: { color: colors.muted, fontSize: 12, marginTop: 2 },
  card: {
    backgroundColor: colors.white, margin: 16, borderRadius: 18, padding: 6,
    borderWidth: 1, borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  section: { fontSize: 17, fontWeight: '800', color: colors.text, marginHorizontal: 16, marginTop: 20, marginBottom: 10 },
  none: { color: colors.muted, marginHorizontal: 16 },
  listing: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 16, padding: 10,
    marginHorizontal: 16, marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  art: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  listingTitle: { fontWeight: '700', color: colors.text },
  listingMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  active: { backgroundColor: '#E6F3EA', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  activeText: { color: colors.green, fontWeight: '800', fontSize: 11 },
  soldTag: { backgroundColor: '#EFE6DE', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  soldText: { color: colors.muted, fontWeight: '800', fontSize: 11 },
  bio: { color: colors.creamText, fontSize: 12, marginTop: 8 },
  ratingLine: { color: colors.cream, fontSize: 13, fontWeight: '700', marginTop: 4 },
  tradePrice: { fontWeight: '800', color: colors.maroon },
  signOut: { marginHorizontal: 16, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.maroon, alignItems: 'center' },
  signOutText: { color: colors.maroon, fontWeight: '800' },
});
