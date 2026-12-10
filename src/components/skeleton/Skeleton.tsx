// A grey placeholder block that gently pulses while the real content loads.
import React, { useEffect } from 'react';
import { DimensionValue, StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import useThemedStyles from '../../hooks/useThemedStyles';
import makeStyles from './skeletonStyles';

type Props = { width?: DimensionValue; height: number; round?: boolean; style?: StyleProp<ViewStyle> };

export default function Skeleton({ width = '100%', height, round = false, style }: Props) {
  const styles = useThemedStyles(makeStyles);
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.45, { duration: 700, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.block, round ? styles.round : null, { width: width, height: height }, animatedStyle, style]} />;
}
