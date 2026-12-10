// Rounded surface with an optional title, used to group content. Fades up into place when it appears;
// pass `index` to stagger cards in a list.
import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import useThemedStyles from '../../hooks/useThemedStyles';
import { motion } from '../../styles/theme';
import makeStyles from './cardStyles';

type Props = { title?: string; subtitle?: string; right?: React.ReactNode; index?: number; children: React.ReactNode };

export default function Card({ title, subtitle, right, index = 0, children }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Animated.View
      entering={FadeInDown.duration(motion.enter).delay(index * motion.stagger)}
      layout={LinearTransition.springify().damping(18)}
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
