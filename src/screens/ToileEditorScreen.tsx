import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from '../components/PhotoVisual';
import { AnimatedMount } from '../components/ScreenTransition';
import { createOutfit, useAppState, type WardrobeItem } from '../store/appStore';
import { colors, fontFamily, fontSize, radius, spacing } from '../theme/tokens';

type Props = {
  onClose: () => void;
};

type PlacedItem = {
  uid: string;
  item: WardrobeItem;
  rotate: string;
};

const ROTATIONS = ['-4deg', '3deg', '-2deg', '5deg', '-6deg', '2deg'];

export default function ToileEditorScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { items } = useAppState();
  const [placed, setPlaced] = useState<PlacedItem[]>([]);
  const [redoStack, setRedoStack] = useState<PlacedItem[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const addItem = (item: WardrobeItem) => {
    const entry: PlacedItem = {
      uid: `${item.id}-${Date.now()}-${placed.length}`,
      item,
      rotate: ROTATIONS[placed.length % ROTATIONS.length],
    };
    setPlaced((prev) => [...prev, entry]);
    setRedoStack([]);
    setSelectedUid(entry.uid);
  };

  const undo = () => {
    if (placed.length === 0) return;
    const last = placed[placed.length - 1];
    setPlaced((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, last]);
    if (selectedUid === last.uid) setSelectedUid(null);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setPlaced((prev) => [...prev, next]);
    setSelectedUid(next.uid);
  };

  const deleteSelected = () => {
    if (!selectedUid) return;
    setPlaced((prev) => prev.filter((p) => p.uid !== selectedUid));
    setRedoStack([]);
    setSelectedUid(null);
  };

  const save = () => {
    if (placed.length === 0) return;
    const itemIds = Array.from(new Set(placed.map((entry) => entry.item.id)));
    createOutfit({
      name: `Tenue toile ${itemIds.length}`,
      itemIds,
      cover: placed[0].item.image,
      coverUri: placed[0].item.customImageUri,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Fermer" style={styles.headerButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.title}>Toile de tenue</Text>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.canvas}>
        {placed.map((entry, index) => {
          const left = `${14 + (index % 3) * 26}%` as const;
          const top = 24 + index * 104;
          const isSelected = entry.uid === selectedUid;
          return (
            <Pressable
              key={entry.uid}
              style={[
                styles.placedItem,
                { left, top, transform: [{ rotate: entry.rotate }] },
                isSelected && styles.placedItemSelected,
              ]}
              onPress={() => setSelectedUid(isSelected ? null : entry.uid)}
            >
              <PhotoVisual image={entry.item.image} uri={entry.item.customImageUri} width={96} height={96} fit="contain" style={{ borderRadius: radius.field }} />
            </Pressable>
          );
        })}

        {selectedUid ? (
          <Pressable accessibilityLabel="Supprimer l’article" style={styles.deleteButton} onPress={deleteSelected}>
            <Ionicons name="trash-outline" size={22} color={colors.surface} />
          </Pressable>
        ) : null}

        <View style={styles.controls}>
          <Pressable
            accessibilityLabel="Annuler"
            style={[styles.circleButton, placed.length === 0 && styles.circleButtonDisabled]}
            onPress={undo}
          >
            <MaterialCommunityIcons name="undo-variant" size={24} color={colors.surface} />
          </Pressable>
          <Pressable style={styles.saveButton} onPress={save}>
            <Text style={styles.saveLabel}>{saved ? 'Enregistré ✓' : 'Sauvegarder'}</Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Rétablir"
            style={[styles.circleButton, redoStack.length === 0 && styles.circleButtonDisabled]}
            onPress={redo}
          >
            <MaterialCommunityIcons name="redo-variant" size={24} color={colors.surface} />
          </Pressable>
        </View>

        {drawerOpen ? (
          <AnimatedMount style={styles.drawer} translateFrom={10}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.drawerRow}>
              {items.map((item) => (
                <Pressable key={item.id} style={styles.drawerTile} onPress={() => addItem(item)}>
                  <PhotoVisual image={item.image} uri={item.customImageUri} width={76} height={76} fit="contain" style={{ borderRadius: radius.field }} />
                  <Text style={styles.drawerTileLabel} numberOfLines={1}>{item.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </AnimatedMount>
        ) : null}

        <Pressable style={styles.addBar} onPress={() => setDrawerOpen((v) => !v)}>
          <View style={styles.addBarHandle}>
            <Ionicons name={drawerOpen ? 'chevron-down' : 'chevron-up'} size={20} color={colors.surface} />
          </View>
          <Text style={styles.addBarLabel}>Ajouter des articles</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.heading,
    color: colors.ink,
    textAlign: 'center',
  },
  canvas: {
    flex: 1,
    position: 'relative',
    backgroundColor: colors.surface,
  },
  placedItem: {
    position: 'absolute',
    borderRadius: radius.field,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
  },
  placedItemSelected: {
    borderColor: colors.primary,
  },
  deleteButton: {
    position: 'absolute',
    right: spacing.screenPadding,
    bottom: 230,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  circleButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleButtonDisabled: {
    opacity: 0.45,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: 28,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 64,
    backgroundColor: colors.surfaceAlt,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.md,
  },
  drawerRow: {
    gap: spacing.md,
    paddingHorizontal: spacing.screenPadding,
  },
  drawerTile: {
    width: 84,
    alignItems: 'center',
    gap: spacing.xs,
  },
  drawerTileLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 11,
    color: colors.ink,
    textAlign: 'center',
  },
  addBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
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
});
