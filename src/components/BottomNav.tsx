import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fontFamily, sizes, spacing } from '../theme/tokens';

export type TabKey = 'community' | 'agenda' | 'style' | 'wardrobe';

type TabDef = {
  key: TabKey;
  label: string;
};

const TABS: TabDef[] = [
  { key: 'community', label: 'Community' },
  { key: 'agenda', label: 'Agenda' },
  { key: 'style', label: 'Style' },
  { key: 'wardrobe', label: 'Wardrobe' },
];

type Props = {
  active: TabKey;
  menuOpen: boolean;
  onTabPress: (tab: TabKey) => void;
  onMenuToggle: () => void;
};

function TabIcon({ tab, active }: { tab: TabKey; active: boolean }) {
  const color = active ? colors.ink : colors.textSecondary;
  const size = 25;
  switch (tab) {
    case 'community':
      return <Ionicons name={active ? 'globe' : 'globe-outline'} size={size} color={color} />;
    case 'agenda':
      return <Ionicons name={active ? 'calendar' : 'calendar-outline'} size={size} color={color} />;
    case 'style':
      return (
        <MaterialCommunityIcons
          name={active ? 'star-four-points' : 'star-four-points-outline'}
          size={size}
          color={color}
        />
      );
    case 'wardrobe':
      return (
        <MaterialCommunityIcons
          name={active ? 'wardrobe' : 'wardrobe-outline'}
          size={size}
          color={color}
        />
      );
  }
}

export default function BottomNav({ active, menuOpen, onTabPress, onMenuToggle }: Props) {
  const insets = useSafeAreaInsets();

  const renderTab = (tab: TabDef) => {
    const isActive = active === tab.key && !menuOpen;
    return (
      <Pressable
        key={tab.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={tab.label}
        style={styles.tab}
        onPress={() => onTabPress(tab.key)}
      >
        <TabIcon tab={tab.key} active={isActive} />
        {isActive ? <Text style={styles.label}>{tab.label}</Text> : null}
      </Pressable>
    );
  };

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
      <View style={styles.row}>
        {renderTab(TABS[0])}
        {renderTab(TABS[1])}
        <View style={styles.tab} />
        {renderTab(TABS[2])}
        {renderTab(TABS[3])}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={menuOpen ? 'Close menu' : 'Create'}
        style={[styles.centralButton, menuOpen && styles.centralButtonOpen]}
        onPress={onMenuToggle}
      >
        <Ionicons name={menuOpen ? 'close' : 'add'} size={32} color={colors.surface} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    height: 64,
    paddingTop: spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 2,
    minHeight: sizes.minTouchTarget,
  },
  label: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 11,
    color: colors.ink,
  },
  centralButton: {
    position: 'absolute',
    left: '50%',
    marginLeft: -sizes.centralButton / 2,
    top: -22,
    width: sizes.centralButton,
    height: sizes.centralButton,
    borderRadius: sizes.centralButton / 2,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.ink,
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  centralButtonOpen: {
    backgroundColor: colors.inkSoft,
  },
});
