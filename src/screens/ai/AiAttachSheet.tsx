import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { addAiCredits, addWardrobeItem, consumeAiCredit, useAppState } from '../../store/appStore';
import type { ChatAttachment } from '../../ai/types';
import { analyzeClothingImage } from '../../ai/client';
import { localDateKey } from '../../utils/weather';
import PhotoVisual from '../../components/PhotoVisual';
import { useSheetAnimation } from '../../components/ScreenTransition';
import { pickImage, type PickedImage } from '../../utils/imagePicker';
import { colors, fontFamily, fontSize, radius, spacing } from '../../theme/tokens';

type Props = {
  onClose: () => void;
  onAttach: (attachment: ChatAttachment) => void;
};

export default function AiAttachSheet({ onClose, onAttach }: Props) {
  const insets = useSafeAreaInsets();
  const { items } = useAppState();
  const { opacity, translateY, close } = useSheetAnimation();
  const [tab, setTab] = useState<'wardrobe' | 'upload'>('wardrobe');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<PickedImage | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const visibleItems = q
    ? items.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(q))
    : items;

  const attachAndClose = (attachment: ChatAttachment) => {
    close(() => {
      onAttach(attachment);
      onClose();
    });
  };

  const handlePick = async (source: 'gallery' | 'camera') => {
    setError(null);
    try {
      const result = await pickImage(source);
      if (result) setPicked(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open this photo source.');
    }
  };

  const handleAddToWardrobe = async () => {
    if (!picked || analyzing) return;
    if (!consumeAiCredit()) {
      setError('You need 1 credit to analyze this photo.');
      return;
    }
    setAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeClothingImage(picked.dataUrl);
      const item = addWardrobeItem({
        name: analysis.name,
        category: analysis.category,
        customImageUri: picked.dataUrl,
        color: analysis.color,
        season: analysis.season,
        pattern: analysis.pattern,
        material: analysis.material,
        ...(analysis.brand ? { brand: analysis.brand } : {}),
        ...(analysis.price !== undefined ? { price: analysis.price } : {}),
        purchaseDate: localDateKey(new Date()),
      });
      setAnalyzing(false);
      attachAndClose({
        kind: 'item',
        itemId: item.id,
        name: item.name,
        category: item.category,
        image: item.image,
        ...(item.customImageUri ? { customImageUri: item.customImageUri } : {}),
      });
    } catch (err) {
      setAnalyzing(false);
      addAiCredits(1);
      setError(
        err instanceof Error
          ? `Could not analyze the photo. ${err.message}`
          : 'Could not analyze the photo.',
      );
    }
  };

  return (
    <Animated.View style={[styles.scrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + spacing.lg, transform: [{ translateY }] },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.grabber} />
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Add a piece</Text>
            <Text style={styles.subtitle}>Pick from your wardrobe or upload a photo</Text>
          </View>
          <Pressable accessibilityLabel="Fermer l'ajout de pièce" style={styles.closeButton} onPress={() => close(onClose)}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.tabs}>
          <Pressable
            accessibilityLabel="Onglet garde-robe"
            style={[styles.tab, tab === 'wardrobe' && styles.tabActive]}
            onPress={() => setTab('wardrobe')}
          >
            <Ionicons name="shirt-outline" size={16} color={colors.ink} />
            <Text style={[styles.tabLabel, tab === 'wardrobe' && styles.tabLabelActive]}>Wardrobe</Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Onglet upload"
            style={[styles.tab, tab === 'upload' && styles.tabActive]}
            onPress={() => setTab('upload')}
          >
            <Ionicons name="cloud-upload-outline" size={16} color={colors.ink} />
            <Text style={[styles.tabLabel, tab === 'upload' && styles.tabLabelActive]}>Upload</Text>
          </Pressable>
        </View>

        {tab === 'wardrobe' ? (
          <>
            <View style={styles.searchField}>
              <Ionicons name="search-outline" size={18} color={colors.textSecondary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search your wardrobe"
                placeholderTextColor={colors.textSecondary}
                style={styles.searchInput}
              />
            </View>
            <ScrollView
              style={styles.gridScroll}
              contentContainerStyle={styles.grid}
              showsVerticalScrollIndicator={false}
            >
              {visibleItems.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityLabel={`Joindre ${item.name}`}
                  style={styles.itemTile}
                  onPress={() =>
                    attachAndClose({
                      kind: 'item',
                      itemId: item.id,
                      name: item.name,
                      category: item.category,
                      image: item.image,
                      ...(item.customImageUri ? { customImageUri: item.customImageUri } : {}),
                    })
                  }
                >
                  <PhotoVisual
                    image={item.image}
                    uri={item.customImageUri}
                    width="100%"
                    height={82}
                    fit="contain"
                    style={{ borderRadius: 10 }}
                  />
                  <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                </Pressable>
              ))}
              {visibleItems.length === 0 ? (
                <Text style={styles.emptyText}>No items found in your wardrobe.</Text>
              ) : null}
            </ScrollView>
          </>
        ) : (
          <ScrollView
            style={styles.uploadScroll}
            contentContainerStyle={styles.uploadContent}
            showsVerticalScrollIndicator={false}
          >
            {!picked ? (
              <>
                <Pressable
                  accessibilityLabel="Choisir une photo dans la galerie"
                  style={styles.sourceButton}
                  onPress={() => handlePick('gallery')}
                >
                  <View style={styles.sourceIcon}>
                    <Ionicons name="images-outline" size={22} color={colors.ink} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sourceTitle}>Choose from gallery</Text>
                    <Text style={styles.sourceSub}>Pick an existing photo of a garment</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.ink} />
                </Pressable>
                <Pressable
                  accessibilityLabel="Prendre une photo"
                  style={styles.sourceButton}
                  onPress={() => handlePick('camera')}
                >
                  <View style={styles.sourceIcon}>
                    <Ionicons name="camera-outline" size={22} color={colors.ink} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sourceTitle}>Take a photo</Text>
                    <Text style={styles.sourceSub}>Use your camera to capture a piece</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.ink} />
                </Pressable>
              </>
            ) : (
              <>
                <View style={styles.previewWrap}>
                  <Image source={{ uri: picked.dataUrl }} style={styles.preview} resizeMode="cover" />
                </View>
                <Text style={styles.previewName} numberOfLines={1}>{picked.fileName}</Text>
                <Pressable
                  style={styles.changePhotoButton}
                  onPress={() => {
                    setPicked(null);
                    setError(null);
                  }}
                >
                  <Text style={styles.changePhotoLabel}>Choose another photo</Text>
                </Pressable>
                <View style={styles.actionRow}>
                  <Pressable
                    accessibilityLabel="Joindre au chat"
                    disabled={analyzing}
                    style={[styles.actionButton, styles.actionLight]}
                    onPress={() =>
                      attachAndClose({
                        kind: 'upload',
                        name: picked.fileName || 'Uploaded photo',
                        dataUrl: picked.dataUrl,
                        mimeType: picked.mimeType,
                      })
                    }
                  >
                    <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.ink} />
                    <Text style={styles.actionLightLabel}>Attach to chat</Text>
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Ajouter à la garde-robe"
                    disabled={analyzing}
                    style={[styles.actionButton, styles.actionPrimary, analyzing && styles.disabled]}
                    onPress={handleAddToWardrobe}
                  >
                    {analyzing ? (
                      <ActivityIndicator size="small" color={colors.ink} />
                    ) : (
                      <Ionicons name="sparkles-outline" size={16} color={colors.ink} />
                    )}
                    <Text style={styles.actionPrimaryLabel}>
                      {analyzing ? 'Analyzing…' : 'Add to wardrobe'}
                    </Text>
                  </Pressable>
                </View>
                <Text style={styles.uploadHint}>
                  Add to wardrobe lets the AI name and categorize this piece automatically, then links it to your chat.
                </Text>
              </>
            )}
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </ScrollView>
        )}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
    zIndex: 130,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    paddingTop: spacing.xs,
    maxHeight: '78%',
  },
  grabber: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D9D9D9',
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fontFamily.uiBold,
    fontSize: 19,
    color: colors.ink,
  },
  subtitle: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 38,
    borderRadius: radius.pill,
  },
  tabActive: {
    backgroundColor: colors.surface,
  },
  tabLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  tabLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
    color: colors.ink,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.field,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  gridScroll: {
    maxHeight: 330,
    marginTop: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  itemTile: {
    width: '31.5%',
    marginBottom: spacing.xs,
  },
  itemName: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 11,
    lineHeight: 15,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 4,
  },
  emptyText: {
    width: '100%',
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  uploadScroll: {
    maxHeight: 390,
  },
  uploadContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  sourceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  sourceIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceTitle: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  sourceSub: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  previewWrap: {
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.bg,
    height: 190,
  },
  preview: {
    width: '100%',
    height: '100%',
  },
  previewName: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  changePhotoButton: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  changePhotoLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 13,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 46,
    borderRadius: radius.button,
    paddingHorizontal: spacing.sm,
  },
  actionLight: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  actionPrimary: {
    backgroundColor: colors.primary,
  },
  disabled: {
    opacity: 0.7,
  },
  actionLightLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 13,
    color: colors.ink,
  },
  actionPrimaryLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 13,
    color: colors.ink,
  },
  uploadHint: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.micro,
    lineHeight: 17,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  errorText: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 13,
    color: colors.accentOrange,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
