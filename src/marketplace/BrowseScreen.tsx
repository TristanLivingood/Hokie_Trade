import React, { useEffect, useState } from 'react';
import {
  Animated, FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { colors } from './theme';
import ListingTile, { SkeletonTile } from './ListingTile';
import {
  CATEGORIES, Category, FEATURED_IDS, Listing, categoryOf, postedAt, tintOf,
} from './listings';
import { filterListings, formatPrice, isOwner } from '../listings/model';

export type SortOrder = 'recommended' | 'newest' | 'priceLow' | 'priceHigh';

export type BrowseFilters = {
  query: string;
  category: Category | null;
  maxPrice: number | null;
  sort: SortOrder;
  panelOpen: boolean;
};

export const DEFAULT_FILTERS: BrowseFilters = {
  query: '', category: null, maxPrice: null, sort: 'recommended', panelOpen: false,
};

const SORTS: { id: SortOrder; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'newest', label: 'Newest' },
  { id: 'priceLow', label: 'Price: low → high' },
  { id: 'priceHigh', label: 'Price: high → low' },
];
const PRICES: { value: number | null; label: string }[] = [
  { value: null, label: 'Any price' },
  { value: 25, label: 'Under $25' },
  { value: 50, label: 'Under $50' },
  { value: 100, label: 'Under $100' },
];

type Props = {
  mode: 'browse' | 'saved';
  email: string;
  listings: Listing[];
  saved: Set<number>;
  filters: BrowseFilters;
  loading: boolean;
  onChangeFilters: (next: BrowseFilters) => void;
  onToggleSave: (id: number) => void;
  onOpen: (listing: Listing) => void;
};

export function applyFilters(all: Listing[], f: BrowseFilters): Listing[] {
  // Text search is shared with the tested listing model, so "cs3704",
  // "CS 3704", and "CS-3704" all match the same listings (US-006).
  const result = filterListings(all, f.query).filter(l =>
    (!f.category || categoryOf(l) === f.category) &&
    (f.maxPrice === null || l.price < f.maxPrice)
  );
  if (f.sort === 'newest') result.sort((a, b) => postedAt(b) - postedAt(a));
  if (f.sort === 'priceLow') result.sort((a, b) => a.price - b.price);
  if (f.sort === 'priceHigh') result.sort((a, b) => b.price - a.price);
  return result;
}

