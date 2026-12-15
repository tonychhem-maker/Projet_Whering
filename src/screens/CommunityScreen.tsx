import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AvatarBadge from '../components/AvatarBadge';
import FakeVisual from '../components/FakeVisual';
import { THOUGHTS } from '../data/fakeData';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

type Props = {
  onOpenStats: () => void;
  onGoAgenda: () => void;
  onGoWardrobe: () => void;
  onOpenCreateMenu: () => void;
};

const ACTIONS = [
  { key: 'download', label: 'Télécharger', icon: 'wardrobe-outline' as const, fg: '#01A8D8', bg: '#E3F7FF' },
  { key: 'create', label: 'Créer', icon: 'tshirt-crew' as const, fg: '#8B5CF6', bg: '#F1EBFF' },
  { key: 'plan', label: 'Planifier', icon: 'calendar-outline' as const, fg: '#7CB518', bg: '#F2FBD8' },
  { key: 'review', label: 'Réviser', icon: 'chart-bar' as const, fg: '#F97316', bg: '#FFF1E5' },
  { key: 'read', label: 'Lire', icon: 'note-text-outline' as const, fg: colors.ink, bg: colors.surfaceAlt },
];

const FILTERS = ['For You', 'Outfit Selfies', 'Style Submissions: All', 'Outfits', 'Moodboard Images', 'Items: All'];

const PROMO_TILES = [
  { bg: colors.primary, icon: 'shoe-sneaker' as const, rotate: '-12deg', fg: colors.ink },
  { bg: '#C4B5FD', icon: 'tshirt-crew' as const, rotate: '8deg', fg: colors.ink },
  { bg: colors.surface, icon: 'sunglasses' as const, rotate: '-6deg', fg: colors.ink },
  { bg: '#01C3FF', icon: 'bag-personal' as const, rotate: '14deg', fg: colors.surface },
  { bg: '#FF7415', icon: 'heart' as const, rotate: '-14deg', fg: colors.ink },
  { bg: '#F5C6E8', icon: 'watch' as const, rotate: '10deg', fg: colors.ink },
];

