import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AvatarBadge from '../components/AvatarBadge';
import PhotoVisual from '../components/PhotoVisual';
import WardrobeItemSheet from '../components/WardrobeItemSheet';
import { CATEGORIES, CATEGORY_ICONS } from '../data/fakeData';
import { toggleWardrobeFavorite, useAppState, type WardrobeItem } from '../store/appStore';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

type Props = {
  onOpenWishlist: () => void;
  onOpenStats: () => void;
};

function ItemCard({
  item,
  isFavorite,
  highlighted = false,
  onToggleFavorite,
  onOpen,
}: {
  item: WardrobeItem;
  isFavorite: boolean;
  highlighted?: boolean;
  onToggleFavorite: () => void;
  onOpen: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    scaleAnim.setValue(0.55);
    const spring = Animated.spring(scaleAnim, {
      toValue: 1,
      damping: 11,
      stiffness: 280,
      useNativeDriver: Platform.OS !== 'web',
    });
    spring.start();
    return () => spring.stop();
  }, [isFavorite, scaleAnim]);

  return (
    <View style={[styles.itemCard, highlighted && styles.itemCardHighlighted]}>
      <Pressable
        accessibilityLabel={`Voir la fiche ${item.name}`}
        style={StyleSheet.absoluteFill}
        onPress={onOpen}
      >
        <PhotoVisual image={item.image} uri={item.customImageUri} width="100%" height="100%" fit="contain" style={styles.itemVisual} />
      </Pressable>
      {item.hidden ? (
        <View style={styles.hiddenBadge}>
          <Ionicons name="eye-off-outline" size={18} color={colors.ink} />
        </View>
      ) : null}
      <Pressable
        accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        style={styles.heartButton}
        onPress={onToggleFavorite}
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Ionicons
            name="heart"
            size={22}
            color={isFavorite ? colors.ink : colors.heartInactive}
          />
        </Animated.View>
      </Pressable>
    </View>
  );
}

