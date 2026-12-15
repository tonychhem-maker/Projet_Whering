import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AvatarBadge from '../components/AvatarBadge';
import PhotoVisual from '../components/PhotoVisual';
import { AnimatedMount } from '../components/ScreenTransition';
import { THOUGHTS, type Thought } from '../data/fakeData';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

export type ActionSheetVariant = 'download' | 'create' | 'plan' | 'review' | 'read';

type Props = {
  onOpenStats: () => void;
  onOpenActionSheet: (variant: ActionSheetVariant) => void;
};

const ACTIONS = [
  { key: 'download', label: 'Télécharger', icon: 'wardrobe-outline' as const, fg: '#01A8D8', bg: '#E3F7FF' },
  { key: 'create', label: 'Créer', icon: 'tshirt-crew' as const, fg: '#8B5CF6', bg: '#F1EBFF' },
  { key: 'plan', label: 'Planifier', icon: 'calendar-outline' as const, fg: '#7CB518', bg: '#F2FBD8' },
  { key: 'review', label: 'Réviser', icon: 'chart-bar' as const, fg: '#F97316', bg: '#FFF1E5' },
  { key: 'read', label: 'Lire', icon: 'note-text-outline' as const, fg: colors.ink, bg: colors.surfaceAlt },
];

const FILTERS = [
  'For You',
  'Outfit Selfies',
  'Style Submissions: All',
  'Outfits',
  'Moodboard Images',
  'Items: All',
];

const PROMO_TILES = [
  { bg: colors.primary, icon: 'shoe-sneaker' as const, rotate: '-12deg', fg: colors.ink },
  { bg: '#C4B5FD', icon: 'tshirt-crew' as const, rotate: '8deg', fg: colors.ink },
  { bg: colors.surface, icon: 'sunglasses' as const, rotate: '-6deg', fg: colors.ink },
  { bg: '#01C3FF', icon: 'bag-personal' as const, rotate: '14deg', fg: colors.surface },
  { bg: '#FF7415', icon: 'heart' as const, rotate: '-14deg', fg: colors.ink },
  { bg: '#F5C6E8', icon: 'watch' as const, rotate: '10deg', fg: colors.ink },
];

const ARTICLE_BODY = [
  'Entre les taxis noirs de Soho et les escaliers de Somerset House, la London Fashion Week a encore une fois transformé la rue en podium. Notre photographe Cameron Hendry a passé quatre jours à traquer les silhouettes qui ont vraiment fait tourner les têtes.',
  'Côté tendances, trois mouvements se détachent : les superpositions de matières (dentelle sur denim, maille sur cuir), les jupes courtes portées avec des chaussettes montantes imprimées, et un retour assumé des accessoires seventies — gros sacs structurés, lunettes fines, bijoux XXL.',
  'Ce qui frappe surtout, c’est la liberté : les looks les plus photographiés mélangent les époques sans complexe. Une robe à fleurs des années 90 avec des Dr. Martens, un tailleur oversize croisé avec des sneakers de running, des imprimés graphiques portés en total look.',
  'Notre sélection complète — des robes en dentelle aux assemblages les plus improbables — est à retrouver dans le lookbook de la saison. Et vous, vous portez quoi cette année ?',
];

function useToggleSet(initial: string[] = []) {
  const [ids, setIds] = useState<Set<string>>(() => new Set(initial));
  const toggle = (id: string) =>
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  return { ids, toggle, has: (id: string) => ids.has(id) };
}

function FollowButton({ followed, onPress }: { followed: boolean; onPress: () => void }) {
  return (
    <Pressable
      style={[styles.followButton, followed && styles.followButtonDone]}
      onPress={onPress}
    >
      <Text style={styles.followLabel}>{followed ? 'Suivi' : 'Suivre'}</Text>
    </Pressable>
  );
}

function CardActions({
  id,
  baseLikes,
  liked,
  onToggleLike,
  toolsCount,
}: {
  id: string;
  baseLikes: number;
  liked: boolean;
  onToggleLike: (id: string) => void;
  toolsCount?: number;
}) {
  return (
    <View style={styles.feedActions}>
      <MaterialCommunityIcons name="bag-personal-plus-outline" size={24} color={colors.ink} />
      {toolsCount !== undefined ? <Text style={styles.feedCount}>{toolsCount}</Text> : null}
      <Pressable style={styles.feedAction} onPress={() => onToggleLike(id)}>
        <Ionicons name="heart" size={24} color={liked ? colors.ink : colors.textSecondary} />
        <Text style={styles.feedCount}>{baseLikes + (liked ? 1 : 0)}</Text>
      </Pressable>
      <View style={{ flex: 1 }} />
      <Ionicons name="flag-outline" size={22} color={colors.ink} />
      <Ionicons name="paper-plane-outline" size={23} color={colors.ink} />
    </View>
  );
}

