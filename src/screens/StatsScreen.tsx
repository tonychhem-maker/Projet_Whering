import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FakeVisual from '../components/FakeVisual';
import { FAKE_ITEMS } from '../data/fakeData';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from '../theme/tokens';

type Props = {
  onBack: () => void;
};

function Donut() {
  return (
    <View style={styles.donutWrap}>
      <View style={styles.donutRing} />
      <View style={styles.donutCenter}>
        <Text style={styles.donutValue}>50%</Text>
      </View>
    </View>
  );
}

export default function StatsScreen({ onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'apercu' | 'deballe'>('apercu');
  const [promoVisible, setPromoVisible] = useState(true);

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
        <View style={styles.tabsRow}>
          <Pressable style={styles.tab} onPress={() => setTab('apercu')}>
            <Text style={[styles.tabLabel, tab === 'apercu' && styles.tabLabelActive]}>Aperçu</Text>
            <View style={[styles.tabUnderline, tab === 'apercu' && styles.tabUnderlineActive]} />
          </Pressable>
          <Pressable style={styles.tab} onPress={() => setTab('deballe')}>
            <Text style={[styles.tabLabel, tab === 'deballe' && styles.tabLabelActive]}>Déballé</Text>
            <View style={[styles.tabUnderline, tab === 'deballe' && styles.tabUnderlineActive]} />
          </Pressable>
        </View>
      </View>

      {tab === 'deballe' ? (
        <View style={styles.body}>
          <Text style={styles.year}>2026</Text>
          <View style={styles.editionCardShort}>
            <Text style={styles.editionTitle}>Édition 1</Text>
            <Text style={styles.editionRange}>OCT. - DÉC.</Text>
            <View style={styles.viewButton}>
              <Text style={styles.viewLabel}>Vue</Text>
            </View>
          </View>
          <View style={styles.editionCard}>
            <View>
              <Text style={styles.editionTitle}>Édition Annuelle</Text>
              <Text style={styles.editionRange}>JANV. - DÉC.</Text>
            </View>
            <View style={styles.viewButton}>
              <Text style={styles.viewLabel}>Vue</Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.body}>
          {promoVisible ? (
            <View style={styles.promo}>
              <Pressable
                accessibilityLabel="Masquer la promo"
                style={styles.promoClose}
                onPress={() => setPromoVisible(false)}
              >
                <Ionicons name="close" size={20} color={colors.surface} />
              </Pressable>
              <View style={styles.promoIconTile}>
                <MaterialCommunityIcons name="chart-pie" size={26} color="#F97316" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.promoTitle}>Unpacked est de retour</Text>
                <Text style={styles.promoBody}>
                  Découvre ce qui a changé dans ta garde-robe cette saison, et ce qui est resté pareil.
                </Text>
              </View>
              <Pressable style={styles.promoButton} onPress={() => setTab('deballe')}>
                <Text style={styles.promoButtonLabel}>Jette un œil</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.rowCards}>
            <View style={styles.miniCard}>
              <Text style={styles.miniTitle}>Valeur du dressing</Text>
              <View style={styles.valueRow}>
                <Text style={styles.miniValue}>€0</Text>
                <View style={styles.chevronCircle}>
                  <Ionicons name="chevron-down" size={16} color={colors.ink} />
                </View>
              </View>
            </View>
            <View style={styles.miniCard}>
              <Text style={styles.miniTitle}>Utilisation du dressing</Text>
              <View style={styles.sliderTrack}>
                <View style={styles.sliderFill} />
                <View style={styles.sliderThumb} />
              </View>
              <View style={styles.sliderLabels}>
                <Text style={styles.sliderBound}>0%</Text>
                <Text style={styles.miniValue}>60%</Text>
                <Text style={styles.sliderBound}>100%</Text>
              </View>
            </View>
          </View>

          <View style={styles.donutCard}>
            <Donut />
            <Text style={styles.donutCaption}>3/6 Tenues portées</Text>
          </View>

          <View style={styles.newCard}>
            <View style={styles.newHeader}>
              <Text style={styles.newTitle}>Nouveaux articles</Text>
              <View style={styles.countPill}>
                <Text style={styles.countLabel}>30</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.newRow}>
              {FAKE_ITEMS.slice(0, 5).map((item) => (
                <FakeVisual key={item.id} bg={item.bg} icon={item.icon} size={92} iconSize={46} />
              ))}
            </ScrollView>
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
  tabsRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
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
    gap: spacing.md,
  },
  year: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.heading,
    color: colors.ink,
  },
  editionCardShort: {
    width: '58%',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadows.card,
  },
  editionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadows.card,
  },
  editionTitle: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  editionRange: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.caption,
    letterSpacing: 1,
    color: colors.textSecondary,
    marginTop: 4,
  },
  viewButton: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.button,
    paddingHorizontal: spacing.lg,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  viewLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
  },
  promo: {
    backgroundColor: colors.ink,
    borderRadius: radius.card,
    padding: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: spacing.md,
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
  promoIconTile: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.lavenderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.body,
    color: colors.surface,
  },
  promoBody: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.surface,
    marginTop: spacing.xs,
  },
  promoButton: {
    alignSelf: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: spacing.xl,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 68,
  },
  promoButtonLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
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
    marginTop: spacing.sm,
  },
  chevronCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniValue: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.ink,
  },
  sliderTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.chartTrack,
    marginTop: spacing.md,
  },
  sliderFill: {
    width: '60%',
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accentOrange,
  },
  sliderThumb: {
    position: 'absolute',
    left: '55%',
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
    gap: spacing.sm,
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
    marginTop: spacing.md,
    paddingRight: spacing.screenPadding,
  },
});
