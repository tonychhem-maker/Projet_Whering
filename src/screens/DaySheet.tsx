import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import PhotoVisual from '../components/PhotoVisual';
import { useSheetAnimation } from '../components/ScreenTransition';
import { FAKE_ITEMS } from '../data/fakeData';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

const WEEKDAYS_FR = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const MONTHS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

export function formatDayFr(day: number, month = 11, year = 2026): string {
  const date = new Date(year, month, day);
  return `${WEEKDAYS_FR[date.getDay()]} ${day} ${MONTHS_FR[month]} ${year}`;
}

type Props = {
  day: number;
  hasOutfit: boolean;
  onClose: () => void;
};

export default function DaySheet({ day, hasOutfit, onClose }: Props) {
  const { opacity, translateY, close } = useSheetAnimation();
  const [category, setCategory] = useState('Tout');
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const [addedSelfie, setAddedSelfie] = useState(false);
  const [createdOutfit, setCreatedOutfit] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    () => new Set(FAKE_ITEMS.filter((i) => i.favorite).map((i) => i.id)),
  );

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) =>
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const categories = ['Tout', 'Accessoires', 'Sacs', 'Bas', 'Chaussures', 'Hauts', 'Robes'];
  const q = search.trim().toLowerCase();
  const visibleItems = FAKE_ITEMS.filter((item) => {
    if (category !== 'Tout' && item.category !== category) return false;
    if (favoritesOnly && !favoriteIds.has(item.id)) return false;
    if (hiddenOnly && !item.hidden) return false;
    if (q && !item.name.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <Animated.View style={[styles.scrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[styles.sheet, { opacity, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <View style={styles.sheetHeader}>
          <Pressable accessibilityLabel="Fermer" style={styles.headerClose} onPress={() => close(onClose)}>
            <Ionicons name="close" size={24} color={colors.surface} />
          </Pressable>
          <Ionicons name="calendar-outline" size={20} color={colors.surface} />
          <Text style={styles.headerDate}>{formatDayFr(day)}</Text>
          <View style={styles.headerClose} />
        </View>

        <ScrollView style={styles.sheetBody} showsVerticalScrollIndicator={false}>
          {/* Selfie zone */}
          {addedSelfie ? (
            <PhotoVisual image="thoughts-london-fashion" width="100%" height={130} fit="cover" style={styles.selfieAdded} />
          ) : (
            <>
              <Pressable style={styles.addSelfieRow} onPress={() => setAddedSelfie(true)}>
                <View style={styles.addSelfieCircle}>
                  <Ionicons name="add" size={20} color={colors.surface} />
                </View>
                <Text style={styles.addSelfieLabel}>Ajoute un selfie</Text>
              </Pressable>
              <Text style={styles.emptyMono}>Pas encore de selfie.</Text>
            </>
          )}

          {/* Existing / created outfit */}
          {hasOutfit || createdOutfit ? (
            <View style={styles.outfitRow}>
              <PhotoVisual image="community-outfit-flatlay" width={64} height={64} fit="cover" style={{ borderRadius: radius.field }} />
              <Text style={styles.outfitLabel}>{createdOutfit && !hasOutfit ? 'Nouvelle tenue' : 'Tenue du jour'}</Text>
            </View>
          ) : null}

          <Pressable style={styles.createOutfitRow} onPress={() => setCreatedOutfit(true)}>
            <View style={styles.addSelfieCircle}>
              <Ionicons name="add" size={20} color={colors.surface} />
            </View>
            <Text style={styles.addSelfieLabel}>Créer une nouvelle tenue</Text>
          </Pressable>

          {/* Categories */}
          <View style={styles.chipsRow}>
            {categories.map((cat) => {
              const isActive = cat === category;
              return (
                <Pressable
                  key={cat}
                  style={[styles.chip, isActive && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>{cat}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Toolbar */}
          <View style={styles.toolbar}>
            <View style={styles.searchField}>
              <Ionicons name="search-outline" size={19} color={colors.textSecondary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Rechercher"
                placeholderTextColor={colors.textSecondary}
                style={styles.searchInput}
              />
            </View>
            <Pressable
              style={[styles.squareButton, favoritesOnly && styles.squareButtonActive]}
              onPress={() => setFavoritesOnly((v) => !v)}
            >
              <Ionicons name={favoritesOnly ? 'heart' : 'heart-outline'} size={20} color={favoritesOnly ? colors.surface : colors.ink} />
            </Pressable>
            <Pressable
              style={[styles.squareButton, hiddenOnly && styles.squareButtonActive]}
              onPress={() => setHiddenOnly((v) => !v)}
            >
              <Ionicons name="eye-off-outline" size={20} color={hiddenOnly ? colors.surface : colors.ink} />
            </Pressable>
            <View style={styles.squareButton}>
              <MaterialCommunityIcons name="tune-variant" size={20} color={colors.ink} />
            </View>
          </View>

          {/* Articles/outfits grid */}
          <View style={styles.grid}>
            {visibleItems.map((item) => {
              const isSelected = selectedIds.has(item.id);
              const isFavorite = favoriteIds.has(item.id);
              return (
                <Pressable
                  key={item.id}
                  style={[styles.gridCard, isSelected && styles.gridCardSelected]}
                  onPress={() => toggleIn(setSelectedIds, item.id)}
                >
                  <PhotoVisual image={item.image} width="100%" height="100%" fit="contain" style={styles.gridVisual} />
                  {item.hidden ? (
                    <View style={styles.hiddenBadge}>
                      <Ionicons name="eye-off-outline" size={16} color={colors.ink} />
                    </View>
                  ) : null}
                  <Pressable
                    accessibilityLabel="Favori"
                    style={styles.heartButton}
                    onPress={() => toggleIn(setFavoriteIds, item.id)}
                  >
                    <Ionicons name="heart" size={19} color={isFavorite ? colors.ink : colors.heartInactive} />
                  </Pressable>
                </Pressable>
              );
            })}
          </View>
          {visibleItems.length === 0 ? <Text style={styles.emptyMono}>Aucun article.</Text> : null}
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
    zIndex: 40,
  },
  sheet: {
    height: '88%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    overflow: 'hidden',
  },
  sheetHeader: {
    height: 62,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  headerClose: {
    position: 'absolute',
    left: spacing.md,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerDate: {
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.sheetTitle,
    color: colors.surface,
  },
  sheetBody: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  addSelfieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  addSelfieCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSelfieLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.sheetTitle,
    color: colors.ink,
  },
  emptyMono: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.body,
    color: colors.ink,
    textAlign: 'center',
    marginVertical: spacing.md,
  },
  selfieAdded: {
    marginBottom: spacing.md,
    borderRadius: radius.field,
  },
  outfitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgAlt,
    borderRadius: radius.card,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  outfitLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  createOutfitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  chipLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
  },
  chipLabelActive: {
    color: colors.surface,
  },
  toolbar: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  searchField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.field,
    paddingHorizontal: spacing.md,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  squareButton: {
    width: 48,
    height: 48,
    borderRadius: radius.field,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareButtonActive: {
    backgroundColor: colors.ink,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  gridCard: {
    width: '48%',
    height: 170,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 8,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadows.card,
  },
  gridCardSelected: {
    borderColor: colors.primary,
  },
  gridVisual: {
    width: '100%',
    height: '100%',
    borderRadius: radius.field,
  },
  hiddenBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
  },
  heartButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 2,
  },
});
