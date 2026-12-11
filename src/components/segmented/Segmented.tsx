// Segmented control (e.g. System / Light / Dark). The highlight slides to the chosen option.
import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { motion } from '../../styles/theme';
import useThemedStyles from '../../hooks/useThemedStyles';
import makeStyles from './segmentedStyles';
import { selectHaptic } from '../../device/Haptics';

type Option = { value: string; label: string };

export default function Segmented({ options, value, onChange }: { options: Option[]; value: string; onChange: (value: string) => void }) {
  const styles = useThemedStyles(makeStyles);
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const segmentWidth = width / options.length;
  const thumbStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: withTiming(index * segmentWidth, { duration: motion.enter }) }],
  }));
  return (
    <View style={styles.track} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width - 8)}>
      {width > 0 ? <Animated.View style={[styles.thumb, thumbStyle]} /> : null}
      {options.map((option) => (
        <Pressable
          key={option.value}
          style={styles.segment}
          accessibilityRole="button"
          accessibilityState={{ selected: option.value === value }}
          onPress={() => {
            selectHaptic();
            onChange(option.value);
          }}
        >
          <Text style={[styles.text, option.value === value ? styles.selectedText : null]}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
