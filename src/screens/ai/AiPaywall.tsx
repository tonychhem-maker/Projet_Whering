import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from '../../components/PhotoVisual';
import { useSheetAnimation } from '../../components/ScreenTransition';
import { colors, fontFamily, fontSize, radius, spacing } from '../../theme/tokens';

export const CREDIT_PACKS = [
  { credits: 10, price: '€2.99' },
  { credits: 50, price: '€6.99' },
  { credits: 100, price: '€11.99' },
];

const BENEFITS = [
  'Generate outfits, get inspired, style any color or piece',
  'Less time planning — do it all in one prompt',
  'Chat live and make your choices interactively',
];

type PaywallProps = {
  onClose: () => void;
  onPurchase: (packCredits: number) => void;
};

export function PaywallScreen({ onClose, onPurchase }: PaywallProps) {
  const insets = useSafeAreaInsets();
  const [pricingOpen, setPricingOpen] = useState(false);
  const [selectedPack, setSelectedPack] = useState(50);

  return (
    <View style={[styles.paywallRoot, { paddingTop: insets.top + spacing.sm }]}>
      <LinearGradient
        colors={['#D9C6FF', '#EFE9FF', '#FFFFFF']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.paywallHeader}>
        <Pressable accessibilityLabel="Fermer" style={styles.headerButton} onPress={onClose}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
        <Text style={styles.paywallHeaderTitle}>Credits & Purchases</Text>
        <View style={styles.headerButton}>
          <Ionicons name="ellipsis-vertical" size={22} color={colors.ink} />
        </View>
      </View>

      <Text style={styles.paywallTitle}>Buy it once,{'\n'}use it forever</Text>

      <View style={styles.paywallCollage}>
        <Image
          source={require('../../../assets/ai/fashion-red.png')}
          style={styles.paywallPhoto}
          resizeMode="cover"
        />
        <View style={styles.paywallOutfitCard}>
          <PhotoVisual image="wardrobe-grey-hoodie" width={56} height={56} fit="contain" style={{ borderRadius: radius.field }} />
          <PhotoVisual image="wardrobe-black-jeans" width={56} height={56} fit="contain" style={{ borderRadius: radius.field }} />
          <PhotoVisual image="wardrobe-cream-sneakers" width={48} height={48} fit="contain" style={{ borderRadius: radius.field }} />
        </View>
      </View>

      <View style={styles.benefits}>
        {BENEFITS.map((benefit) => (
          <View key={benefit} style={styles.benefitRow}>
            <Text style={styles.benefitText}>{benefit}</Text>
            <View style={styles.benefitCheck}>
              <Ionicons name="checkmark" size={14} color={colors.ink} />
            </View>
          </View>
        ))}
      </View>

      <Pressable style={styles.paywallCta} onPress={() => setPricingOpen(true)}>
        <Text style={styles.paywallCtaLabel}>Continue with 50 credits</Text>
      </Pressable>

      {pricingOpen ? (
        <PricingSheet
          selectedPack={selectedPack}
          onSelectPack={setSelectedPack}
          onClose={() => setPricingOpen(false)}
          onContinue={() => onPurchase(selectedPack)}
        />
      ) : null}
    </View>
  );
}

