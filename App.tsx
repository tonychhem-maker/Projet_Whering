import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { SpaceMono_400Regular, SpaceMono_700Bold } from '@expo-google-fonts/space-mono';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { installToolDebugBridge } from './src/ai/toolExecutor';
import BottomNav from './src/components/BottomNav';
import { ScreenTransition, useSheetAnimation } from './src/components/ScreenTransition';
import WebPhoneFrame from './src/components/WebPhoneFrame';
import AddArticlesScreen from './src/screens/AddArticlesScreen';
import AgendaScreen from './src/screens/AgendaScreen';
import AiFeature from './src/screens/ai/AiFeature';
import CalendarScreen from './src/screens/CalendarScreen';
import CommunityScreen, { type ActionSheetVariant } from './src/screens/CommunityScreen';
import EventFormScreen from './src/screens/EventFormScreen';
import LookbookCreateScreen from './src/screens/LookbookCreateScreen';
import PackingScreen from './src/screens/PackingScreen';
import StatsScreen from './src/screens/StatsScreen';
import StyleScreen from './src/screens/StyleScreen';
import StylistProfileScreen from './src/screens/StylistProfileScreen';
import ToileEditorScreen from './src/screens/ToileEditorScreen';
import WardrobeScreen from './src/screens/WardrobeScreen';
import WishlistScreen from './src/screens/WishlistScreen';
import {
  hydrateAppStore,
  setActiveTab,
  setOverlay,
  useAppState,
  type TabKey,
} from './src/store/appStore';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from './src/theme/tokens';

const SHEETS: Record<ActionSheetVariant, { title: string; options: string[]; placeholder?: boolean }> = {
  create: { title: 'Create', options: ['Outfit', 'Lookbook', 'Wishlist', 'Moodboard'] },
  plan: { title: 'Plan', options: ['Outfit', 'Items', 'Outfit selfie', 'Event'] },
  download: {
    title: 'Download',
    options: ['Items', 'Outfit selfie', 'Wishlist item', 'Moodboard image'],
  },
  review: { title: 'Review', options: ['To be defined'], placeholder: true },
  read: { title: 'Read', options: ['To be defined'], placeholder: true },
};

