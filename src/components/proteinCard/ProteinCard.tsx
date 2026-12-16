// The day's protein, front and centre on Meals: grams eaten against the person's own target (with a
// bar), then carbs and fat. Without a target it shows the total and points to Profile.
import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import PressableScale from '../pressableScale/PressableScale';
import useThemedStyles from '../../hooks/useThemedStyles';
import { bigNumberFontScale, motion } from '../../styles/theme';
import TextCopy from '../../constants/Text';
import { formatGrams } from '../../utils/Calories';
import makeStyles from './proteinCardStyles';

type Props = { protein: number; carbs: number; fat: number; target: number | null; missing: boolean; onSetTarget: () => void };

export default function ProteinCard({ protein, carbs, fat, target, missing, onSetTarget }: Props) {
  const styles = useThemedStyles(makeStyles);
  let caption = TextCopy.macros.noTarget;
  if (target) {
    const left = Math.round(target - protein);
    caption = (left > 0 ? left + ' ' + TextCopy.macros.g + ' ' + TextCopy.macros.left : TextCopy.macros.reached) + '  ·  ' + TextCopy.macros.of + ' ' + target + ' ' + TextCopy.macros.g;
  } else {
    // no target: the caption invites the person to set one
  }
  return (
    <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.main}>
          <Text style={styles.label}>{TextCopy.macros.eaten}</Text>
          <Text style={styles.value} maxFontSizeMultiplier={bigNumberFontScale}>
            {formatGrams(protein)} <Text style={styles.unit}>{TextCopy.macros.g}</Text>
          </Text>
        </View>
        <View style={styles.side}>
          <Text style={styles.sideValue}>{formatGrams(carbs)} {TextCopy.macros.g}</Text>
          <Text style={styles.sideLabel}>{TextCopy.macros.carbs}</Text>
          <Text style={[styles.sideValue, styles.sideGap]}>{formatGrams(fat)} {TextCopy.macros.g}</Text>
          <Text style={styles.sideLabel}>{TextCopy.macros.fat}</Text>
        </View>
      </View>
      {target ? (
        <View style={styles.track}>
          <View style={[styles.fill, { width: Math.round(Math.min(protein / target, 1) * 100) + '%' }]} />
        </View>
      ) : null}
      {target ? (
        <Text style={styles.caption}>{caption}</Text>
      ) : (
        <PressableScale onPress={onSetTarget} hitSlop={8}>
          <Text style={[styles.caption, styles.link]}>{caption}</Text>
        </PressableScale>
      )}
      {missing ? <Text style={styles.note}>{TextCopy.macros.unknown}</Text> : null}
    </Animated.View>
  );
}
