// One line in a list: title + detail on the left, value and a remove icon on the right.
// Slides in when added and fades out when removed.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight, FadeOutLeft, LinearTransition } from 'react-native-reanimated';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import makeStyles from './entryRowStyles';

type Props = { title: string; detail: string; value: string; onDelete?: () => void; onPress?: () => void };

export default function EntryRow({ title, detail, value, onDelete, onPress }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <Animated.View entering={FadeInRight.duration(260)} exiting={FadeOutLeft.duration(200)} layout={LinearTransition}>
      <Pressable style={styles.row} onPress={onPress} disabled={!onPress}>
        <View style={styles.texts}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {detail ? <Text style={styles.detail} numberOfLines={2}>{detail}</Text> : null}
        </View>
        <Text style={styles.value}>{value}</Text>
        {onDelete ? (
          <Pressable onPress={onDelete} hitSlop={10} style={styles.delete}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}
