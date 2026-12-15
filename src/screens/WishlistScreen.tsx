import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FakeVisual from '../components/FakeVisual';
import { colors, fontFamily, fontSize, spacing } from '../theme/tokens';

type Props = {
  onBack: () => void;
};

const COLLAGE: { icon: 'tshirt-crew' | 'shoe-sneaker' | 'bag-personal' | 'watch' | 'sunglasses' | 'hanger'; bg: string; top: number; left?: string; right?: string; size: number; rotate: string }[] = [
  { icon: 'sunglasses', bg: '#F7ECD8', top: 30, left: '8%', size: 88, rotate: '-8deg' },
  { icon: 'tshirt-crew', bg: '#F3E2E2', top: 0, left: '42%', size: 118, rotate: '3deg' },
  { icon: 'watch', bg: '#ECEEF0', top: 24, right: '4%', size: 84, rotate: '10deg' },
  { icon: 'shoe-sneaker', bg: '#EEF0EA', top: 120, left: '4%', size: 104, rotate: '-5deg' },
  { icon: 'bag-personal', bg: '#F6E8EE', top: 132, right: '8%', size: 100, rotate: '6deg' },
  { icon: 'hanger', bg: '#EDEBF5', top: 206, left: '38%', size: 92, rotate: '-3deg' },
];

export default function WishlistScreen({ onBack }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Retour" style={styles.headerButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Ma liste d’envies</Text>
        <View style={styles.headerButton}>
          <Ionicons name="ellipsis-vertical" size={22} color={colors.ink} />
        </View>
      </View>

      <View style={styles.collage}>
        <MaterialCommunityIcons name="star-four-points" size={22} color="#38BDF8" style={[styles.sparkle, { top: 6, left: '34%' }]} />
        <MaterialCommunityIcons name="star-four-points" size={18} color="#FF8A3D" style={[styles.sparkle, { top: 14, left: '42%' }]} />
        {COLLAGE.map((item, index) => (
          <FakeVisual
            key={index}
            bg={item.bg}
            icon={item.icon}
            size={item.size}
            iconSize={item.size * 0.5}
            style={[
              styles.collageItem,
              { top: item.top, left: item.left, right: item.right, transform: [{ rotate: item.rotate }] },
            ]}
          />
        ))}
        <MaterialCommunityIcons name="star-four-points" size={20} color="#F05CA8" style={[styles.sparkle, { bottom: 10, left: '46%' }]} />
        <MaterialCommunityIcons name="star-four-points" size={16} color="#C4B5FD" style={[styles.sparkle, { bottom: 16, left: '54%' }]} />
      </View>

      <Text style={styles.title}>Vos onglets d’achats en un seul endroit</Text>
      <Text style={styles.body}>
        Créez une liste de souhaits avec des photos ou des liens vers des sites Web ci-dessous, et si
        vous avez envie de partager, qui sait, vos souhaits se réaliseront peut-être…
      </Text>

      <Pressable accessibilityLabel="Ajouter un souhait" style={styles.fabOuter}>
        <View style={styles.fab}>
          <Ionicons name="add" size={34} color={colors.surface} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.screenPadding,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
  },
  collage: {
    height: 320,
    marginTop: spacing.xl,
  },
  collageItem: {
    position: 'absolute',
  },
  sparkle: {
    position: 'absolute',
  },
  title: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  body: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  fabOuter: {
    position: 'absolute',
    zIndex: 5,
    right: spacing.lg,
    bottom: spacing.xxl,
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(36,36,36,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
