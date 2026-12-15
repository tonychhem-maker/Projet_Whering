import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from './PhotoVisual';
import {
  logItemWear,
  updateWardrobeItem,
  type WardrobeItem,
} from '../store/appStore';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

const CATEGORY_OPTIONS = ['Tops', 'Bottoms', 'Dresses', 'Shoes', 'Bags', 'Accessories'];
const SEASON_OPTIONS = ['All seasons', 'Spring/Summer', 'Autumn/Winter', 'Summer', 'Winter'];

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        keyboardType={keyboardType}
        style={styles.input}
      />
    </View>
  );
}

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

export default function WardrobeItemSheet({
  item,
  onClose,
}: {
  item: WardrobeItem;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(item.name);
  const [category, setCategory] = useState(item.category);
  const [color, setColor] = useState(item.color ?? '');
  const [season, setSeason] = useState(item.season ?? '');
  const [pattern, setPattern] = useState(item.pattern ?? '');
  const [material, setMaterial] = useState(item.material ?? '');
  const [brand, setBrand] = useState(item.brand ?? '');
  const [price, setPrice] = useState(item.price !== undefined ? String(item.price) : '');
  const [purchaseDate, setPurchaseDate] = useState(item.purchaseDate ?? '');
  const [favorite, setFavorite] = useState(Boolean(item.favorite));
  const [hidden, setHidden] = useState(Boolean(item.hidden));
  const [woreMessage, setWoreMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(item.name);
    setCategory(item.category);
    setColor(item.color ?? '');
    setSeason(item.season ?? '');
    setPattern(item.pattern ?? '');
    setMaterial(item.material ?? '');
    setBrand(item.brand ?? '');
    setPrice(item.price !== undefined ? String(item.price) : '');
    setPurchaseDate(item.purchaseDate ?? '');
    setFavorite(Boolean(item.favorite));
    setHidden(Boolean(item.hidden));
    setWoreMessage('');
    setError('');
  }, [item.id]);

  const handleLogWear = () => {
    try {
      logItemWear(item.id);
      setWoreMessage('Wear logged for today ✓');
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not log this wear.');
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    const parsedPrice = price.trim() ? Number(price.replace(',', '.')) : undefined;
    if (parsedPrice !== undefined && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
      setError('Price must be a positive number.');
      return;
    }
    updateWardrobeItem(item.id, {
      name: name.trim(),
      category,
      color: color.trim() || undefined,
      season: season.trim() || undefined,
      pattern: pattern.trim() || undefined,
      material: material.trim() || undefined,
      brand: brand.trim() || undefined,
      price: parsedPrice,
      purchaseDate: purchaseDate.trim() || undefined,
      favorite,
      hidden,
    });
    onClose();
  };

  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.grabber} />
        <View style={styles.header}>
          <Text style={styles.title}>Item details</Text>
          <Pressable accessibilityLabel="Close item details" style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.photoWrap}>
            <PhotoVisual
              image={item.image}
              uri={item.customImageUri}
              width={132}
              height={132}
              fit="contain"
              style={{ borderRadius: radius.card }}
            />
            <View style={styles.photoInfo}>
              <Text style={styles.photoName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.photoMeta}>
                Worn {item.wearCount ?? 0} {(item.wearCount ?? 0) === 1 ? 'time' : 'times'}{item.lastWorn ? ` · last worn ${item.lastWorn}` : ''}
              </Text>
              <Pressable accessibilityLabel="I wore it today" style={styles.wearButton} onPress={handleLogWear}>
                <Ionicons name="checkmark-circle-outline" size={17} color={colors.ink} />
                <Text style={styles.wearButtonLabel}>I wore it today</Text>
              </Pressable>
              {woreMessage ? <Text style={styles.woreMessage}>{woreMessage}</Text> : null}
            </View>
          </View>

          <Field label="Name" value={name} onChangeText={setName} placeholder="Item name" />

          <Text style={styles.fieldLabel}>Category</Text>
          <View style={styles.chips}>
            {CATEGORY_OPTIONS.map((option) => (
              <Chip key={option} label={option} active={category === option} onPress={() => setCategory(option)} />
            ))}
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label="Color" value={color} onChangeText={setColor} placeholder="e.g. Beige" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Pattern" value={pattern} onChangeText={setPattern} placeholder="e.g. Solid" />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Season</Text>
          <View style={styles.chips}>
            {SEASON_OPTIONS.map((option) => (
              <Chip key={option} label={option} active={season === option} onPress={() => setSeason(option)} />
            ))}
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label="Material" value={material} onChangeText={setMaterial} placeholder="e.g. Cotton" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Brand" value={brand} onChangeText={setBrand} placeholder="e.g. Zara" />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label="Price (€)" value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="0" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Purchase date" value={purchaseDate} onChangeText={setPurchaseDate} placeholder="YYYY-MM-DD" />
            </View>
          </View>

          <View style={styles.row}>
            <Pressable
              accessibilityLabel="Toggle favorite"
              style={[styles.toggleButton, favorite && styles.toggleButtonActive]}
              onPress={() => setFavorite((v) => !v)}
            >
              <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={18} color={favorite ? colors.surface : colors.ink} />
              <Text style={[styles.toggleLabel, favorite && styles.toggleLabelActive]}>Favorite</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Toggle hidden"
              style={[styles.toggleButton, hidden && styles.toggleButtonActive]}
              onPress={() => setHidden((v) => !v)}
            >
              <Ionicons name={hidden ? 'eye-off' : 'eye-off-outline'} size={18} color={hidden ? colors.surface : colors.ink} />
              <Text style={[styles.toggleLabel, hidden && styles.toggleLabelActive]}>Hidden</Text>
            </Pressable>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable accessibilityLabel="Save item details" style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveLabel}>Save</Text>
          </Pressable>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    zIndex: 40,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    maxHeight: '90%',
    ...shadows.sheet,
  },
  grabber: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  title: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.sheetTitle,
    color: colors.ink,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: 130,
    gap: spacing.sm,
  },
  photoWrap: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
  },
  photoInfo: {
    flex: 1,
    gap: 4,
  },
  photoName: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 16,
    color: colors.ink,
  },
  photoMeta: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
  },
  wearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    height: 34,
    marginTop: 4,
  },
  wearButtonLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 13,
    color: colors.ink,
  },
  woreMessage: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 12,
    color: colors.ink,
  },
  field: {
    gap: 4,
  },
  fieldLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 10,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.field,
    paddingHorizontal: spacing.sm,
    height: 42,
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    color: colors.ink,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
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
    marginTop: spacing.xs,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  toggleButtonActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  toggleLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 14,
    color: colors.ink,
  },
  toggleLabelActive: {
    color: colors.surface,
  },
  errorText: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 13,
    color: '#B42318',
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  saveLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
});
