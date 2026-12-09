import React, { useState } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, SafeAreaView, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import {
  DESC_MAX, LISTING_CATEGORIES, LISTING_CONDITIONS, LISTING_EMOJIS, TITLE_MAX,
  conditionRequired, courseRequired, emptyListingDraft,
} from './model';
import type { ListingDraft, ListingErrors, ListingField } from './model';

type Props = {
  /** Present when editing: the form opens prefilled with this listing. */
  initial?: ListingDraft;
  onClose: () => void;
  /** Returns field errors if the listing could not be saved, otherwise nothing. */
  onSubmit: (draft: ListingDraft) => ListingErrors | void;
};

/** Mounted only while open, so cancelling always discards the draft. */
export default function ListingForm({ initial, onClose, onSubmit }: Props) {
  const isEdit = !!initial;
  const [draft, setDraft] = useState<ListingDraft>(() => initial ?? emptyListingDraft());
  const [errors, setErrors] = useState<ListingErrors>({});

  const set = (field: ListingField, value: string) => {
    setDraft(previous => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors(previous => ({ ...previous, [field]: undefined }));
  };

  // Validation lives in createListing (via onSubmit) so the rules have one home.
  const submit = () => {
    const submitErrors = onSubmit(draft);
    if (submitErrors) setErrors(submitErrors);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const showCondition = conditionRequired(draft.category);
  const courseLabel = courseRequired(draft.category) ? 'COURSE NUMBER' : 'COURSE NUMBER (OPTIONAL)';

  const fieldError = (field: ListingField) => errors[field]
    ? <Text accessibilityRole="alert" style={styles.fieldError}>{errors[field]}</Text>
    : null;

  return (
    <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.surface}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.header}>
            <View style={styles.flex}>
              <Text accessibilityRole="header" style={styles.title}>{isEdit ? 'Edit listing' : 'Sell an item'}</Text>
              <Text style={styles.subtitle}>
                {isEdit ? 'Changes show in Browse as soon as you save.' : 'Your listing appears in Browse right away.'}
              </Text>
            </View>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close listing form"
              style={styles.close} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>ICON</Text>
            <View style={styles.chips}>
              {LISTING_EMOJIS.map(emoji => (
                <TouchableOpacity key={emoji} accessibilityRole="radio"
                  accessibilityLabel={`Icon ${emoji}`}
                  accessibilityState={{ checked: draft.emoji === emoji }}
                  style={[styles.emoji, draft.emoji === emoji && styles.selected]}
                  onPress={() => set('emoji', emoji)}>
                  <Text style={styles.emojiText}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {fieldError('emoji')}

            <Text style={[styles.label, styles.section]}>TITLE</Text>
            <TextInput accessibilityLabel="Listing title" style={[styles.input, errors.title && styles.inputError]}
              value={draft.title} placeholder="e.g. CS 3704 textbook, 2nd edition" placeholderTextColor="#89756D"
              maxLength={TITLE_MAX} onChangeText={value => set('title', value)} />
            {fieldError('title')}

            <Text style={[styles.label, styles.section]}>CATEGORY</Text>
            <View style={styles.chips}>
              {LISTING_CATEGORIES.map(category => (
                <TouchableOpacity key={category.id} accessibilityRole="radio"
                  accessibilityState={{ checked: draft.category === category.id }}
                  style={[styles.chip, draft.category === category.id && styles.chipSelected]}
                  onPress={() => set('category', category.id)}>
                  <Text style={[styles.chipText, draft.category === category.id && styles.chipTextSelected]}>
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {fieldError('category')}

            <Text style={[styles.label, styles.section]}>{courseLabel}</Text>
            <TextInput accessibilityLabel="Course number, for example CS 3704"
              style={[styles.input, errors.course && styles.inputError]}
              value={draft.course} placeholder="CS 3704" placeholderTextColor="#89756D" maxLength={12}
              autoCapitalize="characters" autoCorrect={false} onChangeText={value => set('course', value)} />
            <Text style={styles.hint}>Buyers search by course number, so include it when you can.</Text>
            {fieldError('course')}

            <Text style={[styles.label, styles.section]}>PRICE (USD)</Text>
            <TextInput accessibilityLabel="Price in dollars" style={[styles.input, errors.price && styles.inputError]}
              value={draft.price} placeholder="25" placeholderTextColor="#89756D" maxLength={9}
              keyboardType="decimal-pad" onChangeText={value => set('price', value)} />
            {fieldError('price')}

            {showCondition ? (
              <>
                <Text style={[styles.label, styles.section]}>CONDITION</Text>
                <View style={styles.chips}>
                  {LISTING_CONDITIONS.map(condition => (
                    <TouchableOpacity key={condition.id} accessibilityRole="radio"
                      accessibilityState={{ checked: draft.condition === condition.id }}
                      style={[styles.chip, draft.condition === condition.id && styles.chipSelected]}
                      onPress={() => set('condition', condition.id)}>
                      <Text style={[styles.chipText, draft.condition === condition.id && styles.chipTextSelected]}>
                        {condition.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {fieldError('condition')}
              </>
            ) : null}

            <Text style={[styles.label, styles.section]}>DESCRIPTION (OPTIONAL)</Text>
            <TextInput accessibilityLabel="Description" multiline
              style={[styles.input, styles.multiline, errors.desc && styles.inputError]}
              value={draft.desc} placeholder="Edition, wear, pickup spot…" placeholderTextColor="#89756D"
              maxLength={DESC_MAX} onChangeText={value => set('desc', value)} />
            {fieldError('desc')}

            {errorCount > 0 ? (
              <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
                Fix {errorCount === 1 ? 'the highlighted field' : `the ${errorCount} highlighted fields`} to {isEdit ? 'save your changes' : 'post your listing'}.
              </Text>
            ) : null}
            <TouchableOpacity accessibilityRole="button" style={styles.primary} onPress={submit}>
              <Text style={styles.primaryText}>{isEdit ? 'Save changes' : 'Post listing'}</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={styles.cancel} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  surface: { flex: 1, backgroundColor: '#FBF6F1' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#E6D9CE', gap: 8 },
  title: { fontSize: 23, fontWeight: '800', color: '#3A1725' },
  subtitle: { fontSize: 13, color: '#6A5750', marginTop: 5 },
  close: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 22, color: '#7A1B3A' },
  content: { padding: 20, paddingBottom: 32 },
  label: { fontSize: 12, letterSpacing: 1, fontWeight: '800', color: '#6A5750', marginBottom: 10 },
  section: { marginTop: 22 },
  hint: { color: '#6A5750', fontSize: 12, lineHeight: 18, marginTop: 5 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: '#D6C3BA', justifyContent: 'center', backgroundColor: '#fff' },
  chipSelected: { backgroundColor: '#7A1B3A', borderColor: '#7A1B3A' },
  chipText: { fontWeight: '600', color: '#6A5750', fontSize: 13 },
  chipTextSelected: { color: '#fff' },
  emoji: { width: 48, height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#D6C3BA', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  emojiText: { fontSize: 24 },
  selected: { borderColor: '#7A1B3A', borderWidth: 2, backgroundColor: '#F5E8EE' },
  input: { minHeight: 50, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#D6C3BA', paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, color: '#231512' },
  inputError: { borderColor: '#962D16' },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  fieldError: { color: '#962D16', fontSize: 13, marginTop: 6, fontWeight: '600' },
  error: { padding: 12, backgroundColor: '#FBE6DF', borderRadius: 10, color: '#962D16', marginTop: 20, lineHeight: 20, fontSize: 14 },
  primary: { minHeight: 50, borderRadius: 12, backgroundColor: '#7A1B3A', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  primaryText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  cancel: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 14, fontWeight: '600', color: '#6A5750' },
});
