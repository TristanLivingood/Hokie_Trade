import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from './theme';
import { initials } from './listings';

type Props = {
  email: string;
  listed: number;
  saved: number;
  trades: number;
  onSignOut: () => void;
};

export default function ProfileScreen({ email, listed, saved, trades, onSignOut }: Props) {
  const name = email.split('@')[0] || 'Hokie';
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={styles.hero}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{initials(name) || 'H'}</Text></View>
        <Text style={styles.name}>{name}</Text>
        <View style={styles.verified}><Text style={styles.verifiedText}>✓ Verified Hokie · {email}</Text></View>
      </View>
      <View style={styles.stats}>
        <Stat value={listed} label="Listed" />
        <Stat value={saved} label="Saved" />
        <Stat value={trades} label="Trades" />
      </View>
      <View style={styles.card}>
        <Row icon="🛡️" text="Only @vt.edu students can message you" />
        <Row icon="📍" text="Meet at Newman, Squires, or the Drillfield" />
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
  signOut: { marginHorizontal: 16, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.maroon, alignItems: 'center' },
  signOutText: { color: colors.maroon, fontWeight: '800' },
});
