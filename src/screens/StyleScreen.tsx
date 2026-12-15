import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FakeVisual, { type ClothingIconName } from '../components/FakeVisual';
import { FAKE_ITEMS } from '../data/fakeData';
import { colors, fontFamily, fontSize, radius, spacing } from '../theme/tokens';

type StyleTab = 'dress' | 'canvas' | 'moodboard';

const TABS: { key: StyleTab; label: string }[] = [
  { key: 'dress', label: 'Habillez-moi' },
  { key: 'canvas', label: 'Toile' },
  { key: 'moodboard', label: 'Moodboard' },
];

type CanvasItem = {
  id: string;
  icon: ClothingIconName;
  bg: string;
  piece: string;
  rotate: string;
  pinned?: boolean;
};

const DRESS_LAYOUTS: CanvasItem[][] = [
  [
    { id: 'a', icon: 'tshirt-v', bg: '#F2F0EB', piece: 'haut', rotate: '-3deg' },
    { id: 'b', icon: 'hanger', bg: '#F6E8EE', piece: 'robe', rotate: '4deg', pinned: true },
    { id: 'c', icon: 'shoe-sneaker', bg: '#EEF0EA', piece: 'chaussures', rotate: '-6deg', pinned: true },
  ],
  [
    { id: 'a', icon: 'tshirt-v', bg: '#F2F0EB', piece: 'haut', rotate: '5deg' },
    { id: 'b', icon: 'hanger', bg: '#F6E8EE', piece: 'robe', rotate: '-4deg', pinned: true },
    { id: 'c', icon: 'shoe-sneaker', bg: '#EEF0EA', piece: 'chaussures', rotate: '7deg' },
  ],
  [
    { id: 'a', icon: 'tshirt-v', bg: '#F2F0EB', piece: 'haut', rotate: '0deg', pinned: true },
    { id: 'b', icon: 'hanger', bg: '#F6E8EE', piece: 'robe', rotate: '6deg' },
    { id: 'c', icon: 'shoe-sneaker', bg: '#EEF0EA', piece: 'chaussures', rotate: '-3deg', pinned: true },
  ],
];

function DressMeTab() {
  const [layoutIndex, setLayoutIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const items = DRESS_LAYOUTS[layoutIndex];

  return (
    <View style={styles.canvasArea}>
      <Pressable accessibilityLabel="Filtres" style={styles.blackSquareButton}>
        <MaterialCommunityIcons name="tune-variant" size={24} color={colors.surface} />
      </Pressable>
      <Pressable style={styles.savePill}>
        <Text style={styles.savePillLabel}>Sauvegarder</Text>
      </Pressable>

      <View style={styles.dressItems}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            style={[
              styles.dressItem,
              { transform: [{ rotate: item.rotate }] },
              selectedId === item.id && styles.dressItemSelected,
            ]}
            onPress={() => setSelectedId(selectedId === item.id ? null : item.id)}
          >
            <FakeVisual bg={item.bg} icon={item.icon} size={104} iconSize={56} />
            {item.pinned ? (
              <MaterialCommunityIcons name="pin" size={18} color={colors.ink} style={styles.pin} />
            ) : null}
          </Pressable>
        ))}
      </View>

      <View style={styles.dressToolbar}>
        <View style={styles.layoutSwitch}>
          <Ionicons name="grid-outline" size={22} color={colors.ink} />
          <View style={styles.layoutSwitchActive}>
            <Ionicons name="list-outline" size={22} color={colors.ink} />
          </View>
          <Ionicons name="reorder-three-outline" size={22} color={colors.ink} />
        </View>
        <Pressable
          accessibilityLabel="Tenue aléatoire"
          style={styles.diceButton}
          onPress={() => setLayoutIndex((v) => (v + 1) % DRESS_LAYOUTS.length)}
        >
          <MaterialCommunityIcons name="dice-5" size={26} color={colors.surface} />
        </Pressable>
      </View>
    </View>
  );
}

