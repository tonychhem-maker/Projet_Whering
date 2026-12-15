import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FakeVisual from '../../components/FakeVisual';
import AiChatScreen from './AiChatScreen';
import { colors, fontFamily, fontSize, radius, spacing } from '../../theme/tokens';

/** Very subtle floating loop for the onboarding collages. */
function FloatView({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -4, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(y, { toValue: 4, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [y]);
  return <Animated.View style={[style, { transform: [{ translateY: y }] }]}>{children}</Animated.View>;
}

type Props = {
  onClose: () => void;
};

const COLLAGE_1 = [
  { icon: 'tshirt-crew' as const, bg: '#F2F0EB', size: 104, top: 24, left: '6%', rotate: '-6deg' },
  { icon: 'hanger' as const, bg: '#F6E8EE', size: 124, top: 0, left: '38%', rotate: '3deg' },
  { icon: 'shoe-sneaker' as const, bg: '#EEF0EA', size: 94, top: 36, right: '4%', rotate: '9deg' },
  { icon: 'sunglasses' as const, bg: '#F7ECD8', size: 96, top: 150, left: '4%', rotate: '5deg' },
  { icon: 'bag-personal' as const, bg: '#E4EAF2', size: 108, top: 158, right: '10%', rotate: '-5deg' },
  { icon: 'watch' as const, bg: '#ECEEF0', size: 82, top: 238, left: '40%', rotate: '-3deg' },
];

const COLLAGE_2 = [
  { icon: 'account-outline' as const, bg: '#F2D8C9', size: 158, top: 12, left: '4%', rotate: '-3deg' },
  { icon: 'tshirt-crew' as const, bg: '#F6E8EE', size: 128, top: 52, right: '6%', rotate: '5deg' },
  { icon: 'shoe-sneaker' as const, bg: '#EEF0EA', size: 104, top: 196, left: '22%', rotate: '4deg' },
  { icon: 'sunglasses' as const, bg: '#F7ECD8', size: 92, top: 210, right: '14%', rotate: '-7deg' },
];

function OnboardingScreen({
  step,
  onClose,
  onSkip,
  onNext,
}: {
  step: 1 | 2;
  onClose: () => void;
  onSkip: () => void;
  onNext: () => void;
}) {
  const insets = useSafeAreaInsets();
  const collage = step === 1 ? COLLAGE_1 : COLLAGE_2;

  return (
    <View style={[styles.onboarding, { paddingTop: insets.top + spacing.sm }]}>
      <LinearGradient
        colors={['#D9C6FF', '#EFE9FF', '#FFFFFF']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.onboardingHeader}>
        <Pressable accessibilityLabel="Fermer" style={styles.headerButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Pressable accessibilityLabel="Passer l’introduction" style={styles.skipButton} onPress={onSkip}>
          <Text style={styles.skipLabel}>Skip intro</Text>
        </Pressable>
      </View>

      {step === 1 ? (
        <FloatView style={styles.collageCenter}>
          <Image
            source={require('../../../assets/ai/collage-spiral.png')}
            style={{ width: 260, height: 287 }}
            resizeMode="contain"
          />
        </FloatView>
      ) : (
        <FloatView style={styles.collage}>
          <Image
            source={require('../../../assets/ai/fashion-red.png')}
            style={[styles.collagePhotoLeft, { width: 200, height: 234 }]}
            resizeMode="cover"
          />
          <Image
            source={require('../../../assets/ai/fashion-knit.png')}
            style={[styles.collagePhotoRight, { width: 132, height: 196 }]}
            resizeMode="cover"
          />
        </FloatView>
      )}

      <Text style={styles.onboardingTitle}>
        {step === 1 ? 'Meet your AI stylist' : 'Organize, plan,\ncreate, explore'}
      </Text>
      <Text style={styles.onboardingBody}>
        {step === 1
          ? 'Your wardrobe, scanned, sorted and styled for you every day — by an AI that knows every piece you own.'
          : 'Import your clothes in seconds, generate outfits from the weather and your calendar, and chat with your stylist live.'}
      </Text>

      <Pressable style={styles.ctaButton} onPress={onNext}>
        <Text style={styles.ctaLabel}>{step === 1 ? 'See features' : 'Start free trial'}</Text>
      </Pressable>

      <View style={styles.dots}>
        <View style={[styles.dot, step === 1 && styles.dotActive]} />
        <View style={[styles.dot, step === 2 && styles.dotActive]} />
      </View>
    </View>
  );
}

export default function AiFeature({ onClose }: Props) {
  const [step, setStep] = useState<1 | 2 | 'chat'>(1);
  const [transitioning, setTransitioning] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const chatOpacity = useRef(new Animated.Value(0)).current;
  const [skipCross, setSkipCross] = useState(false);
  const uiOpacity = useRef(new Animated.Value(1)).current;
  const dropY = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);

  const fadeOutTo = (callback: () => void) => {
    if (busy.current) return;
    busy.current = true;
    Animated.timing(uiOpacity, {
      toValue: 0,
      duration: 240,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => callback());
  };

  // X button: drop down + fade out, then unmount.
  const handleExit = () => {
    if (busy.current) return;
    busy.current = true;
    Animated.parallel([
      Animated.timing(uiOpacity, {
        toValue: 0,
        duration: 270,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(dropY, {
        toValue: 28,
        duration: 270,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(() => onClose());
  };

  // Skip intro: crossfade — chat mounts underneath while onboarding fades out.
  const handleSkip = () => {
    if (busy.current) return;
    busy.current = true;
    setSkipCross(true);
    chatOpacity.setValue(0);
    Animated.parallel([
      Animated.timing(uiOpacity, {
        toValue: 0,
        duration: 320,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(chatOpacity, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(() => {
      setStep('chat');
      setSkipCross(false);
      uiOpacity.setValue(1);
      dropY.setValue(0);
      busy.current = false;
    });
  };

  // Next onboarding page: left-to-right slide (outgoing exits left, incoming arrives from right).
  const goNext = () => {
    if (transitioning) return;
    setTransitioning(true);
    slideAnim.setValue(0);
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => {
      setStep(2);
      setTransitioning(false);
      slideAnim.setValue(0);
    });
  };

  if (step === 'chat') {
    return (
      <Animated.View style={[styles.fill, { opacity: uiOpacity, transform: [{ translateY: dropY }] }]}>
        <AiChatScreen initialCredits={5} onClose={handleExit} />
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.fill, { opacity: uiOpacity, transform: [{ translateY: dropY }] }]}>
      {transitioning ? (
        <>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  { translateX: slideAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -140] }) },
                ],
              },
            ]}
            pointerEvents="none"
          >
            <OnboardingScreen step={1} onClose={handleExit} onSkip={handleSkip} onNext={() => {}} />
          </Animated.View>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  { translateX: slideAnim.interpolate({ inputRange: [0, 1], outputRange: [140, 0] }) },
                ],
              },
            ]}
          >
            <OnboardingScreen step={2} onClose={handleExit} onSkip={handleSkip} onNext={handleSkip} />
          </Animated.View>
        </>
      ) : (
        <OnboardingScreen
          step={step}
          onClose={handleExit}
          onSkip={handleSkip}
          onNext={step === 1 ? goNext : handleSkip}
        />
      )}
      {skipCross ? (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: chatOpacity }]}>
          <AiChatScreen initialCredits={5} onClose={handleExit} />
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  onboarding: {
    flex: 1,
    backgroundColor: colors.lavenderLight,
    paddingHorizontal: spacing.screenPadding,
  },
  onboardingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButton: {
    paddingHorizontal: spacing.sm,
    height: 44,
    justifyContent: 'center',
  },
  skipLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    color: colors.ink,
  },
  collage: {
    height: 308,
    marginTop: spacing.sm,
    position: 'relative',
  },
  collageItem: {
    position: 'absolute',
  },
  collageCenter: {
    height: 308,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  collagePhotoLeft: {
    position: 'absolute',
    left: '3%',
    top: 8,
    borderRadius: 18,
  },
  collagePhotoRight: {
    position: 'absolute',
    right: '2%',
    top: 92,
    borderRadius: 16,
  },
  onboardingTitle: {
    fontFamily: fontFamily.displayRegular,
    fontSize: 34,
    lineHeight: 42,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  onboardingBody: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  ctaButton: {
    alignSelf: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: 34,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  ctaLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.lg,
  },
  dot: {
    width: 14,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surface,
  },
  dotActive: {
    width: 26,
    backgroundColor: colors.primary,
  },
});
