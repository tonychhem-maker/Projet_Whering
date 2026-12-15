import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual, { type AppImageKey } from '../components/PhotoVisual';
import { AnimatedMount, useSheetAnimation } from '../components/ScreenTransition';
import { OCCASIONS } from '../data/fakeData';
import { navigateTo, planOutfit, useAppState } from '../store/appStore';
import { fetchWeatherForecast, type WeatherDay } from '../utils/weather';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

const DAYS = [
  { letter: 'L', num: 14 },
  { letter: 'M', num: 15 },
  { letter: 'M', num: 16 },
  { letter: 'J', num: 17 },
  { letter: 'V', num: 18 },
  { letter: 'S', num: 19 },
  { letter: 'D', num: 20 },
];

function OutfitVisual({
  image,
  uri,
  compact = false,
}: {
  image: AppImageKey;
  uri?: string;
  compact?: boolean;
}) {
  const width = compact ? 90 : 196;
  const height = compact ? 132 : 288;
  return (
    <View style={styles.outfitVisual}>
      <PhotoVisual
        image={image}
        uri={uri}
        width={width}
        height={height}
        fit="cover"
        style={{ borderRadius: radius.card }}
      />
    </View>
  );
}

function OccasionSheet({
  cover,
  coverUri,
  onClose,
  onSave,
}: {
  cover: AppImageKey;
  coverUri?: string;
  onClose: () => void;
  onSave: (occasion: string | null) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const { opacity, translateY, close } = useSheetAnimation();
  return (
    <Animated.View style={[styles.scrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[styles.sheet, { paddingTop: spacing.md, paddingBottom: 64 + spacing.xs, opacity, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <Text style={styles.sheetTitle}>Look programmé !</Text>
        <View style={styles.sheetPreview}>
          <OutfitVisual image={cover} uri={coverUri} compact />
        </View>
        <Text style={styles.sheetQuestion}>C’est pour quelle occasion ?</Text>
        <View style={styles.chipsWrap}>
          <View style={styles.addOccasionButton}>
            <Ionicons name="add" size={22} color={colors.surface} />
          </View>
          {OCCASIONS.map((occasion) => {
            const isSelected = occasion === selected;
            return (
              <Pressable
                key={occasion}
                style={[styles.occasionChip, isSelected && styles.occasionChipSelected]}
                onPress={() => setSelected(isSelected ? null : occasion)}
              >
                <Text style={[styles.occasionLabel, isSelected && styles.occasionLabelSelected]}>{occasion}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.sheetButtons}>
          <Pressable style={styles.rejectButton} onPress={() => close(onClose)}>
            <Text style={styles.rejectLabel}>Rejeter</Text>
          </Pressable>
          <Pressable style={styles.saveButton} onPress={() => close(() => onSave(selected))}>
            <Text style={styles.saveLabel}>Sauvegarder</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

export default function AgendaScreen({ onOpenCalendar }: { onOpenCalendar: () => void }) {
  const insets = useSafeAreaInsets();
  const appState = useAppState();
  const outfits = appState.outfits;
  const looksRef = useRef<any>(null);
  const [selectedDay, setSelectedDay] = useState(15);
  const [lookFilter, setLookFilter] = useState('Lookbooks');
  const [lookFilterOpen, setLookFilterOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [sheetOutfitId, setSheetOutfitId] = useState<string | null>(null);
  const [focusedOutfitId, setFocusedOutfitId] = useState<string | null>(null);
  const [showSuggestion, setShowSuggestion] = useState(true);
  const profileCity = appState.profile.city;
  const [todayWeather, setTodayWeather] = useState<{ city: string; day: WeatherDay } | null>(null);
  const selectedDate = `2026-12-${String(selectedDay).padStart(2, '0')}`;
  const plannedOutfitId = appState.plans.find((plan) => plan.date === selectedDate)?.outfitId;
  const sheetOutfit = outfits.find((outfit) => outfit.id === sheetOutfitId) ?? null;

  useEffect(() => {
    if (!profileCity) {
      setTodayWeather(null);
      return undefined;
    }
    let cancelled = false;
    fetchWeatherForecast(profileCity)
      .then((forecast) => {
        if (!cancelled && forecast.daily.length > 0) {
          setTodayWeather({ city: forecast.destination, day: forecast.daily[0] });
        }
      })
      .catch(() => {
        if (!cancelled) setTodayWeather(null);
      });
    return () => {
      cancelled = true;
    };
  }, [profileCity]);

  useEffect(() => {
    const focus = appState.navigation.agendaFocus;
    if (!focus) return undefined;
    const index = outfits.findIndex((outfit) => outfit.id === focus.outfitId);
    if (index < 0) return undefined;
    setFocusedOutfitId(focus.outfitId);
    const scrollTimer = setTimeout(() => {
      try {
        looksRef.current?.scrollTo({ x: index * 316, animated: true });
      } catch {
        // list not mounted
      }
    }, 80);
    const clearTimer = setTimeout(() => setFocusedOutfitId(null), 3000);
    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
    // Only react when the focus request changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appState.navigation.agendaFocus?.nonce]);

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.sm }]}
      >
        {/* Top row */}
        <View style={styles.topRow}>
          <Pressable style={styles.locationPill} onPress={() => navigateTo('profile')}>
            <Text style={styles.locationLabel}>{profileCity || "Définir l'emplacement"}</Text>
          </Pressable>
          <Pressable accessibilityLabel="Calendrier" style={styles.topIconButton} onPress={onOpenCalendar}>
            <Ionicons name="calendar-outline" size={22} color={colors.ink} />
          </Pressable>
          <View style={styles.creditPill}>
            <Ionicons name="flash" size={16} color={colors.ink} />
            <Text style={styles.creditLabel}>0</Text>
          </View>
        </View>

        {/* Week strip */}
        <View style={styles.week}>
          <View style={styles.weekRow}>
            {DAYS.map((day) => (
              <Text key={`l-${day.num}`} style={styles.dayLetter}>{day.letter}</Text>
            ))}
          </View>
          <View style={styles.weekRow}>
            {DAYS.map((day) => {
              const isSelected = day.num === selectedDay;
              return (
                <Pressable
                  key={`n-${day.num}`}
                  style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                  onPress={() => setSelectedDay(day.num)}
                >
                  <Text style={[styles.dayNumber, isSelected && styles.dayNumberSelected]}>{day.num}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.weekRow}>
            {DAYS.map((day) => (
              <View key={`d-${day.num}`} style={styles.dot} />
            ))}
          </View>
        </View>

        {/* Weather banner */}
        <Pressable style={styles.infoBanner} onPress={() => navigateTo('profile')}>
          <View style={styles.infoIcon}>
            {todayWeather ? (
              <MaterialCommunityIcons name="weather-partly-cloudy" size={16} color={colors.surface} />
            ) : (
              <Text style={styles.infoIconText}>i</Text>
            )}
          </View>
          <Text style={styles.infoText}>
            {todayWeather
              ? `${todayWeather.city} · ${Math.round(todayWeather.day.tmin)}–${Math.round(todayWeather.day.tmax)}°C · ${todayWeather.day.condition}`
              : profileCity
                ? `Météo indisponible pour ${profileCity} · configure ton style profile`
                : 'Définis ta ville dans ton style profile pour des looks météo-ready'}
          </Text>
        </Pressable>

        <Text style={styles.sectionTitle}>Tes looks</Text>

        {/* Look filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.lookFilters}>
          <View style={styles.outlineChip}>
            <Text style={styles.outlineChipLabel}>Favoris</Text>
          </View>
          <Pressable
            accessibilityLabel="Choisir le filtre des looks"
            style={styles.outlineChip}
            onPress={() => setLookFilterOpen((v) => !v)}
          >
            <Text style={styles.outlineChipLabel}>{lookFilter}</Text>
            <Ionicons name={lookFilterOpen ? 'chevron-up' : 'chevron-down'} size={15} color={colors.ink} />
          </Pressable>
          <View style={styles.outlineChip}>
            <Text style={styles.outlineChipLabel}>Le plus populaire</Text>
          </View>
        </ScrollView>

        {lookFilterOpen ? (
          <AnimatedMount style={styles.dropdownPanel} translateFrom={6}>
            {['Favoris', 'Lookbooks', 'Le plus populaire'].map((option) => (
              <Pressable
                key={option}
                style={styles.dropdownRow}
                onPress={() => {
                  setLookFilter(option);
                  setLookFilterOpen(false);
                }}
              >
                <Text style={styles.dropdownRowLabel}>{option}</Text>
                {option === lookFilter ? (
                  <Ionicons name="checkmark" size={18} color={colors.ink} />
                ) : (
                  <View style={{ width: 18 }} />
                )}
              </Pressable>
            ))}
          </AnimatedMount>
        ) : null}

        {/* Look cards */}
        <ScrollView ref={looksRef} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.looksRow}>
          {outfits.map((outfit) => (
            <View key={outfit.id} style={[styles.lookCard, focusedOutfitId === outfit.id && styles.lookCardHighlighted]}>
              <OutfitVisual image={outfit.cover} uri={outfit.coverUri} />
              <Text style={styles.lookName} numberOfLines={1}>{outfit.name}</Text>
              <View style={styles.lookActions}>
                <Ionicons name="pencil-outline" size={22} color={colors.ink} />
                <MaterialCommunityIcons name="content-copy" size={22} color={colors.ink} />
                <Pressable onPress={() => setLiked((v) => !v)}>
                  <Ionicons name="heart" size={23} color={liked ? colors.ink : colors.textSecondary} />
                </Pressable>
                <Pressable style={styles.programButton} onPress={() => setSheetOutfitId(outfit.id)}>
                  <Text style={styles.programLabel}>
                    {plannedOutfitId === outfit.id ? 'Programmé ✓' : 'Programmer'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Non-AI suggestion */}
        {showSuggestion ? (
          <View style={styles.suggestionCard}>
            <Text style={styles.betaLabel}>Bêta</Text>
            <MaterialCommunityIcons name="star-four-points" size={64} color={colors.lavenderStrong} style={styles.suggestionIcon} />
            <Text style={styles.suggestionTitle}>Tenues sélectionnées{'\n'}sans IA</Text>
            <Text style={styles.suggestionBody}>
              Envie de découvrir de nouveaux looks ? Créés avec une logique de style et adaptés à la
              météo. Sinon, on te montre juste tes looks existants.
            </Text>
            <Pressable style={styles.suggestionButton} onPress={() => setShowSuggestion(false)}>
              <Text style={styles.suggestionButtonLabel}>Voir de nouveaux looks</Text>
            </Pressable>
            <Pressable onPress={() => setShowSuggestion(false)}>
              <Text style={styles.suggestionDismiss}>Non merci</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      {sheetOutfit ? (
        <OccasionSheet
          cover={sheetOutfit.cover}
          coverUri={sheetOutfit.coverUri}
          onClose={() => setSheetOutfitId(null)}
          onSave={(occasion) => {
            planOutfit(selectedDate, sheetOutfit.id, occasion ?? undefined);
            setSheetOutfitId(null);
          }}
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
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: 120,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  locationPill: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    ...shadows.card,
  },
  locationLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  topIconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    height: 36,
    ...shadows.card,
  },
  creditLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 14,
    color: colors.ink,
  },
  week: {
    marginTop: spacing.md,
  },
  weekRow: {
    flexDirection: 'row',
  },
  dayLetter: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamily.uiRegular,
    fontSize: 13,
    color: colors.ink,
  },
  dayCell: {
    flex: 1,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.field,
    marginHorizontal: 2,
    marginTop: spacing.xs,
  },
  dayCellSelected: {
    backgroundColor: colors.primary,
  },
  dayNumber: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 17,
    color: colors.ink,
  },
  dayNumberSelected: {
    fontFamily: fontFamily.uiBold,
  },
  dot: {
    flex: 1,
    alignSelf: 'center',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D9D9D9',
    marginTop: 6,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.infoBg,
    borderRadius: 16,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  infoIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIconText: {
    fontFamily: fontFamily.uiBold,
    fontSize: 13,
    color: colors.surface,
  },
  infoText: {
    flex: 1,
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  sectionTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.ink,
    marginTop: spacing.xl,
  },
  lookFilters: {
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingRight: spacing.screenPadding,
  },
  dropdownPanel: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xs,
    marginTop: spacing.sm,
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
  outlineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 42,
  },
  outlineChipLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
  },
  looksRow: {
    gap: spacing.md,
    marginTop: spacing.md,
    paddingRight: spacing.screenPadding,
  },
  lookCard: {
    width: 300,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    ...shadows.card,
  },
  lookCardHighlighted: {
    borderWidth: 2,
    borderColor: colors.primary,
    padding: spacing.md - 2,
  },
  outfitVisual: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  lookName: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  lookActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  programButton: {
    marginLeft: 'auto',
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  programLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  suggestionCard: {
    backgroundColor: '#F3F3F3',
    borderRadius: radius.card,
    padding: spacing.xl,
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  betaLabel: {
    alignSelf: 'flex-end',
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.micro,
    color: colors.textSecondary,
  },
  suggestionIcon: {
    marginTop: spacing.xs,
  },
  suggestionTitle: {
    fontFamily: fontFamily.displayRegular,
    fontSize: 28,
    lineHeight: 35,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  suggestionBody: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  suggestionButton: {
    alignSelf: 'stretch',
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  suggestionButtonLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  suggestionDismiss: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
    marginTop: spacing.md,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
    zIndex: 20,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  sheetTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
  },
  sheetPreview: {
    alignSelf: 'center',
    backgroundColor: colors.bgAlt,
    borderRadius: radius.card,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  sheetQuestion: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
    marginTop: spacing.md,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  addOccasionButton: {
    width: 52,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  occasionChip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  occasionChipSelected: {
    backgroundColor: colors.ink,
  },
  occasionLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  occasionLabelSelected: {
    color: colors.surface,
    fontFamily: fontFamily.uiSemiBold,
  },
  sheetButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  rejectButton: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.button,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  saveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
});
