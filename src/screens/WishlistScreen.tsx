import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from '../components/PhotoVisual';
import { removeWishlistItem, useAppState } from '../store/appStore';
import { colors, fontFamily, fontSize, radius, spacing } from '../theme/tokens';

type Props = {
  onBack: () => void;
};

const COLLAGE_WIDTH = 220;
const COLLAGE_HEIGHT = 320;

export default function WishlistScreen({ onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { wishlist } = useAppState();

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

      {wishlist.length === 0 ? (
        <>
          <View style={styles.collage}>
            <PhotoVisual
              image="wishlist-leather-bag"
              width={COLLAGE_WIDTH}
              height={COLLAGE_HEIGHT}
              fit="cover"
              style={styles.collagePhoto}
            />
            <MaterialCommunityIcons name="star-four-points" size={22} color="#38BDF8" style={[styles.sparkle, { top: 18, left: '13%' }]} />
            <MaterialCommunityIcons name="star-four-points" size={18} color="#FF8A3D" style={[styles.sparkle, { top: 54, right: '12%' }]} />
            <MaterialCommunityIcons name="star-four-points" size={20} color="#F05CA8" style={[styles.sparkle, { bottom: 62, left: '14%' }]} />
            <MaterialCommunityIcons name="star-four-points" size={16} color="#C4B5FD" style={[styles.sparkle, { bottom: 24, right: '15%' }]} />
          </View>

          <Text style={styles.title}>Vos onglets d’achats en un seul endroit</Text>
          <Text style={styles.body}>
            Créez une liste de souhaits avec des photos ou des liens vers des sites Web ci-dessous, et si
            vous avez envie de partager, qui sait, vos souhaits se réaliseront peut-être…
          </Text>
        </>
      ) : (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {wishlist.map((item) => (
            <View key={item.id} style={styles.wishCard}>
              <PhotoVisual
                image={item.image}
                width={72}
                height={72}
                fit="contain"
                style={{ borderRadius: radius.field }}
              />
              <View style={styles.wishInfo}>
                <Text style={styles.wishName}>{item.name}</Text>
                {item.price ? <Text style={styles.wishPrice}>{item.price}</Text> : null}
                {item.url ? (
                  <Text style={styles.wishUrl} numberOfLines={1}>{item.url}</Text>
                ) : null}
              </View>
              <Pressable
                accessibilityLabel="Retirer de la liste d'envies"
                style={styles.wishRemove}
                onPress={() => removeWishlistItem(item.id)}
              >
                <Ionicons name="close" size={18} color={colors.ink} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}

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
  collagePhoto: {
    alignSelf: 'center',
    borderRadius: 24,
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
  list: {
    marginTop: spacing.lg,
  },
  listContent: {
    gap: spacing.sm,
    paddingBottom: 140,
  },
  wishCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bgAlt,
    borderRadius: radius.card,
    padding: spacing.sm,
  },
  wishInfo: {
    flex: 1,
  },
  wishName: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  wishPrice: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 14,
    color: colors.ink,
    marginTop: 2,
  },
  wishUrl: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  wishRemove: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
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
