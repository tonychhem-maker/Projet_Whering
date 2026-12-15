import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual, { type AppImageKey } from '../components/PhotoVisual';
import SlidingTabs from '../components/SlidingTabs';
import { useSheetAnimation } from '../components/ScreenTransition';
import { dateKey, useAppState, type AppState } from '../store/appStore';
import DaySheet from './DaySheet';
import EventFormScreen from './EventFormScreen';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

type Props = {
  onClose: () => void;
  initialOpenDay?: number | null;
};

type Thumb = { image: AppImageKey; uri?: string };

function thumbForDate(state: AppState, date: string): Thumb | null {
  const plan = state.plans.find((entry) => entry.date === date);
  if (plan) {
    const outfit = state.outfits.find((entry) => entry.id === plan.outfitId);
    if (outfit) return { image: outfit.cover, ...(outfit.coverUri ? { uri: outfit.coverUri } : {}) };
  }
  const selfie = state.selfies.find((entry) => entry.date === date);
  if (selfie) return { image: selfie.image };
  return null;
}

function thumbsForMonth(state: AppState, year: number, monthIndex: number, days: number): Record<number, Thumb> {
  const result: Record<number, Thumb> = {};
  for (let day = 1; day <= days; day += 1) {
    const thumb = thumbForDate(state, dateKey(year, monthIndex, day));
    if (thumb) result[day] = thumb;
  }
  return result;
}

const SHARE_COLORS = [
  { id: 'white', bg: '#FFFFFF' },
  { id: 'ink', bg: '#242424' },
  { id: 'lime', bg: '#C7FF00' },
  { id: 'lavender', bg: '#E6D7FF' },
  { id: 'transparent', bg: '#EDEDED' },
] as const;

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

