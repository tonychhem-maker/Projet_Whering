import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius } from '../theme/tokens';

export type ClothingIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

type Props = {
  bg: string;
  icon: ClothingIconName;
  size?: number;
  iconSize?: number;
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
};

/** Fake garment visual (colored block + clothing icon) standing in for item photos. */
export default function FakeVisual({ bg, icon, size = 96, iconSize, iconColor = '#242424', style }: Props) {
  return (
    <View
      style={[
        styles.base,
        { width: size, height: size, backgroundColor: bg, borderRadius: radius.field },
        style,
      ]}
    >
      <MaterialCommunityIcons name={icon} size={iconSize ?? size * 0.52} color={iconColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
