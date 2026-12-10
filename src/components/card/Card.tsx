// Rounded surface with an optional title, used to group content. Fades in quickly when it appears.
import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import useThemedStyles from '../../hooks/useThemedStyles';
import { motion } from '../../styles/theme';
import makeStyles from './cardStyles';

type Props = { title?: string; subtitle?: string; right?: React.ReactNode; index?: number; children: React.ReactNode };

export default function Card({ title, subtitle, right, children }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Animated.View
      entering={FadeIn.duration(motion.enter)}
      style={styles.card}
    >
      {title ? (
        <View style={styles.header}>
          <View style={styles.titles}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {right}
        </View>
      ) : null}
      {children}
    </Animated.View>
  );
}
