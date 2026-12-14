import React, { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { colors } from './theme';
import { CATEGORIES, Category } from './listings';
import { CAMPUS_LOCATIONS } from '../meetups/model';

export type NewListing = {
  title: string;
  course: string;
  price: number;
  category: Category;
  desc: string;
  meetSpot: string;
};

type Props = {
  onCancel: () => void;
  onPost: (listing: NewListing) => void;
};

export default function SellScreen({ onCancel, onPost }: Props) {
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<Category>('Textbooks');
  const [desc, setDesc] = useState('');
  const [meetSpot, setMeetSpot] = useState<string>(CAMPUS_LOCATIONS[0].name);
  const [error, setError] = useState('');

  const post = () => {
    const amount = Number(price);
    if (!title.trim()) return setError('Give your listing a title.');
    if (!price.trim() || !Number.isFinite(amount) || amount < 0) return setError('Enter a price in dollars, like 25.');
    setError('');
    onPost({
      title: title.trim(),
      course: course.trim().toUpperCase(),
      price: Math.round(amount),
      category,
      desc: desc.trim() || 'Posted by a verified Hokie.',
      meetSpot,
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.top}>
        <TouchableOpacity onPress={onCancel}><Text style={styles.cancel}>Cancel</Text></TouchableOpacity>
        <Text style={styles.heading}>Sell something</Text>
        <View style={{ width: 52 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 6 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>What are you selling?</Text>
        <TextInput style={styles.input} placeholder="e.g. CS 3214 Textbook" placeholderTextColor="#A08F86" value={title} onChangeText={setTitle} />

        <Text style={styles.label}>Course number (optional)</Text>
        <TextInput style={styles.input} placeholder="e.g. CS 3214" placeholderTextColor="#A08F86" autoCapitalize="characters" value={course} onChangeText={setCourse} />

        <Text style={styles.label}>Price</Text>
        <TextInput style={styles.input} placeholder="$" placeholderTextColor="#A08F86" keyboardType="number-pad" value={price} onChangeText={t => setPrice(t.replace(/[^\d.]/g, ''))} />

        <Text style={styles.label}>Category</Text>
        <View style={styles.wrap}>
          {CATEGORIES.map(c => (
            <TouchableOpacity key={c.id} style={[styles.pill, category === c.id && styles.pillOn]} onPress={() => setCategory(c.id)}>
              <Text style={[styles.pillText, category === c.id && { color: colors.white }]}>{c.emoji} {c.id}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Preferred meetup spot</Text>
        <View style={styles.wrap}>
          {CAMPUS_LOCATIONS.map(loc => (
            <TouchableOpacity key={loc.id} style={[styles.pill, meetSpot === loc.name && styles.pillOn]} onPress={() => setMeetSpot(loc.name)}>
              <Text style={[styles.pillText, meetSpot === loc.name && { color: colors.white }]}>📍 {loc.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
          placeholder="Condition, edition, pickup details…"
          placeholderTextColor="#A08F86"
          multiline
          value={desc}
          onChangeText={setDesc}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity style={styles.btn} onPress={post}>
          <Text style={styles.btnText}>Post listing</Text>
        </TouchableOpacity>
        <Text style={styles.note}>Only verified @vt.edu students can see and message you.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  top: {
    backgroundColor: colors.maroon, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  cancel: { color: colors.creamText, fontWeight: '700' },
  heading: { color: colors.cream, fontWeight: '800', fontSize: 18 },
  label: { fontWeight: '800', color: colors.text, marginTop: 10, marginBottom: 4 },
  input: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    padding: 13, fontSize: 15, color: colors.text,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    backgroundColor: colors.white, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: colors.border,
  },
  pillOn: { backgroundColor: colors.maroon, borderColor: colors.maroon },
  pillText: { color: colors.text, fontWeight: '600', fontSize: 13 },
  error: { color: colors.orange, fontWeight: '700', marginTop: 8 },
  btn: { backgroundColor: colors.orange, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  btnText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  note: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 8 },
});