function PricingSheet({
  selectedPack,
  onSelectPack,
  onClose,
  onContinue,
}: {
  selectedPack: number;
  onSelectPack: (credits: number) => void;
  onClose: () => void;
  onContinue: () => void;
}) {
  const { opacity, translateY, close } = useSheetAnimation();
  return (
    <Animated.View style={[styles.scrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[styles.pricingSheet, { opacity, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <View style={styles.pricingHeader}>
          <View style={styles.headerButton} />
          <Text style={styles.pricingTitle}>Choose your credits</Text>
          <Pressable accessibilityLabel="Fermer" style={styles.headerButton} onPress={() => close(onClose)}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
        </View>
        <Text style={styles.pricingSub}>Enjoy all our features with AI credits</Text>

        <View style={styles.packRow}>
          {CREDIT_PACKS.map((pack) => {
            const isSelected = pack.credits === selectedPack;
            return (
              <Pressable
                key={pack.credits}
                style={[styles.packCard, isSelected && styles.packCardSelected]}
                onPress={() => onSelectPack(pack.credits)}
              >
                <Text style={styles.packNumber}>{pack.credits}</Text>
                <Text style={styles.packLabel}>credits</Text>
                <Text style={styles.packPrice}>{pack.price}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.pricingCta} onPress={() => close(onContinue)}>
          <Text style={styles.pricingCtaLabel}>Continue with {selectedPack} credits</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

type RechargeProps = {
  onClose: () => void;
  onContinue: (packCredits: number) => void;
};

export function RechargeModal({ onClose, onContinue }: RechargeProps) {
  const [selectedPack, setSelectedPack] = useState(50);
  const { opacity, translateY, close } = useSheetAnimation();

  return (
    <Animated.View style={[styles.scrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[styles.rechargeSheet, { opacity, transform: [{ translateY }] }]}
        pointerEvents="box-none"
      >
        <View style={styles.pricingHeader}>
          <Text style={styles.rechargeTitle}>Recharge your{'\n'}AI credits</Text>
          <Pressable accessibilityLabel="Fermer" style={styles.headerButton} onPress={() => close(onClose)}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.rechargeOptions}>
          {CREDIT_PACKS.map((pack) => {
            const isSelected = pack.credits === selectedPack;
            return (
              <Pressable
                key={pack.credits}
                style={[styles.rechargeRow, isSelected && styles.rechargeRowSelected]}
                onPress={() => setSelectedPack(pack.credits)}
              >
                <Text style={styles.rechargeRowNumber}>{pack.credits}</Text>
                <Text style={styles.rechargeRowLabel}>AI credits</Text>
                <View style={styles.radioOuter}>
                  {isSelected ? <View style={styles.radioInner} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.pricingCta} onPress={() => close(() => onContinue(selectedPack))}>
          <Text style={styles.pricingCtaLabel}>Continue with {selectedPack} credits</Text>
        </Pressable>
        <Pressable style={styles.laterButton} onPress={() => close(onClose)}>
          <Text style={styles.laterLabel}>Later</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  paywallRoot: {
    flex: 1,
    backgroundColor: colors.lavenderLight,
    paddingHorizontal: spacing.screenPadding,
  },
  paywallHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paywallHeaderTitle: {
    flex: 1,
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
    textAlign: 'center',
  },
  paywallTitle: {
    fontFamily: fontFamily.displayRegular,
    fontSize: 30,
    lineHeight: 38,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  paywallCollage: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  paywallPhoto: {
    width: 150,
    height: 172,
    borderRadius: radius.card,
  },
  paywallOutfitCard: {
    width: 118,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.sm,
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 28,
  },
  benefits: {
    marginTop: spacing.xl,
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  benefitText: {
    flex: 1,
    fontFamily: fontFamily.uiRegular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  benefitCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paywallCta: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  paywallCtaLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
    zIndex: 45,
  },
  pricingSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  pricingHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pricingTitle: {
    flex: 1,
    fontFamily: fontFamily.uiBold,
    fontSize: 19,
    color: colors.ink,
    textAlign: 'center',
    paddingTop: 8,
  },
  pricingSub: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  packRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  packCard: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.card,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  packCardSelected: {
    backgroundColor: colors.lavenderLight,
    borderColor: colors.lavenderStrong,
  },
  packNumber: {
    fontFamily: fontFamily.uiBold,
    fontSize: 30,
    color: colors.ink,
  },
  packLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.ink,
  },
  packPrice: {
    fontFamily: fontFamily.uiRegular,
    fontSize: fontSize.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  pricingCta: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  pricingCtaLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: fontSize.body,
    color: colors.ink,
  },
  rechargeSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  rechargeTitle: {
    flex: 1,
    fontFamily: fontFamily.uiBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.ink,
  },
  rechargeOptions: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  rechargeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.field,
    paddingHorizontal: spacing.md,
    height: 58,
  },
  rechargeRowSelected: {
    backgroundColor: '#F4FFD6',
  },
  rechargeRowNumber: {
    fontFamily: fontFamily.uiBold,
    fontSize: 19,
    color: colors.ink,
  },
  rechargeRowLabel: {
    flex: 1,
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    color: colors.textSecondary,
  },
  radioOuter: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.ink,
  },
  laterButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  laterLabel: {
    fontFamily: fontFamily.uiMedium,
    fontSize: 15,
    color: colors.ink,
  },
});
