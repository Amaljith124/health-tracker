// Gradient header card (with a glass sheen and edge) with a big number, an optional goal line with a progress bar, and up to three
// small stats underneath.
import React from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn } from 'react-native-reanimated';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import { bigNumberFontScale, motion } from '../../styles/theme';
import { clear } from '../../constants/Colors';
import makeStyles from './heroCardStyles';

type Stat = { label: string; value: string };

type Props = { label: string; value: string; unit: string; stats: Stat[]; caption?: string; progress?: number; warn?: boolean };

export default function HeroCard({ label, value, unit, stats, caption, progress, warn = false }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(motion.enter)}>
      <LinearGradient colors={[colors.heroStart, colors.heroEnd]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <LinearGradient colors={[colors.heroSheen, clear]} style={styles.sheen} pointerEvents="none" />
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value} maxFontSizeMultiplier={bigNumberFontScale}>
          {value} <Text style={styles.unit}>{unit}</Text>
        </Text>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
        {progress !== undefined ? (
          <View style={styles.track}>
            <View style={[styles.fill, warn ? styles.fillWarn : null, { width: Math.round(progress * 100) + '%' }]} />
          </View>
        ) : null}
        <View style={styles.stats}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.stat}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </Animated.View>
  );
}
