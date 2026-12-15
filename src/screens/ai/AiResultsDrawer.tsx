import Ionicons from '@expo/vector-icons/Ionicons';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { executeTool } from '../../ai/toolExecutor';
import type { AiUiMessage } from '../../ai/types';
import type {
  EventCard,
  ItemCard,
  OutfitCard,
  PackingCard,
  PostCard,
  ResultCard,
  SelfieCard,
  SuggestionCard,
  ThoughtCard,
  WishlistCard,
} from '../../ai/resultCards';
import PhotoVisual from '../../components/PhotoVisual';
import { useSheetAnimation } from '../../components/ScreenTransition';
import {
  focusOutfitInAgenda,
  focusWardrobeItem,
  navigateTo,
  openThoughtDetail,
  replaceAiToolEvent,
  setCommunityFilter,
  setOverlay,
  toggleCommunityFollow,
  toggleCommunityLike,
  toggleWardrobeFavorite,
  useAppState,
  type AppState,
} from '../../store/appStore';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../../theme/tokens';

const CARD_WIDTH = 286;

function formatDateLabel(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function openDay(date: string) {
  if (/^2026-12-\d{2}$/.test(date)) {
    navigateTo('calendar', { calendarDay: Number(date.slice(8, 10)) });
  } else {
    navigateTo('calendar');
  }
}

function openCommunity(filter: PostCard['filter']) {
  if (filter) setCommunityFilter(filter);
  else navigateTo('community');
}

function Tag({ label, removed }: { label: string; removed?: boolean }) {
  return (
    <View style={styles.tagRow}>
      <Text style={styles.tag}>{label}</Text>
      {removed ? (
        <View style={styles.removedBadge}>
          <Text style={styles.removedBadgeText}>Removed</Text>
        </View>
      ) : null}
    </View>
  );
}

function Button({
  label,
  icon,
  variant = 'primary',
  onPress,
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'primary' | 'dark' | 'ghost';
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'dark' && styles.buttonDark,
        variant === 'ghost' && styles.buttonGhost,
      ]}
      onPress={onPress}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={14}
          color={variant === 'dark' ? colors.surface : colors.ink}
        />
      ) : null}
      <Text
        style={[
          styles.buttonLabel,
          variant === 'dark' && styles.buttonLabelDark,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function OutfitCollage({ card }: { card: OutfitCard | SuggestionCard | PackingCard }) {
  const items = card.items.slice(0, 4);
  const single = items.length === 1;
  return (
    <View style={styles.collage}>
      {items.map((item) => (
        <PhotoVisual
          key={item.id}
          image={item.image}
          uri={item.customImageUri}
          width={single ? '100%' : '48.5%'}
          height={single ? 138 : 70}
          fit="contain"
          style={{ borderRadius: 10 }}
        />
      ))}
    </View>
  );
}

function OutfitCardView({
  card,
  messageId,
}: {
  card: OutfitCard;
  messageId: string;
}) {
  if (card.removed) {
    return (
      <View style={styles.card}>
        <Tag label="OUTFIT" removed />
        <Text style={styles.title}>{card.name}</Text>
        <Text style={styles.body}>This outfit is no longer in your outfits.</Text>
      </View>
    );
  }
  const firstDate = card.scheduledDates[0];
  return (
    <View style={styles.card}>
      <Tag label={card.role === 'planned' ? 'OUTFIT PLANNED' : 'OUTFIT'} />
      <OutfitCollage card={card} />
      <Text style={styles.title}>{card.name}</Text>
      <Text style={styles.meta}>
        {card.items.length} {card.items.length === 1 ? 'piece' : 'pieces'}
        {card.occasion ? ` · ${card.occasion}` : ''}
      </Text>
      {card.scheduledDates.length > 0 ? (
        <Text style={styles.meta}>
          Planned · {card.scheduledDates.map(formatDateLabel).join(', ')}
        </Text>
      ) : null}
      <View style={styles.buttonRow}>
        <Button label="View in agenda" icon="albums-outline" variant="dark" onPress={() => focusOutfitInAgenda(card.outfitId)} />
        {firstDate ? (
          <Button label="Open day" icon="calendar-outline" onPress={() => openDay(firstDate)} />
        ) : null}
        {card.role === 'created' || card.role === 'updated' || card.role === 'planned' ? (
          <Button
            label="Delete"
            icon="trash-outline"
            variant="ghost"
            onPress={() => {
              void executeTool('delete_outfit', { outfit_id: card.outfitId });
            }}
          />
        ) : null}
      </View>
    </View>
  );
}

function SuggestionCardView({
  card,
  messageId,
}: {
  card: SuggestionCard;
  messageId: string;
}) {
  return (
    <View style={styles.card}>
      <Tag label="SUGGESTION" />
      <OutfitCollage card={card} />
      <Text style={styles.title}>{card.title}</Text>
      <Text style={styles.meta}>{card.items.map((item) => item.name).join(' · ')}</Text>
      <View style={styles.buttonRow}>
        <Button
          label="Save outfit"
          icon="bookmark-outline"
          onPress={() => {
            const args = {
              name: 'AI look',
              item_ids: card.items.map((item) => item.id),
              cover: card.items[0]?.image,
            };
            void executeTool('create_outfit', args).then((result) => {
              if (result.ok) {
                replaceAiToolEvent(messageId, card.callId, {
                  call_id: `${card.callId}-saved`,
                  name: 'create_outfit',
                  arguments: args,
                  result,
                });
              }
            });
          }}
        />
      </View>
    </View>
  );
}

function ItemCardView({ card, state }: { card: ItemCard; state: AppState }) {
  const live = state.items.find((item) => item.id === card.itemId);
  const removed = card.removed || !live;
  const title = removed ? 'Removed from wardrobe' : card.item.name;
  return (
    <View style={styles.card}>
      <Tag
        label={
          card.role === 'added'
            ? 'ADDED TO WARDROBE'
            : card.role === 'imported'
              ? 'IMPORTED ITEM'
              : card.role === 'updated'
                ? 'UPDATED ITEM'
                : 'WARDROBE ITEM'
        }
        removed={removed}
      />
      {!removed ? (
        <View style={styles.itemPhotoWrap}>
          <PhotoVisual
            image={card.item.image}
            uri={live?.customImageUri ?? card.item.customImageUri}
            width="100%"
            height={136}
            fit="contain"
            style={{ borderRadius: 12 }}
          />
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {!removed ? (
        <Text style={styles.meta}>
          {card.item.category}
          {card.item.favorite ? ' · Favorite' : ''}
          {card.item.hidden ? ' · Hidden' : ''}
        </Text>
      ) : (
        <Text style={styles.body}>This piece is no longer in your wardrobe.</Text>
      )}
      {!removed ? (
        <View style={styles.buttonRow}>
          <Button
            label="View in wardrobe"
            icon="shirt-outline"
            variant="dark"
            onPress={() => focusWardrobeItem({ itemId: card.itemId })}
          />
          <Button
            label={card.item.favorite ? 'Favorited' : 'Favorite'}
            icon={card.item.favorite ? 'heart' : 'heart-outline'}
            variant="ghost"
            onPress={() => toggleWardrobeFavorite(card.itemId)}
          />
          {card.role === 'added' || card.role === 'imported' ? (
            <Button
              label="Remove"
              icon="trash-outline"
              variant="ghost"
              onPress={() => {
                void executeTool('delete_wardrobe_item', { item_id: card.itemId });
              }}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function WishlistCardView({ card }: { card: WishlistCard }) {
  return (
    <View style={styles.card}>
      <Tag label={card.role === 'added' ? 'ADDED TO WISHLIST' : 'WISHLIST'} removed={card.removed} />
      {!card.removed ? (
        <View style={styles.itemPhotoWrap}>
          <PhotoVisual image={card.image} width="100%" height={136} fit="contain" style={{ borderRadius: 12 }} />
        </View>
      ) : null}
      <Text style={styles.title}>{card.removed ? 'Removed from wishlist' : card.name}</Text>
      {card.removed ? (
        <Text style={styles.body}>This wish is no longer saved.</Text>
      ) : (
        <>
          {card.price ? <Text style={styles.price}>{card.price}</Text> : null}
          {card.url ? <Text style={styles.body} numberOfLines={1}>{card.url}</Text> : null}
          <View style={styles.buttonRow}>
            <Button label="Open wishlist" icon="bookmark-outline" variant="dark" onPress={() => setOverlay('wishlist')} />
            <Button
              label="Remove"
              icon="trash-outline"
              variant="ghost"
              onPress={() => {
                void executeTool('remove_wishlist_item', { wishlist_item_id: card.wishlistId });
              }}
            />
          </View>
        </>
      )}
    </View>
  );
}

function EventCardView({ card }: { card: EventCard }) {
  return (
    <View style={styles.card}>
      <Tag label="CALENDAR EVENT" removed={card.removed} />
      {!card.removed ? (
        <View style={styles.eventDateBlock}>
          <Text style={styles.eventDateMonth}>{formatDateLabel(card.date)}</Text>
          {card.time ? <Text style={styles.eventTime}>{card.time}</Text> : null}
        </View>
      ) : null}
      <Text style={styles.title}>{card.removed ? 'Event deleted' : card.title}</Text>
      {card.removed ? (
        <Text style={styles.body}>This event is no longer in your calendar.</Text>
      ) : (
        <>
          {card.note ? <Text style={styles.body}>{card.note}</Text> : null}
          <View style={styles.buttonRow}>
            <Button label="Open day" icon="calendar-outline" variant="dark" onPress={() => openDay(card.date)} />
            <Button
              label="Delete"
              icon="trash-outline"
              variant="ghost"
              onPress={() => {
                void executeTool('delete_calendar_event', { event_id: card.eventId });
              }}
            />
          </View>
        </>
      )}
    </View>
  );
}

function SelfieCardView({ card }: { card: SelfieCard }) {
  return (
    <View style={styles.card}>
      <Tag label="DAY SELFIE" removed={card.removed} />
      {!card.removed ? (
        <View style={styles.itemPhotoWrap}>
          <PhotoVisual image={card.image} width="100%" height={136} fit="cover" style={{ borderRadius: 12 }} />
        </View>
      ) : null}
      <Text style={styles.title}>{card.removed ? 'Selfie removed' : formatDateLabel(card.date)}</Text>
      {card.removed ? (
        <Text style={styles.body}>No selfie saved for this day anymore.</Text>
      ) : (
        <View style={styles.buttonRow}>
          <Button label="Open day" icon="calendar-outline" variant="dark" onPress={() => openDay(card.date)} />
        </View>
      )}
    </View>
  );
}

function ThoughtCardView({ card }: { card: ThoughtCard }) {
  return (
    <View style={styles.card}>
      <Tag label="THOUGHT" />
      <View style={styles.itemPhotoWrap}>
        <PhotoVisual image={card.image} width="100%" height={136} fit="cover" style={{ borderRadius: 12 }} />
      </View>
      <Text style={styles.title} numberOfLines={3}>{card.headline}</Text>
      <Text style={styles.meta}>{card.date} · {card.readTime}</Text>
      <Text style={styles.body} numberOfLines={2}>{card.excerpt}</Text>
      <View style={styles.buttonRow}>
        <Button label="Read article" icon="book-outline" variant="dark" onPress={() => openThoughtDetail(card.thoughtId)} />
      </View>
    </View>
  );
}

function PackingCardView({ card }: { card: PackingCard }) {
  return (
    <View style={styles.card}>
      <Tag label="PACKING LIST" />
      <OutfitCollage card={card} />
      <Text style={styles.title}>{card.destination}</Text>
      <Text style={styles.meta}>
        {formatDateLabel(card.startDate)} → {formatDateLabel(card.endDate)}
      </Text>
      <Text style={styles.meta}>
        {card.items.length} {card.items.length === 1 ? 'piece' : 'pieces'} · {card.packedCount} packed
      </Text>
      {card.weatherSummary ? <Text style={styles.meta}>{card.weatherSummary}</Text> : null}
      <View style={styles.buttonRow}>
        <Button label="Open packing list" icon="bag-handle-outline" variant="dark" onPress={() => navigateTo('packing')} />
        <Button
          label="Delete"
          icon="trash-outline"
          variant="ghost"
          onPress={() => {
            void executeTool('delete_packing_list', { packing_list_id: card.packingListId });
          }}
        />
      </View>
    </View>
  );
}

function PostCardView({ card, state }: { card: PostCard; state: AppState }) {
  const liked = state.community.likes.includes(card.postId);
  const followed = state.community.follows.includes(card.accountId);
  const imported = state.community.importedItems.includes(card.postId);
  const importedItem = state.items.find((item) => item.source === card.postId);
  return (
    <View style={styles.card}>
      <Tag label={card.postType.replace(/_/g, ' ').toUpperCase()} />
      <View style={styles.itemPhotoWrap}>
        <PhotoVisual image={card.cover} width="100%" height={136} fit="cover" style={{ borderRadius: 12 }} />
      </View>
      <Text style={styles.title}>{card.author}</Text>
      <Text style={styles.body} numberOfLines={2}>{card.description}</Text>
      <View style={styles.buttonRow}>
        <Button
          label="Open community"
          icon="people-outline"
          variant="dark"
          onPress={() => openCommunity(card.filter)}
        />
        <Button
          label={liked ? 'Liked' : 'Like'}
          icon={liked ? 'heart' : 'heart-outline'}
          variant="ghost"
          onPress={() => toggleCommunityLike(card.postId)}
        />
        <Button
          label={followed ? 'Following' : 'Follow'}
          icon={followed ? 'checkmark' : 'person-add-outline'}
          variant="ghost"
          onPress={() => toggleCommunityFollow(card.accountId)}
        />
        {card.postId === 'fox-tee' && card.postType === 'item' ? (
          imported ? (
            <Button
              label="View in wardrobe"
              icon="shirt-outline"
              onPress={() => focusWardrobeItem(importedItem ? { itemId: importedItem.id } : { query: 'Foxhound' })}
            />
          ) : (
            <Button
              label="Add to wardrobe"
              icon="add-circle-outline"
              onPress={() => {
                void executeTool('add_community_item_to_wardrobe', { community_item_id: 'fox-tee' });
              }}
            />
          )
        ) : null}
      </View>
    </View>
  );
}

function CardView({ card, state, messageId }: { card: ResultCard; state: AppState; messageId: string }) {
  switch (card.kind) {
    case 'outfit':
      return <OutfitCardView card={card} messageId={messageId} />;
    case 'suggestion':
      return <SuggestionCardView card={card} messageId={messageId} />;
    case 'item':
      return <ItemCardView card={card} state={state} />;
    case 'wishlist':
      return <WishlistCardView card={card} />;
    case 'event':
      return <EventCardView card={card} />;
    case 'selfie':
      return <SelfieCardView card={card} />;
    case 'thought':
      return <ThoughtCardView card={card} />;
    case 'post':
      return <PostCardView card={card} state={state} />;
    case 'packing':
      return <PackingCardView card={card} />;
    default:
      return null;
  }
}

type Props = {
  message: AiUiMessage;
  cards: ResultCard[];
  onClose: () => void;
};

export default function AiResultsDrawer({ message, cards, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const state = useAppState();
  const { opacity, translateY, close } = useSheetAnimation();

  return (
    <Animated.View style={[styles.scrim, { opacity }]} pointerEvents="auto">
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <View style={styles.grabber} />
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Stylist results</Text>
          </View>
          <Pressable accessibilityLabel="Fermer les résultats" style={styles.closeButton} onPress={() => close(onClose)}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
          snapToInterval={CARD_WIDTH + spacing.sm}
          decelerationRate="fast"
          nestedScrollEnabled
        >
          {cards.map((card) => (
            <CardView key={card.key} card={card} state={state} messageId={message.id} />
          ))}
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
    zIndex: 120,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    paddingTop: spacing.xs,
    maxHeight: '74%',
    ...shadows.sheet,
  },
  grabber: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D9D9D9',
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  headerTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: 19,
    color: colors.ink,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carousel: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    alignItems: 'stretch',
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.bg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  tag: {
    fontFamily: fontFamily.monoBold,
    fontSize: 10,
    letterSpacing: 1.1,
    color: colors.textSecondary,
  },
  removedBadge: {
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  removedBadgeText: {
    fontFamily: fontFamily.monoBold,
    fontSize: 9,
    letterSpacing: 0.6,
    color: colors.surface,
  },
  collage: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemPhotoWrap: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F2F0ED',
  },
  title: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 16,
    lineHeight: 21,
    color: colors.ink,
    marginTop: spacing.sm,
  },
  meta: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.caption,
    lineHeight: 18,
    color: colors.textSecondary,
    marginTop: 4,
  },
  body: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
    marginTop: 4,
  },
  price: {
    fontFamily: fontFamily.uiBold,
    fontSize: 16,
    color: colors.ink,
    marginTop: 4,
  },
  eventDateBlock: {
    backgroundColor: colors.surface,
    borderRadius: radius.field,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventDateMonth: {
    fontFamily: fontFamily.uiBold,
    fontSize: 17,
    color: colors.ink,
  },
  eventTime: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    borderRadius: radius.pill,
    paddingHorizontal: 13,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonDark: {
    backgroundColor: colors.ink,
  },
  buttonGhost: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 13,
    color: colors.ink,
  },
  buttonLabelDark: {
    color: colors.surface,
  },
});
