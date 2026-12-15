import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { addCalendarEvent } from '../store/appStore';
import { colors, fontFamily, fontSize, radius, spacing } from '../theme/tokens';

type Props = {
  onClose: () => void;
};

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={[styles.toggleTrack, value && styles.toggleTrackOn]}
      onPress={() => onChange(!value)}
    >
      <View style={[styles.toggleKnob, value && styles.toggleKnobOn]} />
    </Pressable>
  );
}

function AddRow({
  label,
  value,
  onAdd,
}: {
  label: string;
  value: string | null;
  onAdd: () => void;
}) {
  return (
    <View style={styles.addRow}>
      <Text style={styles.addRowLabel}>{label}</Text>
      {value ? (
        <View style={styles.addValueChip}>
          <Text style={styles.addValueText}>{value}</Text>
        </View>
      ) : (
        <Pressable onPress={onAdd} style={styles.addButton}>
          <Text style={styles.addButtonText}>Ajouter</Text>
        </Pressable>
      )}
    </View>
  );
}

export default function EventFormScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [eventType, setEventType] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [mood, setMood] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const canSave = name.trim().length > 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.title}>Planifier un événement</Text>
        <Pressable accessibilityLabel="Fermer" style={styles.headerSpacer} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nom de l’événement*"
          placeholderTextColor={colors.textSecondary}
          style={styles.nameField}
        />

        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Toute la journée</Text>
            <Toggle value={allDay} onChange={setAllDay} />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.dateRowLabel}>Commence</Text>
            <View style={styles.chipFieldWide}>
              <Text style={styles.chipFieldText}>10 déc. 2026</Text>
            </View>
            <View style={styles.chipFieldNarrow}>
              <Text style={styles.chipFieldText}>11:28</Text>
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.dateRowLabel}>Fins</Text>
            <View style={styles.chipFieldWide}>
              <Text style={styles.chipFieldText}>10 déc. 2026</Text>
            </View>
            <View style={styles.chipFieldNarrow}>
              <Text style={styles.chipFieldText}>12:28</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <AddRow label="Évènement" value={eventType} onAdd={() => setEventType('Soirée')} />
          <View style={styles.divider} />
          <AddRow label="Emplacement" value={location} onAdd={() => setLocation('Paris')} />
          <View style={styles.divider} />
          <AddRow label="Humeur" value={mood} onAdd={() => setMood('Heureux')} />
        </View>

        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Notes"
          placeholderTextColor={colors.textSecondary}
          multiline
          style={styles.notesField}
        />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Pressable
          accessibilityState={{ disabled: !canSave }}
          style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
          onPress={
            canSave
              ? () => {
                  addCalendarEvent({
                    date: '2026-12-10',
                    title: name,
                    time: allDay ? undefined : '11:28',
                    note: notes.trim() || undefined,
                  });
                  onClose();
                }
              : undefined
          }
        >
          <Text style={[styles.saveLabel, !canSave && styles.saveLabelDisabled]}>Sauvegarder</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.bg,
    zIndex: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  headerSpacer: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
  },
  body: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: 140,
    gap: spacing.md,
  },
  nameField: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    minHeight: 88,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  rowLabel: {
    flex: 1,
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  dateRowLabel: {
    width: 88,
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.lg,
  },
  toggleTrack: {
    width: 56,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D9D9D9',
    padding: 3,
    justifyContent: 'center',
  },
  toggleTrackOn: {
    backgroundColor: colors.primary,
  },
  toggleKnob: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surface,
    shadowColor: colors.ink,
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  toggleKnobOn: {
    alignSelf: 'flex-end',
  },
  chipFieldWide: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    paddingHorizontal: spacing.sm,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipFieldNarrow: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    paddingHorizontal: spacing.sm,
    height: 42,
    minWidth: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipFieldText: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
  },
  addRowLabel: {
    flex: 1,
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  addButton: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.accentPink,
  },
  addValueChip: {
    backgroundColor: colors.lavenderLight,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addValueText: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  notesField: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    minHeight: 100,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.sm,
    backgroundColor: colors.bg,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: colors.disabledBg,
  },
  saveLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  saveLabelDisabled: {
    color: colors.textDisabled,
  },
});