function MiniMonth({
  days,
  offset,
  thumbs,
  selectedDay,
  onSelectDay,
  compact = false,
}: {
  days: number;
  offset: number;
  thumbs: Record<number, Thumb>;
  selectedDay?: number;
  onSelectDay?: (day: number) => void;
  compact?: boolean;
}) {
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  return (
    <View style={styles.miniMonth}>
      {cells.map((day, index) => {
        if (day === null) {
          return <View key={`empty-${index}`} style={[styles.miniCell, compact && styles.miniCellCompact]} />;
        }
        const thumb = thumbs[day];
        const isSelected = day === selectedDay;
        return (
          <Pressable
            key={day}
            style={[
              styles.miniCell,
              compact && styles.miniCellCompact,
              !compact && styles.miniCellTall,
              isSelected && styles.miniCellSelected,
            ]}
            onPress={() => onSelectDay?.(day)}
          >
            <Text style={[styles.miniDayNumber, isSelected && styles.miniDayNumberSelected]}>{day}</Text>
            {thumb ? (
              <PhotoVisual
                image={thumb.image}
                uri={thumb.uri}
                width={compact ? 20 : 36}
                height={compact ? 20 : 36}
                fit="cover"
                style={{ borderRadius: compact ? 4 : 8 }}
              />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function ShareSheet({
  colorId,
  onSelectColor,
  onClose,
  thumbs,
}: {
  colorId: string;
  onSelectColor: (id: string) => void;
  onClose: () => void;
  thumbs: Record<number, Thumb>;
}) {
  const selectedBg = SHARE_COLORS.find((c) => c.id === colorId)?.bg ?? '#E6D7FF';
  const darkCard = colorId === 'ink';
  const { opacity, translateY, close } = useSheetAnimation();
  return (
    <Animated.View style={[styles.shareScrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[styles.shareSheet, { opacity, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <View style={[styles.shareCard, { backgroundColor: selectedBg }]}>
          <Text style={[styles.shareCardTitle, darkCard && styles.shareCardTitleDark]}>
            Mon novembre sur <Text style={styles.shareCardLogo}>WHERING</Text>
          </Text>
          <Text style={[styles.shareCardHandle, darkCard && styles.shareCardTitleDark]}>@zaiiira78</Text>
          <View style={styles.shareCardGrid}>
            {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
              <View
                key={day}
                style={[
                  styles.shareCardCell,
                  thumbs[day] && styles.shareCardCellThumb,
                ]}
              >
                <Text style={[styles.shareCardDay, darkCard && styles.shareCardTitleDark]}>{day}</Text>
                {thumbs[day] ? (
                  <PhotoVisual
                    image={thumbs[day].image}
                    uri={thumbs[day].uri}
                    width={22}
                    height={22}
                    fit="cover"
                    style={{ borderRadius: 4 }}
                  />
                ) : null}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.shareColors}>
          {SHARE_COLORS.map((color) => (
            <Pressable
              key={color.id}
              accessibilityLabel={`Fond ${color.id}`}
              style={[styles.shareColorOuter, color.id === colorId && styles.shareColorOuterSelected]}
              onPress={() => onSelectColor(color.id)}
            >
              <View style={[styles.shareColorDot, { backgroundColor: color.bg }]} />
            </Pressable>
          ))}
        </View>

        <View style={styles.shareRow}>
          <View style={styles.shareAction}>
            <Ionicons name="download-outline" size={24} color={colors.ink} />
            <Text style={styles.shareActionLabel}>Télécharger</Text>
          </View>
          <View style={styles.shareAction}>
            <View style={[styles.shareIconCircle, { backgroundColor: '#25D366' }]}>
              <MaterialCommunityIcons name="whatsapp" size={22} color={colors.surface} />
            </View>
            <Text style={styles.shareActionLabel}>WhatsApp</Text>
          </View>
          <View style={styles.shareAction}>
            <View style={[styles.shareIconCircle, { backgroundColor: '#E1306C' }]}>
              <MaterialCommunityIcons name="instagram" size={20} color={colors.surface} />
            </View>
            <Text style={styles.shareActionLabel}>Stories</Text>
          </View>
          <View style={styles.shareAction}>
            <View style={[styles.shareIconCircle, { backgroundColor: colors.ink }]}>
              <Text style={styles.shareX}>X</Text>
            </View>
            <Text style={styles.shareActionLabel}>X</Text>
          </View>
          <View style={styles.shareAction}>
            <View style={[styles.shareIconCircle, styles.sharePlusCircle]}>
              <Ionicons name="ellipsis-horizontal" size={20} color={colors.ink} />
            </View>
            <Text style={styles.shareActionLabel}>Plus</Text>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

export default function CalendarScreen({ onClose, initialOpenDay = null }: Props) {
  const insets = useSafeAreaInsets();
  const appState = useAppState();
  const [tab, setTab] = useState<'apercu' | 'mois'>('mois');
  const [showSelfies, setShowSelfies] = useState(true);
  const [promoVisible, setPromoVisible] = useState(true);
  const [selectedDay, setSelectedDay] = useState(15);
  const [openDay, setOpenDay] = useState<number | null>(initialOpenDay);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareColor, setShareColor] = useState<string>('lavender');
  const [eventFormOpen, setEventFormOpen] = useState(false);

  useEffect(() => {
    if (initialOpenDay !== null) setOpenDay(initialOpenDay);
  }, [initialOpenDay]);

  const decThumbs = useMemo(() => thumbsForMonth(appState, 2026, 11, 31), [appState]);
  const novThumbs = useMemo(() => thumbsForMonth(appState, 2026, 10, 30), [appState]);

  const decOffset = (new Date(2026, 11, 1).getDay() + 6) % 7;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
          <View style={styles.headerTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.calTitle}>Calendrier</Text>
              <View style={styles.selfieRow}>
                <Text style={styles.selfieLabel}>Afficher tous les selfies</Text>
                <Toggle value={showSelfies} onChange={setShowSelfies} />
              </View>
            </View>
            <Pressable accessibilityLabel="Planifier un événement" style={styles.headerIcon} onPress={() => setEventFormOpen(true)}>
              <MaterialCommunityIcons name="bag-suitcase-outline" size={26} color={colors.ink} />
            </Pressable>
            <Pressable accessibilityLabel="Fermer" style={styles.headerIcon} onPress={onClose}>
              <Ionicons name="close" size={27} color={colors.ink} />
            </Pressable>
          </View>

          <SlidingTabs
            tabs={[
              { key: 'apercu', label: 'Aperçu' },
              { key: 'mois', label: 'Mois' },
            ]}
            activeKey={tab}
            onChange={(key) => setTab(key as 'apercu' | 'mois')}
            labelStyle={styles.tabLabel}
            activeLabelStyle={styles.tabLabelActive}
            containerStyle={{ marginTop: spacing.xs }}
          />
        </View>

        {tab === 'mois' ? (
          <View style={styles.body}>
            {promoVisible ? (
              <View style={styles.promo}>
                <Pressable
                  accessibilityLabel="Masquer la promo widget"
                  style={styles.promoClose}
                  onPress={() => setPromoVisible(false)}
                >
                  <Ionicons name="close" size={18} color={colors.ink} />
                </Pressable>
                <Text style={styles.promoTitle}>Les matins viennent de devenir plus simples</Text>
                <Text style={styles.promoBody}>
                  Découvre tes prochains looks avec notre widget et dis adieu au stress du matin
                </Text>
                <Pressable style={styles.promoButton}>
                  <Text style={styles.promoButtonLabel}>Ajouter un widget</Text>
                </Pressable>
                <View style={styles.widgetPreview}>
                  <Text style={styles.widgetDay}>Lundi</Text>
                  <Text style={styles.widgetDate}>22</Text>
                  <View style={styles.widgetRow}>
                    <MaterialCommunityIcons name="weather-sunny" size={16} color="#F97316" />
                    <Text style={styles.widgetTemp}>H:31°</Text>
                  </View>
                  <Text style={styles.widgetTemp}>L:17°</Text>
                  <View style={styles.widgetItems}>
                    <PhotoVisual image="wardrobe-grey-hoodie" width={34} height={34} fit="contain" style={{ borderRadius: 8 }} />
                    <PhotoVisual image="wardrobe-cream-sneakers" width={34} height={34} fit="contain" style={{ borderRadius: 8 }} />
                  </View>
                </View>
              </View>
            ) : null}

            <MiniMonth
              days={31}
              offset={decOffset}
              thumbs={decThumbs}
              selectedDay={selectedDay}
              onSelectDay={(day) => {
                setSelectedDay(day);
                setOpenDay(day);
              }}
            />
          </View>
        ) : (
          <View style={styles.body}>
            <View style={styles.apercuCard}>
              <Text style={styles.apercuTitle}>
                Mon novembre sur <Text style={styles.apercuLogo}>WHERING</Text>
              </Text>
              <Text style={styles.apercuHandle}>@zaiiira78</Text>
              <MiniMonth days={30} offset={6} thumbs={novThumbs} compact />
            </View>
            <Pressable style={styles.shareButton} onPress={() => setShareOpen(true)}>
              <Ionicons name="paper-plane-outline" size={19} color={colors.surface} />
              <Text style={styles.shareButtonLabel}>Partager</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {tab === 'mois' ? (
        <Pressable style={[styles.shareFab, { bottom: insets.bottom + spacing.md }]} onPress={() => setShareOpen(true)}>
          <Ionicons name="paper-plane-outline" size={18} color={colors.surface} />
          <Text style={styles.shareButtonLabel}>Partager</Text>
        </Pressable>
      ) : null}

      {openDay !== null ? (
        <DaySheet day={openDay} onClose={() => setOpenDay(null)} />
      ) : null}

      {shareOpen ? (
        <ShareSheet colorId={shareColor} onSelectColor={setShareColor} onClose={() => setShareOpen(false)} thumbs={novThumbs} />
      ) : null}

      {eventFormOpen ? <EventFormScreen onClose={() => setEventFormOpen(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgAlt,
  },
  header: {
    backgroundColor: colors.bgAlt,
    paddingHorizontal: spacing.screenPadding,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  calTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: 24,
    color: colors.ink,
  },
  selfieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  selfieLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  headerIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTrack: {
    width: 52,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#D9D9D9',
    padding: 3,
    justifyContent: 'center',
  },
  toggleTrackOn: {
    backgroundColor: colors.primary,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  toggleKnobOn: {
    alignSelf: 'flex-end',
  },
  tabsRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  tabLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
    paddingVertical: spacing.sm,
  },
  tabLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
  },
  tabUnderline: {
    height: 2,
    alignSelf: 'stretch',
    backgroundColor: 'transparent',
  },
  tabUnderlineActive: {
    backgroundColor: colors.ink,
  },
  body: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.lg,
  },
  promo: {
    backgroundColor: colors.lavenderLight,
    borderRadius: radius.card,
    padding: spacing.lg,
    overflow: 'visible',
    marginBottom: spacing.lg,
  },
  promoClose: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  promoTitle: {
    fontFamily: fontFamily.displayRegular,
    fontSize: 24,
    lineHeight: 30,
    color: colors.ink,
    maxWidth: '72%',
  },
  promoBody: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
    maxWidth: '60%',
    marginTop: spacing.sm,
  },
  promoButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  promoButtonLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  widgetPreview: {
    position: 'absolute',
    right: spacing.md,
    top: 44,
    width: 118,
    backgroundColor: colors.surface,
    borderRadius: radius.field,
    padding: spacing.sm,
    transform: [{ rotate: '8deg' }],
    shadowColor: colors.ink,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  widgetDay: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
  },
  widgetDate: {
    fontFamily: fontFamily.displayRegular,
    fontSize: 38,
    color: colors.ink,
  },
  widgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  widgetTemp: {
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.caption,
    color: colors.ink,
  },
  widgetItems: {
    flexDirection: 'row',
    gap: 6,
    marginTop: spacing.xs,
  },
  miniMonth: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  miniCell: {
    width: '13.5%',
    backgroundColor: colors.surface,
    borderRadius: radius.field,
    padding: 6,
  },
  miniCellCompact: {
    height: 52,
  },
  miniCellTall: {
    height: 92,
  },
  miniCellSelected: {
    backgroundColor: colors.primary,
  },
  miniDayNumber: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.caption + 1,
    color: colors.ink,
  },
  miniDayNumberSelected: {
    fontFamily: fontFamily.monoBold,
  },
  apercuCard: {
    backgroundColor: colors.lavenderLight,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  apercuTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
  },
  apercuLogo: {
    fontFamily: fontFamily.uiBold,
    letterSpacing: 1,
  },
  apercuHandle: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.ink,
    borderRadius: radius.button,
    height: 54,
    marginTop: spacing.lg,
  },
  shareButtonLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.surface,
  },
  shareFab: {
    position: 'absolute',
    left: spacing.screenPadding,
    right: spacing.screenPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.ink,
    borderRadius: radius.button,
    height: 54,
    zIndex: 5,
  },
  shareScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
    zIndex: 45,
  },
  shareSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  shareCard: {
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  shareCardTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.body,
    color: colors.ink,
    textAlign: 'center',
  },
  shareCardTitleDark: {
    color: colors.surface,
  },
  shareCardLogo: {
    fontFamily: fontFamily.uiBold,
    letterSpacing: 1,
  },
  shareCardHandle: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: spacing.md,
  },
  shareCardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  shareCardCell: {
    width: '13%',
    height: 34,
    backgroundColor: colors.surface,
    borderRadius: 6,
    padding: 3,
  },
  shareCardCellThumb: {
    alignItems: 'center',
  },
  shareCardDay: {
    fontFamily: fontFamily.monoRegular,
    fontSize: 10,
    color: colors.ink,
  },
  shareColors: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  shareColorOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareColorOuterSelected: {
    borderColor: colors.lavenderStrong,
  },
  shareColorDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },
  shareRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
  },
  shareAction: {
    alignItems: 'center',
    gap: spacing.xs,
    width: 64,
  },
  shareIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sharePlusCircle: {
    backgroundColor: colors.surfaceAlt,
  },
  shareX: {
    fontFamily: fontFamily.uiBold,
    fontSize: 18,
    color: colors.surface,
  },
  shareActionLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 11,
    color: colors.ink,
    textAlign: 'center',
  },
});
