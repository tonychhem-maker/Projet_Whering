import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PhotoVisual from '../../components/PhotoVisual';
import { useSheetAnimation } from '../../components/ScreenTransition';
import { colors, fontFamily, fontSize, radius, spacing } from '../../theme/tokens';

export const CREDIT_PACKS = [
  { credits: 10, price: '€2.99' },
  { credits: 50, price: '€6.99', save: 'SAVE 53%' },
  { credits: 100, price: '€11.99', save: 'SAVE 60%' },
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
        <Pressable accessibilityLabel="Close" style={styles.headerButton} onPress={onClose}>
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
        <Text style={styles.paywallCtaLabel}>Lifetime buy for 9.99 €</Text>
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
          <Pressable accessibilityLabel="Close" style={styles.headerButton} onPress={() => close(onClose)}>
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
  credits: number;
  onClose: () => void;
  onContinue: (packCredits: number) => void;
};

export function RechargeModal({ credits, onClose, onContinue }: RechargeProps) {
  const insets = useSafeAreaInsets();
  const [selectedPack, setSelectedPack] = useState(50);
  const { opacity, translateY, close } = useSheetAnimation();
  const selectedPrice =
    CREDIT_PACKS.find((pack) => pack.credits === selectedPack)?.price ?? '€6.99';

  return (
    <Animated.View style={[styles.scrim, { opacity }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => close(onClose)} />
      <Animated.View
        style={[
          styles.rechargeSheet,
          { paddingBottom: insets.bottom + spacing.xl, opacity, transform: [{ translateY }] },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.rechargeTopRow}>
          <View style={styles.creditsPill}>
            <MaterialCommunityIcons
              name="star-four-points"
              size={18}
              color={colors.lavenderStrong}
            />
            <Text style={styles.creditsPillLabel}>{credits}</Text>
          </View>
        </View>

        <Text style={styles.rechargeTitle}>Choose your credits</Text>
        <Text style={styles.rechargeSubtitle}>
          Enjoy early-access pricing during our Beta phase.
        </Text>

        <View style={styles.packCardsRow}>
          {CREDIT_PACKS.map((pack) => {
            const isSelected = pack.credits === selectedPack;
            return (
              <Pressable
                key={pack.credits}
                accessibilityLabel={`Select ${pack.credits} credits`}
                style={[styles.creditCard, isSelected && styles.creditCardSelected]}
                onPress={() => setSelectedPack(pack.credits)}
              >
                {'save' in pack && pack.save ? (
                  <View
                    style={[
                      styles.saveBadge,
                      isSelected ? styles.saveBadgeSelected : styles.saveBadgeIdle,
                    ]}
                  >
                    <Text style={styles.saveBadgeLabel}>{pack.save}</Text>
                  </View>
                ) : null}
                <Text style={styles.creditCardNumber}>{pack.credits}</Text>
                <Text style={styles.creditCardLabel}>Credits</Text>
                <Text style={styles.creditCardPrice}>{pack.price}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.pricingCta} onPress={() => close(() => onContinue(selectedPack))}>
          <Text style={styles.pricingCtaLabel}>
            Get {selectedPack} for {selectedPrice}
          </Text>
        </Pressable>
        <Text style={styles.rechargeFooter}>One-time payment. Does not renew automatically.</Text>
        <Text style={styles.rechargeFooterLinks}>Terms · Privacy · How credits work</Text>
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  rechargeTopRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  creditsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  creditsPillLabel: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 15,
    color: colors.ink,
  },
  rechargeTitle: {
    fontFamily: fontFamily.uiBold,
    fontSize: 23,
    lineHeight: 29,
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  rechargeSubtitle: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    lineHeight: 19,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  packCardsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.xl,
    paddingTop: spacing.xs,
  },
  creditCard: {
    flex: 1,
    minHeight: 126,
    backgroundColor: colors.bgAlt,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  creditCardSelected: {
    backgroundColor: '#F2ECFF',
    borderColor: '#D8C3FF',
  },
  saveBadge: {
    position: 'absolute',
    top: -11,
    alignSelf: 'center',
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBadgeSelected: {
    backgroundColor: colors.lavenderMid,
  },
  saveBadgeIdle: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#C9C9C9',
  },
  saveBadgeLabel: {
    fontFamily: fontFamily.monoBold,
    fontSize: 8.5,
    letterSpacing: 0.4,
    color: colors.ink,
  },
  creditCardNumber: {
    fontFamily: fontFamily.uiBold,
    fontSize: 28,
    lineHeight: 32,
    color: colors.ink,
  },
  creditCardLabel: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 13,
    color: colors.ink,
    marginTop: 2,
  },
  creditCardPrice: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 14,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  rechargeFooter: {
    fontFamily: fontFamily.uiRegular,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  rechargeFooterLinks: {
    fontFamily: fontFamily.uiSemiBold,
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 1,
  },
});
