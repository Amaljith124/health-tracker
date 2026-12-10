// A headline number with a label and icon (used on the dashboard instead of a chart for single values).
import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import { motion } from '../../styles/theme';
import makeStyles from './statTileStyles';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function StatTile({ label, value, icon }: { label: string; value: string; icon: IconName; index?: number }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.tile}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </Animated.View>
  );
}