export default function CommunityScreen({ onOpenStats, onGoAgenda, onGoWardrobe, onOpenCreateMenu }: Props) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState('For You');
  const [following, setFollowing] = useState(false);
  const [liked, setLiked] = useState(false);

  const handleAction = (key: string) => {
    if (key === 'create') onOpenCreateMenu();
    else if (key === 'plan') onGoAgenda();
    else if (key === 'download') onGoWardrobe();
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <AvatarBadge size={52} />
        <Text style={styles.greeting} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>Hé Tartar!</Text>
        <MaterialCommunityIcons name="fire" size={26} color={colors.ink} />
        <Ionicons name="notifications-outline" size={26} color={colors.ink} />
        <Ionicons name="search-outline" size={27} color={colors.ink} />
      </View>

      {/* 5 actions */}
      <View style={styles.actionsRow}>
        {ACTIONS.map((action) => (
          <Pressable key={action.key} style={styles.actionButton} onPress={() => handleAction(action.key)}>
            <View style={[styles.actionCircle, { backgroundColor: action.bg }]}>
              {action.key === 'plan' ? (
                <Ionicons name="calendar-outline" size={23} color={action.fg} />
              ) : (
                <MaterialCommunityIcons name={action.icon} size={23} color={action.fg} />
              )}
            </View>
            <Text style={styles.actionLabel} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>{action.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {FILTERS.map((item) => {
          const isActive = item === filter;
          return (
            <Pressable
              key={item}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => setFilter(item)}
            >
              <Text style={[styles.filterLabel, isActive && styles.filterLabelActive]}>{item}</Text>
              {item.endsWith('All') ? (
                <Ionicons name="chevron-down" size={15} color={isActive ? colors.surface : colors.ink} />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Unpacked promo */}
      <View style={styles.promo}>
        <View style={styles.promoTiles}>
          {PROMO_TILES.map((tile, index) => (
            <View
              key={index}
              style={[
                styles.promoTile,
                { backgroundColor: tile.bg, transform: [{ rotate: tile.rotate }] },
              ]}
            >
              <MaterialCommunityIcons name={tile.icon} size={24} color={tile.fg} />
            </View>
          ))}
        </View>
        <Text style={styles.promoTitle}>Ta Garde-Robe, Déballée</Text>
        <Text style={styles.promoSub}>Ta réflexion de garde-robe est ici.</Text>
        <Pressable style={styles.promoButton} onPress={onOpenStats}>
          <Text style={styles.promoButtonLabel}>Déballons</Text>
        </Pressable>
      </View>

      {/* Thoughts */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Thoughts</Text>
        <Text style={styles.seeAll}>Voir tout</Text>
        <MaterialCommunityIcons name="arrow-right-circle-outline" size={24} color={colors.ink} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thoughtsRow}>
        {THOUGHTS.map((thought) => (
          <View key={thought.id} style={styles.thoughtCard}>
            <View style={[styles.thoughtPhoto, { backgroundColor: thought.bg }]}>
              <MaterialCommunityIcons name="account-outline" size={84} color="rgba(255,255,255,0.75)" />
              <Text style={styles.thoughtHeadline}>{thought.headline}</Text>
            </View>
            <View style={styles.thoughtMeta}>
              <Text style={styles.thoughtDate}>{thought.date}</Text>
              <MaterialCommunityIcons name="book-open-outline" size={15} color={colors.textSecondary} />
              <Text style={styles.thoughtRead}>{thought.readTime}</Text>
            </View>
            <Text style={styles.thoughtExcerpt} numberOfLines={2}>{thought.excerpt}</Text>
            <Text style={styles.thoughtAuthor}>{thought.author}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Suggested outfit card */}
      <View style={styles.feedCard}>
        <View style={styles.feedHeader}>
          <View style={styles.feedAvatar}>
            <Text style={styles.feedAvatarText}>L</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.feedUser}>liamdude619</Text>
            <Text style={styles.feedSub}>suggéré pour vous</Text>
          </View>
          <Pressable
            style={[styles.followButton, following && styles.followButtonDone]}
            onPress={() => setFollowing((v) => !v)}
          >
            <Text style={styles.followLabel}>{following ? 'Suivi' : 'Suivre'}</Text>
          </Pressable>
        </View>

        <View style={styles.outfitVisual}>
          <View style={styles.outfitTopRow}>
            <FakeVisual bg="#ECECEC" icon="tshirt-crew" size={86} style={{ transform: [{ rotate: '-4deg' }] }} />
            <FakeVisual bg="#F2F0EB" icon="tshirt-v" size={96} style={{ marginLeft: -18, transform: [{ rotate: '3deg' }] }} />
          </View>
          <FakeVisual bg="#E9E8DF" icon="hanger" size={92} iconSize={46} />
          <FakeVisual bg="#EEF0EA" icon="shoe-sneaker" size={84} iconSize={44} />
        </View>

        <View style={styles.feedActions}>
          <MaterialCommunityIcons name="bag-personal-plus-outline" size={24} color={colors.ink} />
          <Text style={styles.feedCount}>2</Text>
          <Pressable style={styles.feedAction} onPress={() => setLiked((v) => !v)}>
            <Ionicons name="heart" size={24} color={liked ? colors.ink : colors.textSecondary} />
            <Text style={styles.feedCount}>{liked ? 13 : 12}</Text>
          </Pressable>
          <View style={{ flex: 1 }} />
          <Ionicons name="flag-outline" size={22} color={colors.ink} />
          <Ionicons name="paper-plane-outline" size={23} color={colors.ink} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.screenPadding,
  },
  greeting: {
    flex: 1,
    fontFamily: fontFamily.displayRegular,
    fontSize: 28,
    color: colors.ink,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.screenPadding,
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
  },
  actionCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.micro,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.xs,
    height: 28,
  },
  filters: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 42,
  },
  filterChipActive: {
    backgroundColor: colors.ink,
  },
  filterLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
  },
  filterLabelActive: {
    color: colors.surface,
  },
  promo: {
    marginHorizontal: spacing.screenPadding,
    marginTop: spacing.lg,
    backgroundColor: colors.ink,
    borderRadius: radius.card,
    padding: spacing.xl,
    alignItems: 'center',
  },
  promoTiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    maxWidth: 240,
  },
  promoTile: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.primary,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  promoSub: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.surface,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  promoButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: 28,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  promoButtonLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
    marginTop: spacing.xl,
  },
  sectionTitle: {
    flex: 1,
    fontFamily: fontFamily.uiBold,
    fontSize: 19,
    color: colors.ink,
  },
  seeAll: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 14,
    color: colors.ink,
  },
  thoughtsRow: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.md,
    marginTop: spacing.md,
  },
  thoughtCard: {
    width: 280,
  },
  thoughtPhoto: {
    height: 170,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thoughtHeadline: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    fontFamily: fontFamily.uiBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.surface,
  },
  thoughtMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  thoughtDate: {
    flex: 1,
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.micro,
    letterSpacing: 1,
    color: colors.ink,
  },
  thoughtRead: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.micro,
    color: colors.ink,
  },
  thoughtExcerpt: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  thoughtAuthor: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  feedCard: {
    marginHorizontal: spacing.screenPadding,
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    ...shadows.card,
  },
  feedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  feedAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lavenderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedAvatarText: {
    fontFamily: fontFamily.displaySemiBold,
    fontSize: 17,
    color: colors.surface,
  },
  feedUser: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  feedSub: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
  },
  followButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followButtonDone: {
    backgroundColor: colors.surfaceAlt,
  },
  followLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 14,
    color: colors.ink,
  },
  outfitVisual: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  outfitTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feedActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  feedAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: spacing.md,
  },
  feedCount: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    color: colors.ink,
  },
});
