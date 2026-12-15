import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontFamily, fontSize, spacing } from '../theme/tokens';

type Props = {
  title: string;
  /** Optional underline tabs (used by the Style skeleton: Dress Me / Canvas / AI Stylist). */
  tabs?: string[];
  initialTab?: string;
};

/** Skeleton placeholder: real screen content arrives in the next steps. */
export default function PlaceholderScreen({ title, tabs, initialTab }: Props) {
  const [activeTab, setActiveTab] = useState<string | undefined>(
    initialTab ?? tabs?.[tabs.length - 1],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {tabs ? (
        <View style={styles.tabsRow}>
          {tabs.map((tab) => {
            const isActive = tab === activeTab;
            return (
              <Pressable key={tab} style={styles.tab} onPress={() => setActiveTab(tab)}>
                <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{tab}</Text>
                <View style={[styles.tabUnderline, isActive && styles.tabUnderlineActive]} />
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.body}>
        <Text style={styles.caption}>SKELETON — NEXT STEP</Text>
        <Text style={styles.text}>
          {activeTab ? `${activeTab} screen will be built in the next step.` : 'This screen will be built in the next step.'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.xxl * 2,
  },
  title: {
    fontFamily: fontFamily.displayRegular,
    fontSize: fontSize.displayLg,
    lineHeight: fontSize.displayLg * 1.15,
    color: colors.ink,
    textAlign: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    marginTop: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  tabLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.sheetTitle,
    color: colors.textSecondary,
  },
  tabLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
    color: colors.ink,
  },
  tabUnderline: {
    height: 2,
    alignSelf: 'stretch',
    marginTop: spacing.sm,
    backgroundColor: 'transparent',
  },
  tabUnderlineActive: {
    backgroundColor: colors.ink,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingBottom: 120,
  },
  caption: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.micro,
    letterSpacing: 1.4,
    color: colors.textSecondary,
  },
  text: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
