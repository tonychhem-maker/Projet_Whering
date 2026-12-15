import { StyleSheet, Text, View } from 'react-native';

import { colors, fontFamily } from '../theme/tokens';

type Props = {
  size?: number;
  label?: string;
};

/** Avatar circle with cyan progress ring and completion badge (app profile pattern). */
export default function AvatarBadge({ size = 56, label = '65%' }: Props) {
  const badgeFontSize = size >= 64 ? 13 : 10;
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      >
        <View
          style={[
            styles.inner,
            {
              width: size - 6,
              height: size - 6,
              borderRadius: (size - 6) / 2,
            },
          ]}
        >
          <Text style={[styles.initial, { fontSize: size * 0.42 }]}>T</Text>
        </View>
      </View>
      <View style={[styles.badge, { minWidth: size * 0.72 }]}>
        <Text style={[styles.badgeText, { fontSize: badgeFontSize }]}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 3,
    borderColor: colors.accentCyan,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  inner: {
    backgroundColor: colors.lavenderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontFamily: fontFamily.displaySemiBold,
    color: colors.surface,
  },
  badge: {
    position: 'absolute',
    bottom: -6,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    shadowColor: colors.ink,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  badgeText: {
    fontFamily: fontFamily.uiSemiBold,
    color: colors.ink,
  },
});
