import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from './theme';
import { Listing, meetSpotOf, postedLabel, sellerRating, tintOf } from './listings';
import { formatPrice, isSold } from '../listings/model';

type Props = {
  listing: Listing;
  /** True when the signed-in student posted this listing. */
  mine: boolean;
  saved: boolean;
  onPress: () => void;
  onToggleSave: () => void;
};

export default function ListingTile({ listing, mine, saved, onPress, onToggleSave }: Props) {
  const rating = sellerRating(mine ? 'You' : listing.seller);
  const sold = isSold(listing);
  return (
    <TouchableOpacity
      style={[styles.tile, sold && styles.sold]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${listing.title}, ${formatPrice(listing.price)}${sold ? ', sold' : ''}`}
    >
      <View style={[styles.art, { backgroundColor: tintOf(listing) }]}>
        <Text style={styles.emoji}>{listing.emoji}</Text>
        <TouchableOpacity
          style={styles.heart}
          onPress={onToggleSave}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove from saved' : 'Save listing'}
        >
          <Text style={{ fontSize: 15, color: saved ? colors.maroon : colors.muted }}>{saved ? '♥' : '♡'}</Text>
        </TouchableOpacity>
        {listing.course ? (
          <View style={styles.courseTag}>
            <Text style={styles.courseTagText}>{listing.course}</Text>
          </View>
        ) : null}
        <View style={[styles.priceBadge, sold && styles.soldBadge]}>
          <Text style={styles.priceText}>{sold ? 'SOLD' : formatPrice(listing.price)}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{listing.title}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          <Text style={{ color: colors.orange }}>★</Text> {rating.stars}
          <Text style={{ color: colors.green }}>  ✓ Verified</Text>
        </Text>
        <Text style={styles.meta} numberOfLines={1}>📍 {meetSpotOf(listing)}</Text>
        <Text style={styles.time}>{mine ? 'Your listing · ' : ''}{postedLabel(listing)}</Text>
      </View>
    </TouchableOpacity>
  );
}

export function SkeletonTile({ opacity }: { opacity: Animated.Value }) {
  return (
    <Animated.View style={[styles.tile, { opacity }]}>
      <View style={[styles.art, { backgroundColor: '#EFE6DE' }]} />
      <View style={styles.body}>
        <View style={[styles.bar, { width: '90%' }]} />
        <View style={[styles.bar, { width: '60%' }]} />
        <View style={[styles.bar, { width: '40%' }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: '48.5%',
    backgroundColor: colors.white,
    borderRadius: 18,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#5E1129',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  art: { height: 104, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 44 },
  heart: {
    position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center',
  },
  courseTag: {
    position: 'absolute', top: 8, left: 8, backgroundColor: colors.maroon,
    borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3,
  },
  courseTagText: { color: colors.cream, fontSize: 10, fontWeight: '800' },
  priceBadge: {
    position: 'absolute', bottom: 8, left: 8, backgroundColor: colors.orange,
    borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3,
  },
  priceText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  sold: { opacity: 0.6 },
  soldBadge: { backgroundColor: colors.muted },
  body: { padding: 10, gap: 3 },
  title: { fontWeight: '700', fontSize: 13.5, color: colors.text, minHeight: 34 },
  meta: { color: colors.muted, fontSize: 11.5 },
  time: { color: '#A08F86', fontSize: 11 },
  bar: { height: 10, borderRadius: 5, backgroundColor: '#EFE6DE', marginBottom: 4 },
});
