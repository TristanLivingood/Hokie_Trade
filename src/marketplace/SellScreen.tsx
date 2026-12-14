import React, { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { colors } from './theme';
import { CATEGORIES } from './listings';
import { CAMPUS_LOCATIONS } from '../meetups/model';
import {
  DESC_MAX, LISTING_CONDITIONS, TITLE_MAX, conditionRequired, courseRequired, emptyListingDraft,
} from '../listings/model';
import type { ListingDraft, ListingErrors, ListingField } from '../listings/model';

type Props = {
  /** Present when editing: the form opens prefilled with this listing. */
  initial?: ListingDraft;
  onCancel: () => void;
  /**
   * Validation lives in src/listings/model.ts (createListing / updateListing),
   * so the rules have one home. Returns field errors, or nothing on success.
   */
  onSubmit: (draft: ListingDraft) => ListingErrors | void;
};

export default function SellScreen({ initial, onCancel, onSubmit }: Props) {
  const isEdit = !!initial;
  const [draft, setDraft] = useState<ListingDraft>(() => initial ?? { ...emptyListingDraft(), category: 'Textbooks' });
  const [errors, setErrors] = useState<ListingErrors>({});

  const set = (field: ListingField, value: string) => {
    setDraft(previous => ({
      ...previous,
      [field]: value,
      // A new category gets that category's icon instead of the old one.
      ...(field === 'category' ? { emoji: '' } : {}),
    }));
    if (errors[field]) setErrors(previous => ({ ...previous, [field]: undefined }));
  };

  const submit = () => {
    const result = onSubmit(draft);
    if (result) setErrors(result);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const fieldError = (field: ListingField) => errors[field]
    ? <Text accessibilityRole="alert" style={styles.fieldError}>{errors[field]}</Text>
    : null;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.top}>
        <TouchableOpacity onPress={onCancel} accessibilityRole="button"><Text style={styles.cancel}>Cancel</Text></TouchableOpacity>
        <Text accessibilityRole="header" style={styles.heading}>{isEdit ? 'Edit listing' : 'Sell something'}</Text>
        <View style={{ width: 52 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 6 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>What are you selling?</Text>
        <TextInput accessibilityLabel="Listing title" style={[styles.input, errors.title && styles.inputError]}
          placeholder="e.g. CS 3214 Textbook" placeholderTextColor="#A08F86" maxLength={TITLE_MAX}
          value={draft.title} onChangeText={v => set('title', v)} />
        {fieldError('title')}

        <Text style={styles.label}>Category</Text>
        <View style={styles.wrap}>
          {CATEGORIES.map(c => (
            <TouchableOpacity key={c.id} accessibilityRole="radio" accessibilityState={{ checked: draft.category === c.id }}
              style={[styles.pill, draft.category === c.id && styles.pillOn]} onPress={() => set('category', c.id)}>
              <Text style={[styles.pillText, draft.category === c.id && { color: colors.white }]}>{c.emoji} {c.id}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {fieldError('category')}

        <Text style={styles.label}>Course number{courseRequired(draft.category) ? '' : ' (optional)'}</Text>
        <TextInput accessibilityLabel="Course number, for example CS 3704"
          style={[styles.input, errors.course && styles.inputError]} placeholder="e.g. CS 3214" placeholderTextColor="#A08F86"
          autoCapitalize="characters" autoCorrect={false} maxLength={12}
          value={draft.course} onChangeText={v => set('course', v)} />
        {fieldError('course')}

        <Text style={styles.label}>Price</Text>
        <TextInput accessibilityLabel="Price in dollars" style={[styles.input, errors.price && styles.inputError]}
          placeholder="$" placeholderTextColor="#A08F86" keyboardType="decimal-pad" maxLength={9}
          value={draft.price} onChangeText={v => set('price', v)} />
        {fieldError('price')}

        {conditionRequired(draft.category) ? (
          <>
            <Text style={styles.label}>Condition</Text>
            <View style={styles.wrap}>
              {LISTING_CONDITIONS.map(c => (
                <TouchableOpacity key={c.id} accessibilityRole="radio" accessibilityState={{ checked: draft.condition === c.id }}
                  style={[styles.pill, draft.condition === c.id && styles.pillOn]} onPress={() => set('condition', c.id)}>
                  <Text style={[styles.pillText, draft.condition === c.id && { color: colors.white }]}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {fieldError('condition')}
          </>
        ) : null}

        <Text style={styles.label}>Preferred meetup spot</Text>
        <View style={styles.wrap}>
          {CAMPUS_LOCATIONS.map(loc => (
            <TouchableOpacity key={loc.id} accessibilityRole="radio" accessibilityState={{ checked: draft.meetSpot === loc.name }}
              style={[styles.pill, draft.meetSpot === loc.name && styles.pillOn]} onPress={() => set('meetSpot', loc.name)}>
              <Text style={[styles.pillText, draft.meetSpot === loc.name && { color: colors.white }]}>📍 {loc.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {fieldError('meetSpot')}

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          accessibilityLabel="Description"
          style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }, errors.desc && styles.inputError]}
          placeholder="Edition, wear, pickup details…"
          placeholderTextColor="#A08F86"
          multiline
          maxLength={DESC_MAX}
          value={draft.desc}
          onChangeText={v => set('desc', v)}
        />
        {fieldError('desc')}

        {errorCount > 0 ? (
          <Text accessibilityRole="alert" style={styles.error}>
            Fix {errorCount === 1 ? 'the highlighted field' : `the ${errorCount} highlighted fields`} to {isEdit ? 'save your changes' : 'post your listing'}.
          </Text>
        ) : null}
        <TouchableOpacity style={styles.btn} onPress={submit} accessibilityRole="button">
          <Text style={styles.btnText}>{isEdit ? 'Save changes' : 'Post listing'}</Text>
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
  inputError: { borderColor: '#962D16' },
  fieldError: { color: '#962D16', fontSize: 13, fontWeight: '600', marginTop: 2 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    backgroundColor: colors.white, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: colors.border,
  },
  pillOn: { backgroundColor: colors.maroon, borderColor: colors.maroon },
  pillText: { color: colors.text, fontWeight: '600', fontSize: 13 },
  error: { color: '#962D16', backgroundColor: '#FBE6DF', borderRadius: 10, padding: 12, fontWeight: '700', marginTop: 12 },
  btn: { backgroundColor: colors.orange, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  btnText: { color: colors.white, fontWeight: '800', fontSize: 16 },
  note: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 8 },
});
