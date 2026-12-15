import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { SpaceMono_400Regular, SpaceMono_700Bold } from '@expo-google-fonts/space-mono';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import BottomNav, { type TabKey } from './src/components/BottomNav';
import WebPhoneFrame from './src/components/WebPhoneFrame';
import AgendaScreen from './src/screens/AgendaScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import CommunityScreen from './src/screens/CommunityScreen';
import StatsScreen from './src/screens/StatsScreen';
import StyleScreen from './src/screens/StyleScreen';
import WardrobeScreen from './src/screens/WardrobeScreen';
import WishlistScreen from './src/screens/WishlistScreen';
import { colors, fontFamily, fontSize, radius, shadows, spacing } from './src/theme/tokens';

const CREATE_OPTIONS = ['Tenue', 'Lookbook', 'Liste de souhaits', 'Moodboard'];

type Overlay = 'wishlist' | 'stats' | 'calendar' | null;

function CreateMenuSheet({ bottom, onClose }: { bottom: number; onClose: () => void }) {
  return (
    <Pressable accessibilityLabel="Fermer le menu" style={styles.scrim} onPress={onClose}>
      <View style={[styles.sheet, { bottom }]} pointerEvents="box-none">
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Créer</Text>
        </View>
        {CREATE_OPTIONS.map((option, index) => (
          <Pressable
            key={option}
            style={[styles.sheetRow, index > 0 && styles.sheetRowDivider]}
            onPress={onClose}
          >
            <Text style={styles.sheetRowLabel}>{option}</Text>
          </Pressable>
        ))}
      </View>
    </Pressable>
  );
}

function Shell() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>('community');
  const [menuOpen, setMenuOpen] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);

  const handleTabPress = (tab: TabKey) => {
    setActiveTab(tab);
    setMenuOpen(false);
    setOverlay(null);
  };

  const openCreateMenu = () => setMenuOpen(true);

  if (overlay === 'wishlist') {
    return (
      <View style={styles.root}>
        <StatusBar style="dark" />
        <WishlistScreen onBack={() => setOverlay(null)} />
      </View>
    );
  }

  if (overlay === 'stats') {
    return (
      <View style={styles.root}>
        <StatusBar style="dark" />
        <StatsScreen onBack={() => setOverlay(null)} />
      </View>
    );
  }

  if (overlay === 'calendar') {
    return (
      <View style={styles.root}>
        <StatusBar style="dark" />
        <CalendarScreen onClose={() => setOverlay(null)} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      {activeTab === 'community' ? (
        <CommunityScreen
          onOpenStats={() => setOverlay('stats')}
          onGoAgenda={() => setActiveTab('agenda')}
          onGoWardrobe={() => setActiveTab('wardrobe')}
          onOpenCreateMenu={openCreateMenu}
        />
      ) : activeTab === 'agenda' ? (
        <AgendaScreen onOpenCalendar={() => setOverlay('calendar')} />
      ) : activeTab === 'style' ? (
        <StyleScreen />
      ) : (
        <WardrobeScreen
          onOpenWishlist={() => setOverlay('wishlist')}
          onOpenStats={() => setOverlay('stats')}
        />
      )}

      {menuOpen ? (
        <CreateMenuSheet bottom={64 + insets.bottom + spacing.md} onClose={() => setMenuOpen(false)} />
      ) : null}

      <BottomNav
        active={activeTab}
        menuOpen={menuOpen}
        onTabPress={handleTabPress}
        onMenuToggle={() => setMenuOpen((open) => !open)}
      />
    </View>
  );
}

export default function App() {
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

  if (!loaded && !error) {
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
});
