import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { colors, fontFamily } from '../theme/tokens';

const SCREEN_W = 402;
const SCREEN_H = 874;
const BEZEL = 10;

/** Web-only iPhone frame around the app (white page background, Dynamic Island, side buttons). */
export default function WebPhoneFrame({ children }: { children: ReactNode }) {
  const { width: winW, height: winH } = useWindowDimensions();
  const screenW = Math.min(
    SCREEN_W,
    winW - 48,
    ((winH - 48) * SCREEN_W) / SCREEN_H,
  );
  const screenH = (screenW * SCREEN_H) / SCREEN_W;

  return (
    <View style={styles.page}>
      <View style={styles.phoneWrap}>
        {/* Side buttons */}
        <View style={[styles.sideButton, styles.powerButton]} />
        <View style={[styles.sideButton, styles.volumeButtonTop]} />
        <View style={[styles.sideButton, styles.volumeButtonBottom]} />

        {/* Bezel + screen */}
        <View
          style={[
            styles.bezel,
            { width: screenW + BEZEL * 2, height: screenH + BEZEL * 2 },
          ]}
        >
          <View style={[styles.screen, { width: screenW, height: screenH }]}>
            <View style={styles.appArea}>{children}</View>

            {/* Status bar */}
            <View style={styles.statusBar} pointerEvents="none">
              <Text style={styles.clock}>9:41</Text>
              <View style={styles.statusIcons}>
                <View style={styles.signalBars}>
                  {[4, 6, 8, 10].map((h) => (
                    <View key={h} style={[styles.signalBar, { height: h }]} />
                  ))}
                </View>
                <Ionicons name="wifi" size={15} color={colors.ink} />
                <View style={styles.battery}>
                  <View style={styles.batteryFill} />
                </View>
                <View style={styles.batteryNub} />
              </View>
            </View>

            {/* Dynamic Island with front camera */}
            <View style={styles.island} pointerEvents="none">
              <View style={styles.cameraDot} />
            </View>

            {/* Home indicator */}
            <View style={styles.homeIndicator} pointerEvents="none" />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneWrap: {
    position: 'relative',
  },
  bezel: {
    backgroundColor: '#141416',
    borderRadius: 54,
    padding: BEZEL,
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 18 },
    elevation: 16,
  },
  screen: {
    backgroundColor: colors.surface,
    borderRadius: 44,
    overflow: 'hidden',
    position: 'relative',
  },
  appArea: {
    flex: 1,
    paddingTop: 48,
    paddingBottom: 16,
  },
  sideButton: {
    position: 'absolute',
    width: 3,
    borderRadius: 2,
    backgroundColor: '#141416',
    zIndex: -1,
  },
  powerButton: {
    right: -3,
    top: 190,
    height: 96,
  },
  volumeButtonTop: {
    left: -3,
    top: 160,
    height: 56,
  },
  volumeButtonBottom: {
    left: -3,
    top: 228,
    height: 56,
  },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 48,
    zIndex: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 28,
    paddingTop: 17,
  },
  clock: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  signalBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  signalBar: {
    width: 3,
    borderRadius: 1,
    backgroundColor: colors.ink,
  },
  battery: {
    width: 24,
    height: 12,
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: 3.5,
    padding: 2,
    marginLeft: 2,
  },
  batteryFill: {
    flex: 1,
    width: '72%',
    borderRadius: 1.5,
    backgroundColor: colors.ink,
  },
  batteryNub: {
    width: 1.5,
    height: 5,
    borderRadius: 1,
    backgroundColor: colors.ink,
    marginLeft: -4,
    opacity: 0.6,
  },
  island: {
    position: 'absolute',
    top: 10,
    left: '50%',
    marginLeft: -55,
    width: 110,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#000000',
    zIndex: 61,
  },
  cameraDot: {
    position: 'absolute',
    right: 12,
    top: 11,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#232838',
  },
  homeIndicator: {
    position: 'absolute',
    bottom: 7,
    left: '50%',
    marginLeft: -67,
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.82)',
    zIndex: 60,
  },
});
