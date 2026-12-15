import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, spacing } from '../theme/tokens';

export type SlidingTabItem = {
  key: string;
  label: string;
};

type Props = {
  tabs: SlidingTabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  labelStyle?: StyleProp<TextStyle>;
  activeLabelStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  underlineColor?: string;
};

/**
 * Equal-segment tabs with a sliding underline indicator.
 * The bar springs from the previous tab to the new one — arriving from
 * the left when moving right, from the right when moving left.
 */
export default function SlidingTabs({
  tabs,
  activeKey,
  onChange,
  labelStyle,
  activeLabelStyle,
  containerStyle,
  underlineColor = colors.ink,
}: Props) {
  const [containerWidth, setContainerWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const initialized = useRef(false);

  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.key === activeKey),
  );
  const segmentWidth = tabs.length > 0 ? containerWidth / tabs.length : 0;

  useEffect(() => {
    if (segmentWidth <= 0) return;
    const target = activeIndex * segmentWidth;
    if (!initialized.current) {
      translateX.setValue(target);
      initialized.current = true;
      return undefined;
    }
    const spring = Animated.spring(translateX, {
      toValue: target,
      damping: 20,
      stiffness: 260,
      mass: 0.8,
      useNativeDriver: false,
    });
    spring.start();
    return () => spring.stop();
  }, [activeIndex, segmentWidth, translateX]);

  return (
    <View
      style={[styles.container, containerStyle]}
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
    >
      <View style={styles.row}>
        {tabs.map((tab) => {
          const isActive = tab.key === activeKey;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={styles.tab}
              onPress={() => onChange(tab.key)}
            >
              <Text style={[labelStyle, isActive && activeLabelStyle]} numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {segmentWidth > 0 ? (
        <Animated.View
          style={[
            styles.indicator,
            { width: segmentWidth, backgroundColor: underlineColor, transform: [{ translateX }] },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  indicator: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: 2.5,
    borderRadius: 2,
  },
});
