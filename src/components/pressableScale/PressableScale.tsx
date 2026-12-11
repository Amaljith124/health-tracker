// The base of every tappable surface. Press feedback follows the platform: a ripple on Android
// (clipped to the rounded corners), a short 0.97 scale elsewhere. No springs, so it never wobbles.
// Reduced motion is respected by Reanimated (timing animations default to the system setting).
import React from 'react';
import { Platform, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { motion } from '../../styles/theme';
import { useTheme } from '../../contexts/ThemeContext';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const isAndroid = Platform.OS === 'android';

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; scaleTo?: number; onColor?: boolean };

export default function PressableScale({ style, scaleTo = 0.97, onColor = false, children, ...rest }: Props) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const pressIn = () => {
    if (isAndroid) {
      // the ripple is the feedback
    } else {
      scale.value = withTiming(scaleTo, { duration: motion.press });
    }
  };

  const pressOut = () => {
    if (isAndroid) {
      // the ripple is the feedback
    } else {
      scale.value = withTiming(1, { duration: motion.press });
    }
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      android_ripple={{ color: onColor ? colors.rippleOnColor : colors.ripple, foreground: true }}
      onPressIn={pressIn}
      onPressOut={pressOut}
      style={[style, isAndroid ? { overflow: 'hidden' } : animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
