import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FakeVisual from '../components/FakeVisual';
import { colors, fontFamily, fontSize, radius, spacing } from '../theme/tokens';

type Props = {
  onClose: () => void;
};

const COVERS = [
  { icon: 'tshirt-crew' as const, bg: '#F2F0EB', atlasAsset: 'wardrobe-beige-tank' as const },
  { icon: 'hanger' as const, bg: '#F6E8EE', atlasAsset: 'wardrobe-black-velvet-dress' as const },
  { icon: 'shoe-sneaker' as const, bg: '#EEF0EA', atlasAsset: 'wardrobe-hiking-boots' as const },
];

/** Minimal invented creation form (no capture of Lookbook creation in the app). */
export default function LookbookCreateScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [cover, setCover] = useState(0);
  const canSave = name.trim().length > 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Fermer" style={styles.headerButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.title}>Créer un lookbook</Text>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.body}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nom du lookbook*"
          placeholderTextColor={colors.textSecondary}
          style={styles.nameField}
        />
        <Text style={styles.sectionLabel}>Photo de couverture</Text>
        <View style={styles.coversRow}>
          {COVERS.map((item, index) => (
            <Pressable
              key={index}
              style={[styles.coverButton, index === cover && styles.coverButtonSelected]}
              onPress={() => setCover(index)}
            >
              <FakeVisual bg={item.bg} icon={item.icon} atlasAsset={item.atlasAsset} size={88} iconSize={46} />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Pressable
          accessibilityState={{ disabled: !canSave }}
          style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
          onPress={canSave ? onClose : undefined}
        >
          <Text style={[styles.saveLabel, !canSave && styles.saveLabelDisabled]}>Créer</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  headerButton: {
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
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  nameField: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    minHeight: 72,
    paddingHorizontal: spacing.lg,
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  sectionLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  coversRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  coverButton: {
    borderRadius: radius.field,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
  },
  coverButtonSelected: {
    borderColor: colors.primary,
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
