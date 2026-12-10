// A Pressable that shrinks slightly while pressed: the base of every tappable surface.
import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { motion } from '../../styles/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; scaleTo?: number };

export default function PressableScale({ style, scaleTo = 0.98, children, ...rest }: Props) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={() => { scale.value = withTiming(scaleTo, { duration: motion.press }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: motion.press }); }}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
