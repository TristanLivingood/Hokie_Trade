import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from './theme';

export type Tab = 'browse' | 'saved' | 'messages' | 'profile';

type Props = {
  active: Tab;
  unread: number;
  onSelect: (tab: Tab) => void;
  onSell: () => void;
};

const LEFT: { id: Tab; icon: string; label: string }[] = [
  { id: 'browse', icon: '🏠', label: 'Browse' },
  { id: 'saved', icon: '♥', label: 'Saved' },
];
const RIGHT: { id: Tab; icon: string; label: string }[] = [
  { id: 'messages', icon: '💬', label: 'Messages' },
  { id: 'profile', icon: '👤', label: 'Profile' },
];

export default function TabBar({ active, unread, onSelect, onSell }: Props) {
  const item = (t: { id: Tab; icon: string; label: string }) => {
    const on = active === t.id;
    return (
      <TouchableOpacity
        key={t.id}
        style={styles.item}
        onPress={() => onSelect(t.id)}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        accessibilityLabel={t.label}
      >
        <Text style={[styles.icon, { opacity: on ? 1 : 0.5, color: colors.maroon }]}>{t.icon}</Text>
        <Text style={[styles.label, on && styles.labelOn]}>{t.label}</Text>
        {t.id === 'messages' && unread > 0 ? (
          <View style={styles.badge}><Text style={styles.badgeText}>{unread}</Text></View>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.bar}>
      {LEFT.map(item)}
      <View style={styles.item}>
        <TouchableOpacity style={styles.sell} onPress={onSell} accessibilityRole="button" accessibilityLabel="Sell something">
          <Text style={styles.sellPlus}>＋</Text>
        </TouchableOpacity>
        <Text style={[styles.label, { marginTop: 2 }]}>Sell</Text>
      </View>
      {RIGHT.map(item)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border,
    paddingTop: 8, paddingBottom: 6,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  icon: { fontSize: 20 },
  label: { fontSize: 11, color: colors.muted, marginTop: 2, fontWeight: '600' },
  labelOn: { color: colors.maroon, fontWeight: '800' },
  sell: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: colors.orange, marginTop: -26,
    alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.white,
    shadowColor: colors.orange, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 5,
  },
  sellPlus: { color: colors.white, fontSize: 26, fontWeight: '800', marginTop: -2 },
  badge: {
    position: 'absolute', top: -4, right: '26%', backgroundColor: colors.orange, borderRadius: 9,
    minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '800' },
});