function ActionSheet({
  variant,
  bottom,
  onClose,
  onSelect,
}: {
  variant: ActionSheetVariant;
  bottom: number;
  onClose: () => void;
  onSelect: (option: string) => void;
}) {
  const sheet = SHEETS[variant];
  const { opacity, translateY, close } = useSheetAnimation();
  return (
    <Animated.View style={[styles.scrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[styles.sheet, { bottom, opacity, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>{sheet.title}</Text>
        </View>
        {sheet.options.map((option, index) => (
          <Pressable
            key={option}
            style={[styles.sheetRow, index > 0 && styles.sheetRowDivider]}
            onPress={() => close(() => onSelect(option))}
          >
            <Text style={[styles.sheetRowLabel, sheet.placeholder && styles.sheetRowLabelPlaceholder]}>
              {option}
            </Text>
          </Pressable>
        ))}
      </Animated.View>
    </Animated.View>
  );
}

function Shell() {
  const insets = useSafeAreaInsets();
  const state = useAppState();
  const { activeTab, overlay, returnOverlay, calendarInitialDay } = state.navigation;
  const [sheetVariant, setSheetVariant] = useState<ActionSheetVariant | null>(null);

  const openCalendar = (day: number | null) => {
    setOverlay('calendar', day);
    setSheetVariant(null);
  };

  const handleTabPress = (tab: TabKey) => {
    setActiveTab(tab);
    setSheetVariant(null);
  };

  const handleSheetSelect = (option: string) => {
    const variant = sheetVariant;
    setSheetVariant(null);
    if (!variant || variant === 'review' || variant === 'read') return;

    if (variant === 'create') {
      if (option === 'Outfit') setOverlay('toile');
      else if (option === 'Lookbook') setOverlay('lookbook');
      else if (option === 'Wishlist') setOverlay('wishlist');
      else if (option === 'Moodboard') setOverlay('ai');
    } else if (variant === 'plan') {
      if (option === 'Outfit') setActiveTab('agenda');
      else if (option === 'Items') openCalendar(10);
      else if (option === 'Outfit selfie') openCalendar(15);
      else if (option === 'Event') setOverlay('event');
    } else if (variant === 'download') {
      if (option === 'Items') setOverlay('addArticles');
      else if (option === 'Outfit selfie') openCalendar(15);
      else if (option === 'Wishlist item') setOverlay('wishlist');
      else if (option === 'Moodboard image') setOverlay('ai');
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <ScreenTransition transitionKey={activeTab}>
        {activeTab === 'community' ? (
          <CommunityScreen
            onOpenStats={() => setOverlay('stats')}
            onOpenActionSheet={(variant) => setSheetVariant(variant)}
            onOpenAiFeature={() => setOverlay('ai')}
          />
        ) : activeTab === 'agenda' ? (
          <AgendaScreen onOpenCalendar={() => openCalendar(null)} />
        ) : activeTab === 'style' ? (
          <StyleScreen
            onOpenToileEditor={() => setOverlay('toile')}
            onOpenAiFeature={() => setOverlay('ai')}
          />
        ) : (
          <WardrobeScreen
            onOpenWishlist={() => setOverlay('wishlist')}
            onOpenStats={() => setOverlay('stats')}
          />
        )}
      </ScreenTransition>

      <BottomNav
        active={activeTab}
        menuOpen={sheetVariant !== null}
        onTabPress={handleTabPress}
        onMenuToggle={() => setSheetVariant((v) => (v ? null : 'create'))}
      />

      {sheetVariant ? (
        <ActionSheet
          variant={sheetVariant}
          bottom={64 + insets.bottom + spacing.md}
          onClose={() => setSheetVariant(null)}
          onSelect={handleSheetSelect}
        />
      ) : null}

      {overlay === 'ai' || returnOverlay === 'ai' ? (
        <View style={[styles.overlayFill, Platform.OS === 'web' && styles.aiWebBottom]}>
          <ScreenTransition transitionKey="ai">
            <AiFeature onClose={() => setOverlay(null)} />
          </ScreenTransition>
        </View>
      ) : null}
      {overlay === 'wishlist' ? (
        <View style={styles.overlayFill}>
          <ScreenTransition transitionKey="wishlist">
            <WishlistScreen onBack={() => setOverlay(null)} />
          </ScreenTransition>
        </View>
      ) : null}
      {overlay === 'stats' ? (
        <View style={styles.overlayFill}>
          <ScreenTransition transitionKey="stats">
            <StatsScreen onBack={() => setOverlay(null)} />
          </ScreenTransition>
        </View>
      ) : null}
      {overlay === 'calendar' ? (
        <View style={styles.overlayFill}>
          <ScreenTransition transitionKey="calendar">
            <CalendarScreen onClose={() => setOverlay(null)} initialOpenDay={calendarInitialDay} />
          </ScreenTransition>
        </View>
      ) : null}
      {overlay === 'toile' ? (
        <View style={styles.overlayFill}>
          <ScreenTransition transitionKey="toile">
            <ToileEditorScreen onClose={() => setOverlay(null)} />
          </ScreenTransition>
        </View>
      ) : null}
      {overlay === 'lookbook' ? (
        <View style={styles.overlayFill}>
          <ScreenTransition transitionKey="lookbook">
            <LookbookCreateScreen onClose={() => setOverlay(null)} />
          </ScreenTransition>
        </View>
      ) : null}
      {overlay === 'event' ? (
        <ScreenTransition transitionKey="event">
          <EventFormScreen onClose={() => setOverlay(null)} />
        </ScreenTransition>
      ) : null}
      {overlay === 'addArticles' ? (
        <View style={styles.overlayFill}>
          <ScreenTransition transitionKey="addArticles">
            <AddArticlesScreen onClose={() => setOverlay(null)} />
          </ScreenTransition>
        </View>
      ) : null}
      {overlay === 'profile' ? (
        <View style={styles.overlayFill}>
          <ScreenTransition transitionKey="profile">
            <StylistProfileScreen onBack={() => setOverlay(null)} />
          </ScreenTransition>
        </View>
      ) : null}
      {overlay === 'packing' ? (
        <View style={styles.overlayFill}>
          <ScreenTransition transitionKey="packing">
            <PackingScreen onBack={() => setOverlay(null)} />
          </ScreenTransition>
        </View>
      ) : null}
    </View>
  );
}

export default function App() {
  const [storeReady, setStoreReady] = useState(false);
  const [loaded, error] = useFonts({
    'Recoleta-Regular': require('./font/Recoleta/Recoleta Regular.otf'),
    'Recoleta-Medium': require('./font/Recoleta/Recoleta Medium.otf'),
    'Recoleta-SemiBold': require('./font/Recoleta/Recoleta SemiBold.otf'),
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    SpaceMono_400Regular,
    SpaceMono_700Bold,
  });

  useEffect(() => {
    installToolDebugBridge();
    hydrateAppStore().finally(() => setStoreReady(true));
  }, []);

  if ((!loaded && !error) || !storeReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      {Platform.OS === 'web' ? (
        <WebPhoneFrame>
          <Shell />
        </WebPhoneFrame>
      ) : (
        <Shell />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loading: {
    flex: 1,
    backgroundColor: colors.lavenderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayFill: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
  },
  // Fill the preview frame's reserved home-indicator area for the AI screens.
  aiWebBottom: {
    bottom: -16,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    zIndex: 10,
  },
  sheet: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    borderRadius: radius.cardLg,
    overflow: 'hidden',
    ...shadows.sheet,
  },
  sheetHeader: {
    backgroundColor: colors.ink,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  sheetTitle: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.sheetTitle,
    color: colors.lavenderText,
  },
  sheetRow: {
    backgroundColor: colors.inkSoft,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
  },
  sheetRowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.ink,
  },
  sheetRowLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: fontSize.sheetTitle,
    color: colors.surface,
  },
  sheetRowLabelPlaceholder: {
    color: colors.textSecondary,
  },
});
