import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { updateStylistProfile, useAppState, type StylistProfile } from '../store/appStore';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

const MORPHOLOGY_OPTIONS = ['Hourglass', 'Pear', 'Apple', 'Rectangle', 'Inverted triangle'];
const COLORIMETRY_OPTIONS = ['Warm Spring', 'Light Summer', 'Soft Autumn', 'Deep Winter', 'Neutral'];
const STYLE_OPTIONS = ['Casual', 'Chic', 'Streetwear', 'Minimal', 'Boho', 'Sporty', 'Tailored', 'Vintage'];

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{label}</Text>
    </Pressable>
  );
}

function LabeledInput({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        style={[styles.input, multiline && styles.inputMultiline]}
      />
    </View>
  );
}

export default function StylistProfileScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const profile = useAppState().profile;
  const [city, setCity] = useState(profile.city);
  const [morphology, setMorphology] = useState(profile.morphology);
  const [colorimetry, setColorimetry] = useState(profile.colorimetry);
  const [height, setHeight] = useState(profile.height);
  const [sizeTop, setSizeTop] = useState(profile.sizes.top);
  const [sizeBottom, setSizeBottom] = useState(profile.sizes.bottom);
  const [sizeShoes, setSizeShoes] = useState(profile.sizes.shoes);
  const [stylePreferences, setStylePreferences] = useState<string[]>(profile.stylePreferences);
  const [favoriteColors, setFavoriteColors] = useState(profile.favoriteColors.join(', '));
  const [avoidColors, setAvoidColors] = useState(profile.avoidColors.join(', '));
  const [budget, setBudget] = useState(profile.budget);
  const [habits, setHabits] = useState(profile.habits);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const toggleStyle = (style: string) => {
    setStylePreferences((prev) =>
      prev.includes(style) ? prev.filter((entry) => entry !== style) : [...prev, style],
    );
    setSaved(false);
  };

  const handleSave = () => {
    setError('');
    try {
      const patch: Partial<StylistProfile> = {
        city: city.trim(),
        morphology,
        colorimetry,
        height: height.trim(),
        sizes: {
          top: sizeTop.trim(),
          bottom: sizeBottom.trim(),
          shoes: sizeShoes.trim(),
        },
        stylePreferences,
        favoriteColors: favoriteColors
          .split(',')
          .map((entry) => entry.trim())
          .filter(Boolean),
        avoidColors: avoidColors
          .split(',')
          .map((entry) => entry.trim())
          .filter(Boolean),
        budget: budget.trim(),
        habits: habits.trim(),
      };
      updateStylistProfile(patch);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the profile.');
    }
  };

  const selectSingle = (
    value: string,
    setter: (value: string) => void,
  ) => {
    setter(value);
    setSaved(false);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Back" style={styles.backButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.title}>Style profile</Text>
        <View style={styles.backButton} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.intro}>
          Your AI stylist uses these details to personalize advice, outfits and packing lists.
          All fields are optional.
        </Text>

        <LabeledInput label="City" value={city} onChangeText={(v) => { setCity(v); setSaved(false); }} placeholder="ex. Paris" />

        <Text style={styles.fieldLabel}>Morphology</Text>
        <View style={styles.chips}>
          {MORPHOLOGY_OPTIONS.map((option) => (
            <Chip
              key={option}
              label={option}
              active={morphology === option}
              onPress={() => selectSingle(morphology === option ? '' : option, setMorphology)}
            />
          ))}
        </View>

        <Text style={styles.fieldLabel}>Colorimetry</Text>
        <View style={styles.chips}>
          {COLORIMETRY_OPTIONS.map((option) => (
            <Chip
              key={option}
              label={option}
              active={colorimetry === option}
              onPress={() => selectSingle(colorimetry === option ? '' : option, setColorimetry)}
            />
          ))}
        </View>

        <LabeledInput label="Height" value={height} onChangeText={(v) => { setHeight(v); setSaved(false); }} placeholder="ex. 168 cm" />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <LabeledInput label="Top size" value={sizeTop} onChangeText={(v) => { setSizeTop(v); setSaved(false); }} placeholder="ex. S" />
          </View>
          <View style={{ flex: 1 }}>
            <LabeledInput label="Bottom size" value={sizeBottom} onChangeText={(v) => { setSizeBottom(v); setSaved(false); }} placeholder="ex. 38" />
          </View>
          <View style={{ flex: 1 }}>
            <LabeledInput label="Shoes" value={sizeShoes} onChangeText={(v) => { setSizeShoes(v); setSaved(false); }} placeholder="ex. 39" />
          </View>
        </View>

        <Text style={styles.fieldLabel}>Style preferences</Text>
        <View style={styles.chips}>
          {STYLE_OPTIONS.map((option) => (
            <Chip key={option} label={option} active={stylePreferences.includes(option)} onPress={() => toggleStyle(option)} />
          ))}
        </View>

        <LabeledInput
          label="Favorite colors"
          value={favoriteColors}
          onChangeText={(v) => { setFavoriteColors(v); setSaved(false); }}
          placeholder="ex. Black, Beige, Burgundy"
        />
        <LabeledInput
          label="Colors to avoid"
          value={avoidColors}
          onChangeText={(v) => { setAvoidColors(v); setSaved(false); }}
          placeholder="ex. Neon green"
        />
        <LabeledInput
          label="Clothing budget"
          value={budget}
          onChangeText={(v) => { setBudget(v); setSaved(false); }}
          placeholder="ex. €150 per month"
        />
        <LabeledInput
          label="Wearing habits"
          value={habits}
          onChangeText={(v) => { setHabits(v); setSaved(false); }}
          placeholder="ex. Smart casual office 4 days a week, prefers comfortable shoes, dresses up on weekends."
          multiline
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {saved ? <Text style={styles.savedText}>Profile saved ✓</Text> : null}

        <Pressable accessibilityLabel="Save style profile" style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveLabel}>Save profile</Text>
        </Pressable>
      </ScrollView>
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
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
  },
  scroll: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: 60,
    gap: spacing.xs,
  },
  intro: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  field: {
    gap: 4,
    marginTop: spacing.xs,
  },
  fieldLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 10,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.field,
    paddingHorizontal: spacing.sm,
    height: 44,
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  inputMultiline: {
    height: 96,
    paddingTop: spacing.sm,
    textAlignVertical: 'top',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  chipLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 13,
    color: colors.ink,
  },
  chipLabelActive: {
    color: colors.surface,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  errorText: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 13,
    color: '#B42318',
    marginTop: spacing.sm,
  },
  savedText: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 14,
    color: colors.ink,
    marginTop: spacing.sm,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    ...shadows.card,
  },
  saveLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
});
