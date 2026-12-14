import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from './theme';
import { Listing, tintOf } from './listings';
import type { ChatMessage, Conversation } from '../meetups/model';

type Props = {
  listings: Listing[];
  conversations: Record<number, Conversation>;
  onOpen: (listing: Listing) => void;
  onBrowse: () => void;
};

function preview(m: ChatMessage | undefined): string {
  if (!m) return '';
  if (m.type === 'meetup') return '📅 Meetup proposal';
  if (m.type === 'event') return m.text;
  return `${m.from === 'buyer' ? 'You: ' : ''}${m.text}`;
}

export default function MessagesScreen({ listings, conversations, onOpen, onBrowse }: Props) {
  const threads = listings.filter(l => (conversations[l.id]?.messages.length ?? 0) > 0);
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.hero}>
        <Text style={styles.heading}>Messages 💬</Text>
        <Text style={styles.sub}>Chats with verified Hokies</Text>
      </View>
      <FlatList
        data={threads}
        keyExtractor={l => String(l.id)}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 40 }}>💬</Text>
            <Text style={styles.emptyText}>No conversations yet. Open a listing and tap Contact Seller.</Text>
            <TouchableOpacity onPress={onBrowse}><Text style={styles.link}>Browse listings →</Text></TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const convo = conversations[item.id];
          const last = convo.messages[convo.messages.length - 1];
          return (
            <TouchableOpacity style={styles.row} onPress={() => onOpen(item)}>
              <View style={[styles.art, { backgroundColor: tintOf(item) }]}>
                <Text style={{ fontSize: 26 }}>{item.emoji}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.seller}>{item.seller}</Text>
                <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.preview} numberOfLines={1}>{preview(last)}</Text>
              </View>
              {convo.confirmedId ? <Text style={styles.confirmed}>Meetup ✓</Text> : null}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.maroon, padding: 20, borderBottomLeftRadius: 26, borderBottomRightRadius: 26 },
  heading: { color: colors.cream, fontSize: 26, fontWeight: '800' },
  sub: { color: colors.creamText, fontSize: 13, marginTop: 4 },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 16, padding: 12,
    marginBottom: 10, borderWidth: 1, borderColor: colors.border,
  },
  art: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  seller: { fontWeight: '800', color: colors.text },
  title: { color: colors.maroon, fontSize: 12, fontWeight: '600', marginTop: 1 },
  preview: { color: colors.muted, fontSize: 13, marginTop: 2 },
  confirmed: { color: colors.green, fontWeight: '800', fontSize: 12, marginLeft: 8 },
  empty: { alignItems: 'center', padding: 32, gap: 8 },
  emptyText: { color: colors.muted, textAlign: 'center' },
  link: { color: colors.orange, fontWeight: '800', marginTop: 4 },
});
