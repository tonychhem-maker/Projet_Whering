import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from '../components/PhotoVisual';
import SlidingTabs from '../components/SlidingTabs';
import { useAppState } from '../store/appStore';
import { computeWardrobeStats } from '../utils/stats';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

type Props = {
  onBack: () => void;
};

function formatEuro(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const text = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2).replace('.', ',');
  return `€${text}`;
}

function Donut({ pct }: { pct: number }) {
  return (
    <View style={styles.donutWrap}>
      <View style={styles.donutRing} />
      <View style={styles.donutCenter}>
        <Text style={styles.donutValue}>{pct}%</Text>
      </View>
    </View>
  );
}

export default function StatsScreen({ onBack }: Props) {
  const insets = useSafeAreaInsets();
  const state = useAppState();
  const stats = computeWardrobeStats(state);
  const [tab, setTab] = useState<'apercu' | 'deballe'>('apercu');

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.headerRow}>
          <Pressable accessibilityLabel="Retour" style={styles.backButton} onPress={onBack}>
            <Ionicons name="chevron-back" size={26} color={colors.ink} />
          </Pressable>
          <Text style={styles.title}>Mes statistiques</Text>
          <View style={styles.backButton} />
        </View>
        <SlidingTabs
          tabs={[
            { key: 'apercu', label: 'Aperçu' },
            { key: 'deballe', label: 'Déballe' },
          ]}
          activeKey={tab}
          onChange={(key) => setTab(key as 'apercu' | 'deballe')}
          labelStyle={styles.tabLabel}
          activeLabelStyle={styles.tabLabelActive}
          containerStyle={{ marginTop: spacing.sm }}
        />
      </View>

      {tab === 'deballe' ? (
        <View style={styles.body}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Répartition par catégorie</Text>
            {stats.byCategory.map((row) => {
              const pct = stats.items > 0 ? Math.round((row.count / stats.items) * 100) : 0;
              return (
                <View key={row.category} style={styles.barRow}>
                  <View style={styles.barHeader}>
                    <Text style={styles.barLabel}>{row.category}</Text>
                    <Text style={styles.barValue}>
                      {row.count} pièce{row.count > 1 ? 's' : ''} · {formatEuro(row.value)}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Couleurs</Text>
            <View style={styles.pillWrap}>
              {stats.byColor.map((row) => (
                <View key={row.color} style={styles.infoPill}>
                  <Text style={styles.infoPillLabel}>{row.color}</Text>
                  <Text style={styles.infoPillCount}>{row.count}</Text>
                </View>
              ))}
            </View>
            <Text style={[styles.cardTitle, { marginTop: spacing.lg }]}>Saisons</Text>
            <View style={styles.pillWrap}>
              {stats.bySeason.map((row) => (
                <View key={row.season} style={styles.infoPill}>
                  <Text style={styles.infoPillLabel}>{row.season}</Text>
                  <Text style={styles.infoPillCount}>{row.count}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Pièces jamais portées ({stats.neverWorn.length})</Text>
            {stats.neverWorn.length === 0 ? (
              <Text style={styles.mutedText}>Toutes tes pièces ont déjà été portées.</Text>
            ) : (
              stats.neverWorn.map((item) => (
                <View key={item.id} style={styles.smallRow}>
                  <PhotoVisual
                    image={item.image}
                    uri={item.customImageUri}
                    width={40}
                    height={40}
                    fit="contain"
                    style={{ borderRadius: radius.field, backgroundColor: colors.bgAlt }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.smallName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.smallMeta}>{item.category}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      ) : (
        <View style={styles.body}>
          <View style={styles.rowCards}>
            <View style={styles.miniCard}>
              <Text style={styles.miniTitle}>Valeur du dressing</Text>
              <View style={styles.valueRow}>
                <Text style={styles.miniValue}>{formatEuro(stats.totalValue)}</Text>
              </View>
              <Text style={styles.miniCaption}>
                {stats.pricedItems} pièce{stats.pricedItems > 1 ? 's' : ''} valorisée{stats.pricedItems > 1 ? 's' : ''} · moy. {formatEuro(stats.averagePrice)}
              </Text>
            </View>
            <View style={styles.miniCard}>
              <Text style={styles.miniTitle}>Utilisation du dressing</Text>
              <View style={styles.sliderTrack}>
                <View style={[styles.sliderFill, { width: `${stats.utilizationPct}%` }]} />
                <View style={[styles.sliderThumb, { left: `${Math.min(92, stats.utilizationPct)}%` }]} />
              </View>
              <View style={styles.sliderLabels}>
                <Text style={styles.sliderBound}>0%</Text>
                <Text style={styles.miniValueSmall}>{stats.utilizationPct}%</Text>
                <Text style={styles.sliderBound}>100%</Text>
              </View>
            </View>
          </View>

          <View style={styles.donutCard}>
            <Donut pct={stats.utilizationPct} />
            <Text style={styles.donutCaption}>
              {stats.itemsWorn}/{stats.items} pièces portées
            </Text>
          </View>

          <View style={styles.rowCards}>
            <View style={styles.miniCard}>
              <Text style={styles.miniTitle}>Coût par port</Text>
              <Text style={styles.miniValue}>{formatEuro(stats.costPerWear)}</Text>
            </View>
            <View style={styles.miniCard}>
              <Text style={styles.miniTitle}>Ports enregistrés</Text>
              <Text style={styles.miniValue}>{stats.totalWears}</Text>
              <Text style={styles.miniCaption}>ce mois : {stats.wearsThisMonth}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.newHeader}>
              <Text style={styles.cardTitle}>Pièces les plus portées</Text>
              <MaterialCommunityIcons name="fire" size={20} color="#F97316" />
            </View>
            {stats.mostWorn.length === 0 ? (
              <Text style={styles.mutedText}>Aucun port enregistré pour l'instant.</Text>
            ) : (
              stats.mostWorn.map((item, index) => (
                <View key={item.id} style={styles.smallRow}>
                  <Text style={styles.rank}>{index + 1}</Text>
                  <PhotoVisual
                    image={item.image}
                    uri={item.customImageUri}
                    width={44}
                    height={44}
                    fit="contain"
                    style={{ borderRadius: radius.field, backgroundColor: colors.bgAlt }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.smallName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.smallMeta}>
                      {item.category}
                      {item.lastWorn ? ` · dernier port ${item.lastWorn}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.wearCount}>{item.wearCount}×</Text>
                </View>
              ))
            )}
          </View>

          <View style={styles.newCard}>
            <View style={styles.newHeader}>
              <Text style={styles.newTitle}>Nouveaux articles (60 j)</Text>
              <View style={styles.countPill}>
                <Text style={styles.countLabel}>{stats.newItems.count}</Text>
              </View>
            </View>
            {stats.newItems.items.length === 0 ? (
              <Text style={styles.mutedText}>Aucun nouvel article récent.</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.newRow}>
                {stats.newItems.items.slice(0, 8).map((item) => (
                  <PhotoVisual key={item.id} image={item.image} uri={item.customImageUri} width={92} height={92} fit="contain" style={{ borderRadius: radius.field, backgroundColor: colors.bgAlt }} />
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    backgroundColor: colors.lavenderLight,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  tabLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
    paddingVertical: spacing.sm,
  },
  tabLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
  },
  body: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadows.card,
  },
  cardTitle: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  rowCards: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  miniCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    ...shadows.card,
  },
  miniTitle: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
    minHeight: 40,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  miniValue: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  miniValueSmall: {
    fontFamily: fontFamily.uiBold,
    fontSize: 16,
    color: colors.ink,
  },
  miniCaption: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  sliderTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.chartTrack,
    marginTop: spacing.md,
  },
  sliderFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accentOrange,
  },
  sliderThumb: {
    position: 'absolute',
    top: -6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accentOrange,
    borderWidth: 3,
    borderColor: colors.surface,
  },
  sliderLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  sliderBound: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
  },
  donutCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.card,
  },
  donutWrap: {
    width: 130,
    height: 130,
    position: 'relative',
  },
  donutRing: {
    ...StyleSheet.absoluteFill,
    borderRadius: 65,
    borderWidth: 14,
    borderColor: colors.chartTrack,
    borderTopColor: colors.accentOrangeSoft,
    borderRightColor: colors.accentOrangeSoft,
    transform: [{ rotate: '-45deg' }],
  },
  donutCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutValue: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.stat,
    color: colors.ink,
  },
  donutCaption: {
    fontFamily: fontFamily.monoRegular,
    fontSize: 15,
    color: colors.ink,
    marginTop: spacing.md,
  },
  newCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    ...shadows.card,
  },
  newHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  newTitle: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  countPill: {
    backgroundColor: colors.accentOrange,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  countLabel: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.caption,
    color: colors.surface,
  },
  newRow: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingRight: spacing.screenPadding,
  },
  mutedText: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 13,
    color: colors.textSecondary,
    paddingVertical: spacing.xs,
  },
  smallRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 6,
  },
  smallName: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 14,
    color: colors.ink,
  },
  smallMeta: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 1,
  },
  rank: {
    fontFamily: fontFamily.monoBold,
    fontSize: 12,
    color: colors.textSecondary,
    width: 16,
  },
  wearCount: {
    fontFamily: fontFamily.uiBold,
    fontSize: 15,
    color: colors.ink,
  },
  barRow: {
    marginBottom: spacing.sm,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  barLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 13,
    color: colors.ink,
  },
  barValue: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 12,
    color: colors.textSecondary,
  },
  barTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.chartTrack,
    overflow: 'hidden',
  },
  barFill: {
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.lavenderStrong,
  },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.bgAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  infoPillLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 12,
    color: colors.ink,
  },
  infoPillCount: {
    fontFamily: fontFamily.monoBold,
    fontSize: 11,
    color: colors.textSecondary,
  },
});
