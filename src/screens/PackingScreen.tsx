import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from '../components/PhotoVisual';
import {
  addPackingList,
  deletePackingList,
  togglePackingItem,
  useAppState,
} from '../store/appStore';
import { buildPackingSuggestion } from '../utils/packing';
import { addDaysKey, fetchWeatherForecast, todayKey } from '../utils/weather';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

function daysBetween(startDate: string, endDate: string): number {
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  const start = new Date(sy, sm - 1, sd).getTime();
  const end = new Date(ey, em - 1, ed).getTime();
  return Math.max(1, Math.round((end - start) / 86400000) + 1);
}

export default function PackingScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { items, packingLists, profile } = useAppState();
  const [destination, setDestination] = useState(profile.city || '');
  const [startDate, setStartDate] = useState(todayKey());
  const [endDate, setEndDate] = useState(addDaysKey(todayKey(), 4));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [justCreated, setJustCreated] = useState<string | null>(null);

  const handleGenerate = async () => {
    const dest = destination.trim();
    if (!dest) {
      setError('Enter a destination first.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      setError('Dates must use YYYY-MM-DD.');
      return;
    }
    if (endDate < startDate) {
      setError('End date must be after start date.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const forecast = await fetchWeatherForecast(dest, startDate, endDate);
      const days = daysBetween(startDate, endDate);
      const itemIds = buildPackingSuggestion(items, forecast, days);
      const list = addPackingList({
        destination: forecast.destination,
        startDate,
        endDate,
        weatherSummary: forecast.summary,
        itemIds,
      });
      setJustCreated(list.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not build the packing list.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Back" style={styles.backButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.title}>Packing assistant</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.builderCard}>
          <Text style={styles.builderTitle}>New trip</Text>
          <Text style={styles.builderSub}>
            Weather-based packing list built from your wardrobe.
          </Text>
          <Text style={styles.fieldLabel}>Destination</Text>
          <TextInput
            value={destination}
            onChangeText={setDestination}
            placeholder="ex. Lisbon"
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
          />
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Start date</Text>
              <TextInput
                value={startDate}
                onChangeText={setStartDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textSecondary}
                style={styles.input}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>End date</Text>
              <TextInput
                value={endDate}
                onChangeText={setEndDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textSecondary}
                style={styles.input}
              />
            </View>
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <Pressable
            accessibilityLabel="Build packing list with weather"
            style={styles.generateButton}
            onPress={handleGenerate}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.ink} />
            ) : (
              <>
                <Ionicons name="partly-sunny-outline" size={18} color={colors.ink} />
                <Text style={styles.generateLabel}>Build with weather</Text>
              </>
            )}
          </Pressable>
        </View>

        {packingLists.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="bag-handle-outline" size={32} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>No packing list yet</Text>
            <Text style={styles.emptyBody}>
              Pick a destination and dates above, or ask the AI stylist in Free Chat to prepare your suitcase.
            </Text>
          </View>
        ) : (
          packingLists.map((list) => {
            const entries = list.items
              .map((entry) => ({ entry, item: items.find((item) => item.id === entry.itemId) }))
              .filter((row): row is { entry: typeof list.items[number]; item: NonNullable<typeof row.item> } => Boolean(row.item));
            const packedCount = entries.filter((row) => row.entry.packed).length;
            const isNew = list.id === justCreated;
            return (
              <View key={list.id} style={[styles.listCard, isNew && styles.listCardNew]}>
                <View style={styles.listHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listDestination}>{list.destination}</Text>
                    <Text style={styles.listDates}>
                      {list.startDate} → {list.endDate} · {packedCount}/{entries.length} packed
                    </Text>
                    {list.weatherSummary ? (
                      <View style={styles.weatherRow}>
                        <Ionicons name="partly-sunny-outline" size={14} color={colors.ink} />
                        <Text style={styles.weatherText}>{list.weatherSummary}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Pressable
                    accessibilityLabel={`Delete packing list ${list.destination}`}
                    style={styles.deleteButton}
                    onPress={() => deletePackingList(list.id)}
                  >
                    <Ionicons name="trash-outline" size={19} color={colors.ink} />
                  </Pressable>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${entries.length > 0 ? Math.round((packedCount / entries.length) * 100) : 0}%` },
                    ]}
                  />
                </View>
                {entries.map(({ entry, item }) => (
                  <Pressable
                    key={item.id}
                    accessibilityLabel={`${entry.packed ? 'Unpack' : 'Pack'} ${item.name}`}
                    style={styles.itemRow}
                    onPress={() => togglePackingItem(list.id, item.id)}
                  >
                    <Ionicons
                      name={entry.packed ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={entry.packed ? colors.ink : colors.textSecondary}
                    />
                    <PhotoVisual
                      image={item.image}
                      uri={item.customImageUri}
                      width={46}
                      height={46}
                      fit="contain"
                      style={{ borderRadius: radius.field, backgroundColor: colors.bgAlt }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, entry.packed && styles.itemNamePacked]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.itemMeta} numberOfLines={1}>
                        {[item.category, item.color, item.season].filter(Boolean).join(' · ')}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            );
          })
        )}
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
    gap: spacing.md,
  },
  builderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  builderTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: 17,
    color: colors.ink,
  },
  builderSub: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.xs,
  },
  fieldLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 10,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.field,
    paddingHorizontal: spacing.sm,
    height: 42,
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    color: colors.ink,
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
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    height: 46,
    marginTop: spacing.md,
  },
  generateLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  emptyTitle: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 16,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  emptyBody: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  listCardNew: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  listDestination: {
    fontFamily: fontFamily.uiBold,
    fontSize: 17,
    color: colors.ink,
  },
  listDates: {
    fontFamily: fontFamily.monoRegular,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  weatherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  weatherText: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 12,
    color: colors.ink,
    flex: 1,
  },
  deleteButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.bgAlt,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.chartTrack,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  itemName: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 14,
    color: colors.ink,
  },
  itemNamePacked: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  itemMeta: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
});
