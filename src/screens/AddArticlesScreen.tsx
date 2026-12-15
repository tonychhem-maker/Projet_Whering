import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from '../components/PhotoVisual';
import { useAppState } from '../store/appStore';
import { colors, fontFamily, fontSize, radius, spacing } from '../theme/tokens';

type Props = {
  onClose: () => void;
};

type TabKey = 'gallery' | 'database' | 'web';

const BASICS_CATEGORIES = ['Hauts', 'Bas', 'Chaussures', 'Vêtements', 'Robes', 'Accessoires'];

function BasicsGrid({ query, expanded, category }: { query: string; expanded: boolean; category: string }) {
  const { items: allItems } = useAppState();
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const q = query.trim().toLowerCase();
  const byCategory =
    category === 'Vêtements' ? allItems : allItems.filter((i) => i.category === category);
  const source = expanded ? byCategory : byCategory.slice(0, 4);
  const items = q ? allItems.filter((i) => i.name.toLowerCase().includes(q)) : source;

  const toggle = (id: string) =>
    setAddedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  if (items.length === 0) {
    return <Text style={styles.emptySearch}>Aucun article trouvé.</Text>;
  }

  return (
    <View style={styles.basicsGrid}>
      {items.map((item) => {
        const isAdded = addedIds.has(item.id);
        return (
          <View key={item.id} style={styles.basicItem}>
            <PhotoVisual image={item.image} uri={item.customImageUri} width="100%" height={140} fit="contain" style={styles.basicVisual} />
            <Pressable
              accessibilityLabel={isAdded ? 'Ajouté' : `Ajouter ${item.name}`}
              style={[styles.addButton, isAdded && styles.addButtonDone]}
              onPress={() => toggle(item.id)}
            >
              <Ionicons name={isAdded ? 'checkmark' : 'add'} size={20} color={colors.surface} />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

function DatabaseTab() {
  const [category, setCategory] = useState('Hauts');
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
      <View style={styles.basicsCard}>
        <Text style={styles.basicsTitle}>Ajoutez vos basiques</Text>
        <Text style={styles.basicsSub}>
          Ajoutez rapidement des articles basiques clés que vous portez souvent.
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.basicsChips}>
          {BASICS_CATEGORIES.map((cat) => {
            const isActive = cat === category;
            return (
              <Pressable
                key={cat}
                style={[styles.basicsChip, isActive && styles.basicsChipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.basicsChipLabel, isActive && styles.basicsChipLabelActive]}>{cat}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <BasicsGrid query={query} expanded={expanded} category={category} />
        <Pressable style={styles.fullListButton} onPress={() => setExpanded((v) => !v)}>
          <Text style={styles.fullListLabel}>{expanded ? 'Réduire la liste' : 'Voir la liste complète'}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-forward'} size={17} color={colors.ink} />
        </Pressable>
      </View>

      <Text style={styles.searchIntro}>Effectuer une recherche à partir des articles de la communauté</Text>
      <View style={styles.searchField}>
        <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher"
          placeholderTextColor={colors.textSecondary}
          style={styles.searchInput}
        />
      </View>
    </ScrollView>
  );
}

function GalleryTab() {
  return (
    <View style={styles.galleryTab}>
      <View style={styles.galleryGrid}>
        <View style={styles.galleryTile}>
          <Ionicons name="camera-outline" size={40} color={colors.ink} />
        </View>
      </View>
      <Text style={styles.galleryDenied}>Autorisation de photothèque refusée</Text>
    </View>
  );
}

function WebTab() {
  const [captured, setCaptured] = useState(false);

  return (
    <View style={styles.webTab}>
      <View style={styles.webTopBar}>
        <Ionicons name="menu" size={24} color={colors.ink} />
        <Text style={styles.webTous}>TOUS</Text>
        <View style={{ flex: 1 }} />
        <Ionicons name="grid-outline" size={22} color={colors.ink} />
        <View style={styles.webLoginPill}>
          <Text style={styles.webLoginLabel}>Connexion</Text>
        </View>
      </View>

      <View style={styles.webImagesTab}>
        <Text style={styles.webImagesLabelActive}>IMAGES</Text>
      </View>

      <View style={styles.webBody}>
        <Text style={styles.googleLogo}>
          <Text style={{ color: '#4285F4' }}>G</Text>
          <Text style={{ color: '#EA4335' }}>o</Text>
          <Text style={{ color: '#FBBC05' }}>o</Text>
          <Text style={{ color: '#4285F4' }}>g</Text>
          <Text style={{ color: '#34A853' }}>l</Text>
          <Text style={{ color: '#EA4335' }}>e</Text>
          <Text style={styles.googleImages}>images</Text>
        </Text>

        <View style={styles.webSearch}>
          <Ionicons name="search-outline" size={21} color={colors.textSecondary} />
          <View style={{ flex: 1 }} />
          <Ionicons name="camera-outline" size={21} color={colors.ink} />
        </View>

        {captured ? (
          <View style={styles.capturedRow}>
            <PhotoVisual image="wardrobe-grey-hoodie" width={56} height={56} fit="contain" style={{ borderRadius: radius.field }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.capturedTitle}>Article capturé</Text>
              <Text style={styles.capturedSub}>Prêt à être ajouté à ta garde-robe</Text>
            </View>
            <Ionicons name="checkmark-circle" size={24} color="#34A853" />
          </View>
        ) : null}
      </View>

      <View style={styles.webFooterLinks}>
        <Text style={styles.webFooterText}>Thème sombre : désactivé</Text>
        <Text style={styles.webFooterText}>Paramètres</Text>
        <Text style={styles.webFooterText}>Confidentialité</Text>
        <Text style={styles.webFooterText}>Conditions</Text>
      </View>

      <View style={styles.captureBar}>
        <Ionicons name="chevron-back" size={24} color={colors.border} />
        <Ionicons name="chevron-forward" size={24} color={colors.border} />
        <Pressable style={styles.captureButton} onPress={() => setCaptured(true)}>
          <View style={styles.captureFrame}>
            <MaterialCommunityIcons name="tshirt-crew-outline" size={22} color={colors.ink} />
          </View>
          <Text style={styles.captureLabel}>{captured ? 'Capturé ✓' : 'Capturer'}</Text>
        </Pressable>
        <View style={{ width: 48 }} />
      </View>
    </View>
  );
}

export default function AddArticlesScreen({ onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('gallery');

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'gallery', label: 'Gallerie' },
    { key: 'database', label: 'Base de données' },
    { key: 'web', label: 'Web' },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Fermer" style={styles.headerButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.title}>Ajouter des articles</Text>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.tabsRow}>
        {tabs.map((item) => {
          const isActive = item.key === tab;
          return (
            <Pressable key={item.key} style={styles.tab} onPress={() => setTab(item.key)}>
              {item.key === 'gallery' ? (
                <View style={[styles.tabIconBox, isActive && styles.tabIconBoxActive]}>
                  <MaterialCommunityIcons name="camera-outline" size={22} color={isActive ? colors.ink : colors.ink} />
                </View>
              ) : item.key === 'database' ? (
                <View style={styles.tabIconBox}>
                  <MaterialCommunityIcons name="folder-search-outline" size={23} color={isActive ? '#01A8D8' : colors.ink} />
                </View>
              ) : (
                <View style={styles.tabIconBox}>
                  <MaterialCommunityIcons name="web" size={23} color={isActive ? '#01A8D8' : colors.ink} />
                </View>
              )}
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{item.label}</Text>
              <View style={[styles.tabUnderline, isActive && styles.tabUnderlineActive]} />
            </Pressable>
          );
        })}
      </View>

      {tab === 'gallery' ? <GalleryTab /> : tab === 'database' ? <DatabaseTab /> : <WebTab />}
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
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginTop: spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  tabIconBox: {
    width: 44,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconBoxActive: {
    backgroundColor: colors.accentCyan,
  },
  tabLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 13,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  tabLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
  },
  tabUnderline: {
    height: 2.5,
    alignSelf: 'stretch',
    marginTop: spacing.sm,
    backgroundColor: 'transparent',
  },
  tabUnderlineActive: {
    backgroundColor: colors.ink,
  },
  galleryTab: {
    flex: 1,
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.lg,
  },
  galleryGrid: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  galleryTile: {
    width: '31%',
    height: 110,
    borderRadius: radius.field,
    backgroundColor: colors.accentCyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryDenied: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 220,
  },
  tabScroll: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: 48,
  },
  basicsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  basicsTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: 19,
    color: colors.ink,
  },
  basicsSub: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  basicsChips: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  basicsChip: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  basicsChipActive: {
    borderColor: colors.ink,
  },
  basicsChipLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
  },
  basicsChipLabelActive: {
    fontFamily: fontFamily.uiSemiBold,
  },
  basicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  basicItem: {
    width: '48%',
    marginBottom: spacing.md,
  },
  basicVisual: {
    borderRadius: radius.field,
  },
  addButton: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonDone: {
    backgroundColor: colors.primary,
  },
  fullListButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: spacing.sm,
  },
  fullListLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  emptySearch: {
    fontFamily: fontFamily.monoRegular,
    fontSize: fontSize.bodySm,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  searchIntro: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
    marginTop: spacing.xl,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.field,
    paddingHorizontal: spacing.md,
    height: 52,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  webTab: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  webTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  webTous: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.textSecondary,
  },
  webLoginPill: {
    backgroundColor: '#1A56DB',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webLoginLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 14,
    color: colors.surface,
  },
  webImagesTab: {
    flexDirection: 'row',
    paddingHorizontal: spacing.screenPadding,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  webImagesLabelActive: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 14,
    letterSpacing: 1,
    color: '#1A56DB',
    paddingVertical: spacing.sm,
    borderBottomWidth: 2.5,
    borderBottomColor: '#1A56DB',
    marginBottom: -1,
  },
  webBody: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 28,
    paddingHorizontal: spacing.screenPadding,
  },
  googleLogo: {
    fontFamily: fontFamily.uiBold,
    fontSize: 46,
    letterSpacing: -1,
  },
  googleImages: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 16,
    color: '#4285F4',
    marginLeft: 4,
  },
  webSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 54,
    marginTop: spacing.xl,
  },
  capturedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    width: '100%',
    backgroundColor: colors.bgAlt,
    borderRadius: radius.card,
    padding: spacing.sm,
    marginTop: spacing.md,
  },
  capturedTitle: {
    flex: 1,
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  capturedSub: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  webFooterLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  webFooterText: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
  },
  captureBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  captureButton: {
    alignItems: 'center',
    gap: 2,
  },
  captureFrame: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.ink,
    borderRadius: 8,
    padding: 5,
  },
  captureLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.ink,
  },
});