export default function WardrobeScreen({ onOpenWishlist, onOpenStats }: Props) {
  const insets = useSafeAreaInsets();
  const { items, outfits, selfies, navigation } = useAppState();
  const [category, setCategory] = useState<string>('Tout');
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const [filtersOn, setFiltersOn] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const selectedItem = selectedItemId ? items.find((item) => item.id === selectedItemId) ?? null : null;

  useEffect(() => {
    const focus = navigation.wardrobeFocus;
    if (!focus) return undefined;
    setCategory('Tout');
    setFavoritesOnly(false);
    setHiddenOnly(false);
    if (focus.query) {
      setSearch(focus.query);
    } else if (focus.itemId) {
      const item = items.find((entry) => entry.id === focus.itemId);
      setSearch(item?.name ?? '');
    }
    setHighlightId(focus.itemId ?? null);
    const timer = setTimeout(() => setHighlightId(null), 2800);
    return () => clearTimeout(timer);
    // Only react when the focus request changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation.wardrobeFocus?.nonce]);

  const stats = [
    { value: String(items.length), label: 'Articles' },
    { value: String(outfits.length), label: 'Looks' },
    { value: String(selfies.length), label: 'Selfies' },
    { value: '1', label: 'Lookbook' },
  ];

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'Tout' && item.category !== category) return false;
      if (favoritesOnly && !item.favorite) return false;
      if (hiddenOnly && !item.hidden) return false;
      if (q && !`${item.name} ${item.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, category, search, favoritesOnly, hiddenOnly]);

  return (
    <View style={styles.root}>
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
      {/* Lavender header + profile card */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.headerIcons}>
          <Pressable
            accessibilityLabel="Ma liste d'envies"
            style={styles.roundButton}
            onPress={onOpenWishlist}
          >
            <Ionicons name="bookmark-outline" size={22} color={colors.ink} />
          </Pressable>
          <View style={styles.roundButton}>
            <Ionicons name="grid-outline" size={22} color={colors.ink} />
          </View>
          <Pressable accessibilityLabel="Mes statistiques" style={styles.roundButton} onPress={onOpenStats}>
            <MaterialCommunityIcons name="chart-bar" size={22} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarOverlap}>
            <AvatarBadge size={76} />
          </View>
          <Text style={styles.name}>Tartar</Text>
          <Text style={styles.handle}>@zaiiira78</Text>
          <View style={styles.statsRow}>
            {stats.map((stat, index) => (
              <View key={stat.label} style={[styles.statCol, index === 0 && styles.statColActive]}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={[styles.statLabel, index === 0 && styles.statLabelActive]}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      >
        {CATEGORIES.map((cat) => {
          const isActive = cat === category;
          return (
            <Pressable key={cat} style={styles.categoryButton} onPress={() => setCategory(cat)}>
              <View style={[styles.categoryCircle, isActive && styles.categoryCircleActive]}>
                <MaterialCommunityIcons name={CATEGORY_ICONS[cat]} size={28} color={colors.ink} />
              </View>
              <Text style={[styles.categoryLabel, isActive && styles.categoryLabelActive]}>{cat}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Search + filters */}
      <View style={styles.toolbar}>
        <View style={styles.searchField}>
          <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher"
            placeholderTextColor={colors.textSecondary}
            style={styles.searchInput}
          />
        </View>
        <Pressable
          accessibilityLabel="Favoris uniquement"
          style={[styles.squareButton, favoritesOnly && styles.squareButtonActive]}
          onPress={() => setFavoritesOnly((v) => !v)}
        >
          <Ionicons name={favoritesOnly ? 'heart' : 'heart-outline'} size={22} color={favoritesOnly ? colors.surface : colors.ink} />
        </Pressable>
        <Pressable
          accessibilityLabel="Masqués uniquement"
          style={[styles.squareButton, hiddenOnly && styles.squareButtonActive]}
          onPress={() => setHiddenOnly((v) => !v)}
        >
          <Ionicons name="eye-off-outline" size={22} color={hiddenOnly ? colors.surface : colors.ink} />
        </Pressable>
        <Pressable
          accessibilityLabel="Filtres"
          style={[styles.squareButton, filtersOn && styles.squareButtonActive]}
          onPress={() => setFiltersOn((v) => !v)}
        >
          <MaterialCommunityIcons name="tune-variant" size={22} color={filtersOn ? colors.surface : colors.ink} />
        </Pressable>
      </View>

      {/* Items grid */}
      {visibleItems.length > 0 ? (
        <View style={styles.grid}>
          {visibleItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              isFavorite={Boolean(item.favorite)}
              highlighted={highlightId === item.id}
              onToggleFavorite={() => toggleWardrobeFavorite(item.id)}
              onOpen={() => setSelectedItemId(item.id)}
            />
          ))}
        </View>
      ) : (
        <Text style={styles.emptyText}>Aucun article.</Text>
      )}
    </ScrollView>
      {selectedItem ? (
        <WardrobeItemSheet item={selectedItem} onClose={() => setSelectedItemId(null)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    backgroundColor: colors.lavenderStrong,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xl,
  },
  headerIcons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingTop: 44,
    paddingBottom: spacing.md,
    ...shadows.card,
  },
  avatarOverlap: {
    position: 'absolute',
    top: -34,
    alignSelf: 'center',
  },
  name: {
    fontFamily: fontFamily.displayRegular,
    fontSize: 28,
    color: colors.ink,
    textAlign: 'center',
  },
  handle: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.xs,
    marginBottom: -1,
  },
  statColActive: {
    borderBottomWidth: 2.5,
    borderBottomColor: colors.ink,
  },
  statValue: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 16,
    color: colors.ink,
  },
  statLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.ink,
    marginTop: 2,
  },
  statLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
  },
  categories: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  categoryButton: {
    alignItems: 'center',
    width: 76,
  },
  categoryCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryCircleActive: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  categoryLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.ink,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  categoryLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
  },
  toolbar: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
    marginTop: spacing.md,
  },
  searchField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.field,
    paddingHorizontal: spacing.md,
    height: 52,
    ...shadows.card,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  squareButton: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  squareButtonActive: {
    backgroundColor: colors.ink,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    marginTop: spacing.md,
  },
  itemCard: {
    width: '48%',
    height: 190,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 10,
    ...shadows.card,
  },
  itemCardHighlighted: {
    borderWidth: 2,
    borderColor: colors.primary,
    padding: 8,
  },
  itemVisual: {
    width: '100%',
    height: '100%',
    borderRadius: radius.field,
  },
  hiddenBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
  },
  heartButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    padding: 2,
  },
  emptyText: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.mono,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
});