function OutfitStack() {
  return (
    <View style={styles.outfitVisual}>
      <PhotoVisual image="community-outfit-stack" width={220} height={320} fit="cover" style={styles.outfitPhoto} />
    </View>
  );
}

function SubmissionVisual({ variant }: { variant: 'shoes' | 'bag' }) {
  return (
    <View style={styles.submissionVisual}>
      {variant === 'shoes' ? (
        <>
          <PhotoVisual image="community-outfit-flatlay" width={220} height={220} fit="cover" style={{ borderRadius: radius.card }} />
          <PhotoVisual
            image="wishlist-leather-bag"
            width={104}
            height={104}
            fit="contain"
            style={[styles.submissionOverlap, styles.photoSticker, { transform: [{ rotate: '7deg' }] }]}
          />
          <PhotoVisual
            image="wardrobe-beige-sneakers"
            width={88}
            height={88}
            fit="contain"
            style={[styles.submissionOverlap2, styles.photoSticker, { transform: [{ rotate: '-13deg' }] }]}
          />
        </>
      ) : (
        <>
          <PhotoVisual
            image="wishlist-leather-bag"
            width={150}
            height={220}
            fit="contain"
            style={[styles.photoSticker, { transform: [{ rotate: '-5deg' }] }]}
          />
          <PhotoVisual
            image="wardrobe-burgundy-dress"
            width={104}
            height={104}
            fit="contain"
            style={[styles.submissionOverlap2, styles.photoSticker, { transform: [{ rotate: '9deg' }] }]}
          />
        </>
      )}
    </View>
  );
}