function CanvasTab() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [added, setAdded] = useState<string[]>([]);

  return (
    <View style={styles.canvasArea}>
      <View style={styles.canvasItems}>
        {added.map((id) => {
          const item = FAKE_ITEMS.find((candidate) => candidate.id === id);
          if (!item) return null;
          return <FakeVisual key={id} bg={item.bg} icon={item.icon} size={76} iconSize={40} />;
        })}
      </View>

      <View style={styles.canvasControls}>
        <View style={styles.blackCircleButton}>
          <MaterialCommunityIcons name="undo-variant" size={24} color={colors.surface} />
        </View>
        <Pressable style={styles.canvasSave}>
          <Text style={styles.canvasSaveLabel}>Sauvegarder</Text>
        </Pressable>
        <View style={styles.blackCircleButton}>
          <MaterialCommunityIcons name="redo-variant" size={24} color={colors.surface} />
        </View>
      </View>

      {drawerOpen ? (
        <View style={styles.drawer}>
          <View style={styles.drawerGrid}>
            {FAKE_ITEMS.slice(0, 6).map((item) => (
              <Pressable
                key={item.id}
                onPress={() => setAdded((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]))}
              >
                <FakeVisual bg={item.bg} icon={item.icon} size={84} iconSize={44} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <Pressable style={styles.addBar} onPress={() => setDrawerOpen((v) => !v)}>
        <View style={styles.addBarHandle}>
          <Ionicons name={drawerOpen ? 'chevron-down' : 'chevron-up'} size={20} color={colors.surface} />
        </View>
        <Text style={styles.addBarLabel}>Ajouter des articles</Text>
      </Pressable>
    </View>
  );
}

function MoodboardTab() {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.moodContent}>
      <View style={styles.moodCollage}>
        <FakeVisual bg="#F2D8C9" icon="account-outline" size={128} iconSize={64} style={[styles.moodBlock, { top: 60, left: 0, transform: [{ rotate: '-3deg' }] }]} />
        <FakeVisual bg="#DCE8D8" icon="sunglasses" size={104} iconSize={52} style={[styles.moodBlock, { top: 6, right: 24, transform: [{ rotate: '4deg' }] }]} />
        <FakeVisual bg="#F6E8EE" icon="tshirt-crew" size={116} iconSize={58} style={[styles.moodBlock, { top: 150, left: 90, transform: [{ rotate: '2deg' }] }]} />
        <FakeVisual bg="#ECEEF0" icon="shoe-sneaker" size={92} iconSize={46} style={[styles.moodBlock, { top: 210, right: 0, transform: [{ rotate: '-5deg' }] }]} />
        <View style={[styles.sticker, styles.stickerOrange, { top: 46, left: 18 }]}>
          <Text style={styles.stickerOrangeText}>CELEB INSPO</Text>
        </View>
        <View style={[styles.sticker, styles.stickerLavender, { bottom: 54, right: 30 }]}>
          <Text style={styles.stickerLavenderText}>LISBON GIRLS TRIP</Text>
        </View>
        <MaterialCommunityIcons name="star-four-points" size={20} color="#38BDF8" style={[styles.moodSparkle, { top: 36, left: '42%' }]} />
        <MaterialCommunityIcons name="star-four-points" size={16} color="#C4B5FD" style={[styles.moodSparkle, { top: 44, left: '50%' }]} />
      </View>
      <Text style={styles.moodTitle}>Toute votre inspiration en un seul endroit</Text>
      <Text style={styles.moodBody}>
        Crée un moodboard avec le bouton plus pour épingler tes inspis sur le canvas pendant que tu
        composes un look.
      </Text>
    </ScrollView>
  );
}

export default function StyleScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<StyleTab>('dress');

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xs }]}>
      <Text style={styles.title}>Style</Text>
      <View style={styles.tabsRow}>
        {TABS.map((item) => {
          const isActive = item.key === tab;
          return (
            <Pressable key={item.key} style={styles.tab} onPress={() => setTab(item.key)}>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{item.label}</Text>
              <View style={[styles.tabUnderline, isActive && styles.tabUnderlineActive]} />
            </Pressable>
          );
        })}
      </View>

      {tab === 'dress' ? <DressMeTab /> : tab === 'canvas' ? <CanvasTab /> : <MoodboardTab />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fontFamily.displayRegular,
    fontSize: fontSize.displayLg,
    color: colors.ink,
    textAlign: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  tabLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.textSecondary,
    paddingVertical: spacing.sm,
  },
  tabLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
    color: colors.ink,
  },
  tabUnderline: {
    height: 2,
    alignSelf: 'stretch',
    backgroundColor: 'transparent',
  },
  tabUnderlineActive: {
    backgroundColor: colors.ink,
  },
  canvasArea: {
    flex: 1,
    backgroundColor: colors.surface,
    position: 'relative',
  },
  blackSquareButton: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.screenPadding,
    width: 48,
    height: 48,
    borderRadius: radius.field,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  savePill: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.screenPadding,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: spacing.lg,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  savePillLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  dressItems: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingTop: 70,
  },
  dressItem: {
    borderRadius: radius.field,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
  },
  dressItemSelected: {
    borderColor: colors.primary,
  },
  pin: {
    position: 'absolute',
    top: -8,
    right: -8,
    transform: [{ rotate: '20deg' }],
  },
  dressToolbar: {
    position: 'absolute',
    left: spacing.screenPadding,
    right: spacing.screenPadding,
    bottom: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  layoutSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgAlt,
    borderRadius: radius.pill,
    padding: 6,
    gap: spacing.xs,
  },
  layoutSwitchActive: {
    backgroundColor: colors.lavenderMid,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  diceButton: {
    width: 52,
    height: 52,
    borderRadius: radius.field,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvasItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.screenPadding,
    paddingTop: 90,
  },
  canvasControls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 150,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  blackCircleButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvasSave: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: 28,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvasSaveLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 64,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.screenPadding,
  },
  drawerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  addBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 84,
    height: 64,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBarHandle: {
    position: 'absolute',
    top: -18,
    alignSelf: 'center',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBarLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.sheetTitle,
    color: colors.surface,
    marginTop: spacing.xs,
  },
  moodContent: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: 140,
  },
  moodCollage: {
    height: 340,
    marginTop: spacing.md,
  },
  moodBlock: {
    position: 'absolute',
  },
  moodSparkle: {
    position: 'absolute',
  },
  sticker: {
    position: 'absolute',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    transform: [{ rotate: '-4deg' }],
  },
  stickerOrange: {
    backgroundColor: '#FF7A1A',
  },
  stickerOrangeText: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.micro,
    color: colors.surface,
  },
  stickerLavender: {
    backgroundColor: colors.lavenderMid,
    transform: [{ rotate: '2deg' }],
  },
  stickerLavenderText: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.micro,
    color: colors.ink,
  },
  moodTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  moodBody: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
});