export default function BrowseScreen({
  mode, email, listings, saved, filters, loading, onChangeFilters, onToggleSave, onOpen,
}: Props) {
  const set = (patch: Partial<BrowseFilters>) => onChangeFilters({ ...filters, ...patch });
  const [pulse] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    if (!loading) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 550, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.45, duration: 550, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [loading, pulse]);

  const source = mode === 'saved' ? listings.filter(l => saved.has(l.id)) : listings;
  const results = applyFilters(source, filters);
  const activeFilterCount = (filters.maxPrice !== null ? 1 : 0) + (filters.sort !== 'recommended' ? 1 : 0);
  const narrowed = !!filters.query.trim() || !!filters.category || activeFilterCount > 0;
  const featured = FEATURED_IDS
    .map(id => listings.find(l => l.id === id))
    .filter((l): l is Listing => !!l);

  const countLabel = mode === 'saved'
    ? `${results.length} saved ${results.length === 1 ? 'item' : 'items'}`
    : narrowed
      ? `${results.length} ${results.length === 1 ? 'listing' : 'listings'}${filters.query.trim() ? ` for “${filters.query.trim()}”` : ''}`
      : '99+ listings from verified Hokies';

  const header = (
    <View>
      {mode === 'browse' ? (
        <View style={styles.hero}>
          <Text style={styles.greeting}>Hey Hokie 👋</Text>
          <Text style={styles.heroSub}>✓ Verified · {email}</Text>
        </View>
      ) : (
        <View style={styles.hero}>
          <Text style={styles.greeting}>Saved ♥</Text>
          <Text style={styles.heroSub}>Listings you’re keeping an eye on</Text>
        </View>
      )}

      <View style={styles.searchRow}>
        <TextInput
          style={styles.search}
          placeholder="Search course or item, e.g. CS 3704"
          placeholderTextColor="#A08F86"
          value={filters.query}
          onChangeText={query => set({ query })}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        <TouchableOpacity
          style={[styles.filterBtn, filters.panelOpen && styles.filterBtnOn]}
          onPress={() => set({ panelOpen: !filters.panelOpen })}
          accessibilityRole="button"
          accessibilityLabel="Filters"
        >
          <Text style={[styles.filterBtnText, filters.panelOpen && { color: colors.white }]}>⚙︎ Filters</Text>
          {activeFilterCount > 0 ? (
            <View style={styles.filterCount}><Text style={styles.filterCountText}>{activeFilterCount}</Text></View>
          ) : null}
        </TouchableOpacity>
      </View>

      {filters.panelOpen ? (
        <View style={styles.panel}>
          <Text style={styles.panelLabel}>Sort by</Text>
          <View style={styles.wrap}>
            {SORTS.map(s => (
              <Pill key={s.id} label={s.label} on={filters.sort === s.id} onPress={() => set({ sort: s.id })} />
            ))}
          </View>
          <Text style={styles.panelLabel}>Price</Text>
          <View style={styles.wrap}>
            {PRICES.map(p => (
              <Pill key={p.label} label={p.label} on={filters.maxPrice === p.value} onPress={() => set({ maxPrice: p.value })} />
            ))}
          </View>
          <View style={styles.panelFooter}>
            <Text style={styles.panelNote}>✓ Only verified @vt.edu sellers, always</Text>
            <TouchableOpacity onPress={() => onChangeFilters({ ...DEFAULT_FILTERS, panelOpen: true })}>
              <Text style={styles.reset}>Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Pill label="✨ All" on={!filters.category} onPress={() => set({ category: null })} />
        {CATEGORIES.map(c => (
          <Pill
            key={c.id}
            label={`${c.emoji} ${c.id}`}
            on={filters.category === c.id}
            onPress={() => set({ category: filters.category === c.id ? null : c.id })}
          />
        ))}
      </ScrollView>

      {mode === 'browse' && !narrowed && !loading ? (
        <View>
          <Text style={styles.section}>🔥 Popular at VT this week</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
            {featured.map(l => (
              <TouchableOpacity key={l.id} style={[styles.feature, { backgroundColor: tintOf(l) }]} onPress={() => onOpen(l)}>
                <Text style={{ fontSize: 34 }}>{l.emoji}</Text>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.featureTitle} numberOfLines={2}>{l.title}</Text>
                  <Text style={styles.featurePrice}>{formatPrice(l.price)}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : null}

      <Text style={styles.count}>{loading ? 'Loading listings near campus…' : countLabel}</Text>
    </View>
  );

  if (loading) {
    return (
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        {header}
        <View style={styles.skeletonGrid}>
          {[0, 1, 2, 3, 4, 5].map(i => <SkeletonTile key={i} opacity={pulse} />)}
        </View>
      </ScrollView>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={results}
      keyExtractor={l => String(l.id)}
      numColumns={2}
      columnWrapperStyle={styles.row}
      ListHeaderComponent={header}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{ paddingBottom: 24 }}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={{ fontSize: 40 }}>{mode === 'saved' && !narrowed ? '♡' : '🔍'}</Text>
          <Text style={styles.emptyText}>
            {mode === 'saved' && !narrowed
              ? 'Nothing saved yet. Tap ♡ on a listing to save it here.'
              : 'No listings match yet. Try a course number like CS 3704 or clear your filters.'}
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <ListingTile
          listing={item}
          mine={isOwner(item, email)}
          saved={saved.has(item.id)}
          onPress={() => onOpen(item)}
          onToggleSave={() => onToggleSave(item.id)}
        />
      )}
    />
  );
}

function Pill({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.pill, on && styles.pillOn]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
    >
      <Text style={[styles.pillText, on && styles.pillTextOn]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  hero: {
    backgroundColor: colors.maroon, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40,
    borderBottomLeftRadius: 26, borderBottomRightRadius: 26,
  },
  greeting: { color: colors.cream, fontSize: 26, fontWeight: '800' },
  heroSub: { color: colors.creamText, fontSize: 13, marginTop: 4 },
  searchRow: { flexDirection: 'row', gap: 8, marginHorizontal: 16, marginTop: -24 },
  search: {
    flex: 1, backgroundColor: colors.white, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: colors.text, borderWidth: 1, borderColor: colors.border,
    shadowColor: '#5E1129', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  filterBtn: {
    backgroundColor: colors.white, borderRadius: 14, paddingHorizontal: 12, justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border, elevation: 3,
  },
  filterBtnOn: { backgroundColor: colors.maroon, borderColor: colors.maroon },
  filterBtnText: { fontWeight: '700', color: colors.maroon, fontSize: 13 },
  filterCount: {
    position: 'absolute', top: -6, right: -6, backgroundColor: colors.orange, borderRadius: 9,
    minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center',
  },
  filterCountText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  panel: {
    backgroundColor: colors.white, marginHorizontal: 16, marginTop: 10, padding: 14, borderRadius: 16,
    borderWidth: 1, borderColor: colors.border,
  },
  panelLabel: { fontWeight: '800', color: colors.text, fontSize: 13, marginBottom: 8, marginTop: 4 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  panelFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  panelNote: { color: colors.green, fontSize: 12, fontWeight: '600' },
  reset: { color: colors.orange, fontWeight: '800' },
  chips: { paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  pill: {
    backgroundColor: colors.white, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: colors.border,
  },
  pillOn: { backgroundColor: colors.maroon, borderColor: colors.maroon },
  pillText: { color: colors.text, fontWeight: '600', fontSize: 13 },
  pillTextOn: { color: colors.white },
  section: { fontSize: 17, fontWeight: '800', color: colors.text, marginHorizontal: 16, marginBottom: 10 },
  feature: { width: 230, borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center' },
  featureTitle: { fontWeight: '700', color: colors.text, fontSize: 13 },
  featurePrice: { fontWeight: '800', color: colors.maroon, marginTop: 4 },
  count: { color: colors.muted, fontSize: 13, marginHorizontal: 16, marginTop: 16, marginBottom: 10, fontWeight: '600' },
  row: { justifyContent: 'space-between', paddingHorizontal: 16 },
  skeletonGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16 },
  empty: { alignItems: 'center', padding: 32, gap: 8 },
  emptyText: { color: colors.muted, textAlign: 'center', fontSize: 14 },
});