function ThoughtsListOverlay({
  onClose,
  onOpenThought,
}: {
  onClose: () => void;
  onOpenThought: (thought: Thought) => void;
}) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const visible = THOUGHTS.filter((t) =>
    `${t.headline} ${t.excerpt} ${t.author}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <View style={[styles.overlay, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.overlayHeader}>
        <Pressable accessibilityLabel="Fermer" style={styles.overlayHeaderButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.overlayTitle}>Thoughts</Text>
        <View style={styles.overlayHeaderButton} />
      </View>
      <View style={styles.overlaySearch}>
        <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher"
          placeholderTextColor={colors.textSecondary}
          style={styles.overlaySearchInput}
        />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.thoughtsListContent}>
        {visible.map((thought) => (
          <Pressable key={thought.id} style={styles.thoughtListCard} onPress={() => onOpenThought(thought)}>
            <View style={styles.thoughtListPhoto}>
              <PhotoVisual image={thought.image} width="100%" height="100%" fit="cover" />
              <LinearGradient
                colors={['rgba(36,36,36,0)', 'rgba(36,36,36,0.68)']}
                style={styles.thoughtScrim}
                pointerEvents="none"
              />
              <Text style={styles.thoughtHeadline}>{thought.headline}</Text>
            </View>
            <View style={styles.thoughtMeta}>
              <Text style={styles.thoughtDate}>{thought.date}</Text>
              <MaterialCommunityIcons name="book-open-outline" size={15} color={colors.textSecondary} />
              <Text style={styles.thoughtRead}>{thought.readTime}</Text>
            </View>
            <Text style={styles.thoughtExcerpt}>{thought.excerpt}</Text>
            <Text style={styles.thoughtAuthor}>{thought.author}</Text>
          </Pressable>
        ))}
        {visible.length === 0 ? <Text style={styles.emptyText}>Aucun article trouvé.</Text> : null}
      </ScrollView>
    </View>
  );
}

function ThoughtDetailOverlay({
  thought,
  onBack,
}: {
  thought: Thought;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.overlay}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={[styles.thoughtDetailHero, { marginTop: insets.top }]}>
          <PhotoVisual image={thought.image} width="100%" height="100%" fit="cover" />
          <LinearGradient
            colors={['rgba(36,36,36,0)', 'rgba(36,36,36,0.7)']}
            style={styles.thoughtDetailScrim}
            pointerEvents="none"
          />
          <Pressable
            accessibilityLabel="Retour aux articles"
            style={[styles.detailBackButton, { top: insets.top + spacing.sm }]}
            onPress={onBack}
          >
            <Ionicons name="chevron-back" size={24} color={colors.surface} />
          </Pressable>
          <Text style={styles.thoughtDetailHeadline}>{thought.headline}</Text>
        </View>
        <View style={styles.thoughtDetailBody}>
          <View style={styles.thoughtMeta}>
            <Text style={styles.thoughtDate}>{thought.date}</Text>
            <MaterialCommunityIcons name="book-open-outline" size={15} color={colors.textSecondary} />
            <Text style={styles.thoughtRead}>{thought.readTime}</Text>
          </View>
          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              <Text style={styles.authorInitial}>{thought.author.charAt(0)}</Text>
            </View>
            <Text style={styles.authorName}>{thought.author}</Text>
          </View>
          {ARTICLE_BODY.map((paragraph, index) => (
            <Text key={index} style={styles.articleParagraph}>{paragraph}</Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function SubmissionDetailOverlay({
  stylist,
  onClose,
  reacted,
  onToggleReact,
}: {
  stylist: string;
  onClose: () => void;
  reacted: boolean;
  onToggleReact: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.overlay, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.overlayHeader}>
        <Pressable accessibilityLabel="Fermer" style={styles.overlayHeaderButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.overlayTitle}>
          Stylisé par <Text style={styles.overlayTitleBold}>{stylist}</Text>
        </Text>
        <View style={styles.overlayHeaderButton} />
      </View>

      <View style={styles.submissionCenterAvatar}>
        <Text style={styles.submissionCenterInitial}>C</Text>
      </View>

      <View style={styles.submissionDetailCard}>
        <View style={styles.feedHeader}>
          <View style={styles.feedAvatarSmall}>
            <MaterialCommunityIcons name="account-outline" size={20} color={colors.surface} />
          </View>
          <Text style={styles.feedUser}>stoleherksubiii</Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="grid-outline" size={23} color={colors.ink} />
          <Ionicons name="paper-plane-outline" size={23} color={colors.ink} />
        </View>
        <View style={styles.submissionDetailVisual}>
          <SubmissionVisual variant="shoes" />
          <Pressable
            style={[styles.reactButton, styles.reactButtonFloating, reacted && styles.reactButtonActive]}
            onPress={onToggleReact}
          >
            <Text style={styles.reactEmoji}>🙌</Text>
            <Text style={[styles.reactLabel, reacted && styles.reactLabelActive]}>Réagir</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function CommunityScreen({ onOpenStats, onOpenActionSheet }: Props) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState('For You');
  const [openMenu, setOpenMenu] = useState<'submissions' | 'items' | null>(null);
  const [subOption, setSubOption] = useState('All submissions');
  const [itemOption, setItemOption] = useState('All items');
  const follows = useToggleSet();
  const likes = useToggleSet();
  const addedItems = useToggleSet();
  const reactions = useToggleSet();
  const [showThoughtsList, setShowThoughtsList] = useState(false);
  const [openThought, setOpenThought] = useState<Thought | null>(null);
  const [openSubmission, setOpenSubmission] = useState<string | null>(null);

  const handleAction = (key: string) => {
    onOpenActionSheet(key as ActionSheetVariant);
  };

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
          <AvatarBadge size={52} />
          <Text style={styles.greeting} numberOfLines={1}>Hé Tartar!</Text>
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
              <Text style={styles.actionLabel} numberOfLines={2}>{action.label}</Text>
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
                onPress={() => {
                  setFilter(item);
                  if (item === 'Style Submissions: All') {
                    setOpenMenu((v) => (v === 'submissions' ? null : 'submissions'));
                  } else if (item === 'Items: All') {
                    setOpenMenu((v) => (v === 'items' ? null : 'items'));
                  } else {
                    setOpenMenu(null);
                  }
                }}
              >
                <Text style={[styles.filterLabel, isActive && styles.filterLabelActive]}>{item}</Text>
                {item.endsWith('All') ? (
                  <Ionicons name="chevron-down" size={15} color={isActive ? colors.surface : colors.ink} />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>

        {openMenu ? (
          <AnimatedMount style={styles.dropdownPanel} translateFrom={6}>
            {(openMenu === 'submissions'
              ? ['All submissions', 'My submissions', 'Following']
              : ['All items', 'Photos', 'Articles']
            ).map((option) => {
              const isSelected =
                openMenu === 'submissions' ? option === subOption : option === itemOption;
              return (
                <Pressable
                  key={option}
                  style={styles.dropdownRow}
                  onPress={() => {
                    if (openMenu === 'submissions') setSubOption(option);
                    else setItemOption(option);
                    setOpenMenu(null);
                  }}
                >
                  <Text style={styles.dropdownRowLabel}>{option}</Text>
                  {isSelected ? (
                    <Ionicons name="checkmark" size={18} color={colors.ink} />
                  ) : (
                    <View style={{ width: 18 }} />
                  )}
                </Pressable>
              );
            })}
          </AnimatedMount>
        ) : null}

        {filter === 'For You' ? (
          <>
            {/* Unpacked promo */}
            <View style={styles.promo}>
              <View style={styles.promoTiles}>
                {PROMO_TILES.map((tile, index) => (
                  <View
                    key={index}
                    style={[styles.promoTile, { backgroundColor: tile.bg, transform: [{ rotate: tile.rotate }] }]}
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

            {/* Thoughts row */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Thoughts</Text>
              <Pressable onPress={() => setShowThoughtsList(true)}>
                <Text style={styles.seeAll}>Voir tout</Text>
              </Pressable>
              <MaterialCommunityIcons name="arrow-right-circle-outline" size={24} color={colors.ink} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thoughtsRow}>
              {THOUGHTS.map((thought) => (
                <Pressable key={thought.id} style={styles.thoughtCard} onPress={() => setOpenThought(thought)}>
                  <View style={styles.thoughtPhoto}>
                    <PhotoVisual image={thought.image} width="100%" height="100%" fit="cover" />
                    <LinearGradient
                      colors={['rgba(36,36,36,0)', 'rgba(36,36,36,0.68)']}
                      style={styles.thoughtScrim}
                      pointerEvents="none"
                    />
                    <Text style={styles.thoughtHeadline}>{thought.headline}</Text>
                  </View>
                  <View style={styles.thoughtMeta}>
                    <Text style={styles.thoughtDate}>{thought.date}</Text>
                    <MaterialCommunityIcons name="book-open-outline" size={15} color={colors.textSecondary} />
                    <Text style={styles.thoughtRead}>{thought.readTime}</Text>
                  </View>
                  <Text style={styles.thoughtExcerpt} numberOfLines={2}>{thought.excerpt}</Text>
                  <Text style={styles.thoughtAuthor}>{thought.author}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Suggested outfit */}
            <View style={styles.feedCard}>
              <View style={styles.feedHeader}>
                <View style={styles.feedAvatar}>
                  <Text style={styles.feedAvatarText}>L</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.feedUser}>liamdude619</Text>
                  <Text style={styles.feedSub}>suggéré pour vous</Text>
                </View>
                <FollowButton followed={follows.has('liam')} onPress={() => follows.toggle('liam')} />
              </View>
              <OutfitStack />
              <CardActions id="liam-outfit" baseLikes={12} liked={likes.has('liam-outfit')} onToggleLike={likes.toggle} toolsCount={2} />
            </View>
          </>
        ) : null}

        {filter === 'Outfits' ? (
          <View style={styles.feedCard}>
            <View style={styles.feedHeader}>
              <View style={styles.feedAvatar}>
                <Text style={styles.feedAvatarText}>L</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedUser}>liamdude619</Text>
                <Text style={styles.feedSub}>suggéré pour vous</Text>
              </View>
              <FollowButton followed={follows.has('liam')} onPress={() => follows.toggle('liam')} />
            </View>
            <OutfitStack />
            <CardActions id="liam-outfit" baseLikes={12} liked={likes.has('liam-outfit')} onToggleLike={likes.toggle} toolsCount={2} />
          </View>
        ) : null}

        {filter === 'Items: All' ? (
          <View style={styles.feedCard}>
            <View style={styles.feedHeader}>
              <View style={styles.feedAvatar}>
                <Text style={styles.feedAvatarText}>L</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedUser}>
                  liamdude619 <Text style={styles.feedUserRegular}>téléchargé 1 nouveau article</Text>
                </Text>
                <Text style={styles.feedSub}>suggéré pour vous</Text>
              </View>
              <FollowButton followed={follows.has('liam')} onPress={() => follows.toggle('liam')} />
            </View>
            <View style={styles.itemVisualArea}>
              <PhotoVisual image="wardrobe-white-graphic-tee" width={200} height={240} fit="contain" style={{ borderRadius: radius.card }} />
              <Pressable
                accessibilityLabel="Ajouter à ma garde-robe"
                style={[styles.addToWardrobeButton, addedItems.has('fox-tee') && styles.addToWardrobeButtonDone]}
                onPress={() => addedItems.toggle('fox-tee')}
              >
                {addedItems.has('fox-tee') ? (
                  <Ionicons name="checkmark" size={26} color={colors.surface} />
                ) : (
                  <MaterialCommunityIcons name="bag-personal-plus-outline" size={26} color={colors.surface} />
                )}
              </Pressable>
            </View>
            <CardActions id="fox-tee" baseLikes={23} liked={likes.has('fox-tee')} onToggleLike={likes.toggle} />
          </View>
        ) : null}

        {filter === 'Style Submissions: All' ? (
          <>
            {[
              { id: 'sub-srchinito', stylist: 'Srchinito', target: 'Stoleherksubiii', variant: 'shoes' as const },
              { id: 'sub-bkii', stylist: 'Bkii', target: 'Stoleherksubiii', variant: 'bag' as const },
            ].map((submission) => (
              <View key={submission.id} style={styles.feedCard}>
                <View style={styles.feedHeader}>
                  <View style={styles.submissionAvatars}>
                    <View style={styles.submissionAvatarMain}>
                      <Text style={styles.submissionAvatarLetter}>{submission.stylist.charAt(0)}</Text>
                    </View>
                    <View style={styles.submissionAvatarSecond}>
                      <MaterialCommunityIcons name="account-outline" size={16} color={colors.surface} />
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.feedUser}>
                      Stylisé par <Text style={styles.feedUserBold}>{submission.stylist}</Text> pour{' '}
                      <Text style={styles.feedUserBold}>{submission.target}</Text>
                    </Text>
                    <Text style={styles.feedSub}>suggéré pour vous</Text>
                  </View>
                  <FollowButton followed={follows.has(submission.id)} onPress={() => follows.toggle(submission.id)} />
                </View>
                <Pressable onPress={() => setOpenSubmission(submission.stylist.toLowerCase())}>
                  <SubmissionVisual variant={submission.variant} />
                </Pressable>
                <Pressable
                  style={[styles.reactButton, styles.reactButtonInline, reactions.has(submission.id) && styles.reactButtonActive]}
                  onPress={() => reactions.toggle(submission.id)}
                >
                  <Text style={styles.reactEmoji}>🙌</Text>
                  <Text style={[styles.reactLabel, reactions.has(submission.id) && styles.reactLabelActive]}>Réagir</Text>
                </Pressable>
                <View style={styles.feedActions}>
                  <MaterialCommunityIcons name="bag-personal-plus-outline" size={24} color={colors.ink} />
                  <View style={{ flex: 1 }} />
                  <Ionicons name="flag-outline" size={22} color={colors.ink} />
                  <Ionicons name="paper-plane-outline" size={23} color={colors.ink} />
                </View>
              </View>
            ))}
          </>
        ) : null}

        {filter === 'Outfit Selfies' ? (
          <>
            {[
              { id: 'selfie-mia', user: '@miawearing', image: 'thoughts-london-fashion' as const, likes: 48 },
              { id: 'selfie-zoey', user: '@zoeyinparis', image: 'community-outfit-flatlay' as const, likes: 31 },
            ].map((selfie) => (
              <View key={selfie.id} style={styles.feedCard}>
                <View style={styles.feedHeader}>
                  <View style={styles.feedAvatar}>
                    <MaterialCommunityIcons name="account-outline" size={22} color={colors.surface} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.feedUser}>{selfie.user}</Text>
                    <Text style={styles.feedSub}>suggéré pour vous</Text>
                  </View>
                  <FollowButton followed={follows.has(selfie.id)} onPress={() => follows.toggle(selfie.id)} />
                </View>
                <View style={styles.selfiePhoto}>
                  <PhotoVisual image={selfie.image} width="100%" height="100%" fit="cover" />
                </View>
                <CardActions id={selfie.id} baseLikes={selfie.likes} liked={likes.has(selfie.id)} onToggleLike={likes.toggle} toolsCount={3} />
              </View>
            ))}
          </>
        ) : null}

        {filter === 'Moodboard Images' ? (
          <View style={styles.moodboardGrid}>
            <PhotoVisual image="style-moodboard-collage" width="100%" height={300} fit="cover" style={{ borderRadius: radius.card }} />
          </View>
        ) : null}
      </ScrollView>

      {showThoughtsList && !openThought ? (
        <ThoughtsListOverlay onClose={() => setShowThoughtsList(false)} onOpenThought={setOpenThought} />
      ) : null}

      {openThought ? (
        <ThoughtDetailOverlay thought={openThought} onBack={() => setOpenThought(null)} />
      ) : null}

      {openSubmission ? (
        <SubmissionDetailOverlay
          stylist={openSubmission}
          onClose={() => setOpenSubmission(null)}
          reacted={reactions.has('sub-srchinito')}
          onToggleReact={() => reactions.toggle('sub-srchinito')}
        />
      ) : null}
    </View>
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
    gap: spacing.sm,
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
    fontSize: 11,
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
  dropdownPanel: {
    marginHorizontal: spacing.screenPadding,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xs,
    ...shadows.card,
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    height: 44,
  },
  dropdownRowLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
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
    marginTop: spacing.lg,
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
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  feedUserRegular: {
    fontFamily: fontFamily.uiRegular,
  },
  feedUserBold: {
    fontFamily: fontFamily.uiBold,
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
  outfitPhoto: {
    borderRadius: radius.card,
  },
  thoughtScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 110,
  },
  thoughtDetailScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 180,
  },
  photoSticker: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: colors.surface,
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
  itemVisualArea: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    position: 'relative',
  },
  itemGraphicLabel: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.caption,
    letterSpacing: 2,
    color: colors.ink,
    marginTop: spacing.sm,
  },
  addToWardrobeButton: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accentCyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToWardrobeButtonDone: {
    backgroundColor: colors.ink,
  },
  submissionAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submissionAvatarMain: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EC4899',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  submissionAvatarLetter: {
    fontFamily: fontFamily.uiBold,
    fontSize: 15,
    color: colors.surface,
  },
  submissionAvatarSecond: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.lavenderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -10,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  submissionVisual: {
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  submissionOverlap: {
    position: 'absolute',
    right: 14,
    top: 104,
  },
  submissionOverlap2: {
    position: 'absolute',
    left: 10,
    bottom: 8,
  },
  reactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 40,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  reactButtonInline: {
    alignSelf: 'flex-end',
    marginBottom: spacing.sm,
  },
  reactButtonFloating: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
  },
  reactButtonActive: {
    backgroundColor: colors.ink,
  },
  reactEmoji: {
    fontSize: 16,
  },
  reactLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 14,
    color: colors.ink,
  },
  reactLabelActive: {
    color: colors.surface,
  },
  selfiePhoto: {
    height: 320,
    borderRadius: radius.card,
    overflow: 'hidden',
    marginTop: spacing.md,
  },
  moodboardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
    marginTop: spacing.lg,
    justifyContent: 'space-between',
  },
  moodboardTile: {
    width: '48%',
    marginBottom: spacing.xs,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.surface,
    zIndex: 30,
  },
  overlayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  overlayHeaderButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayTitle: {
    flex: 1,
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
  },
  overlayTitleBold: {
    fontFamily: fontFamily.uiBold,
  },
  overlaySearch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.field,
    marginHorizontal: spacing.screenPadding,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 50,
  },
  overlaySearchInput: {
    flex: 1,
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  thoughtsListContent: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: 120,
    gap: spacing.xl,
  },
  thoughtListCard: {
    gap: 0,
  },
  thoughtListPhoto: {
    height: 240,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  emptyText: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
  thoughtDetailHero: {
    height: 340,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  detailBackButton: {
    position: 'absolute',
    left: spacing.screenPadding,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  thoughtDetailHeadline: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    fontFamily: fontFamily.uiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.surface,
  },
  thoughtDetailBody: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.md,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  authorAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.lavenderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorInitial: {
    fontFamily: fontFamily.displaySemiBold,
    fontSize: 16,
    color: colors.surface,
  },
  authorName: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  articleParagraph: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
    marginTop: spacing.md,
  },
  submissionCenterAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EC4899',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.md,
  },
  submissionCenterInitial: {
    fontFamily: fontFamily.displayRegular,
    fontSize: 28,
    color: colors.surface,
  },
  submissionDetailCard: {
    marginHorizontal: spacing.screenPadding,
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    ...shadows.card,
  },
  feedAvatarSmall: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.lavenderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submissionDetailVisual: {
    position: 'relative',
    marginTop: spacing.sm,
  },
});
