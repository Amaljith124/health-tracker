// Three tiles: protein (highlighted, it is the one the person follows), carbs and fat, in grams.
// A null value means the food has no macros; it shows a dash.
import React from 'react';
import { Text, View } from 'react-native';
import useThemedStyles from '../../hooks/useThemedStyles';
import TextCopy from '../../constants/Text';
import { formatGrams } from '../../utils/Calories';
import makeStyles from './macroRowStyles';

type Props = { protein: number | null; carbs: number | null; fat: number | null };

const gramsText = (grams: number | null): string => (grams === null ? '–' : formatGrams(grams) + ' ' + TextCopy.macros.g);

export default function MacroRow({ protein, carbs, fat }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row}>
      <View style={[styles.tile, styles.proteinTile]}>
        <Text style={[styles.value, styles.proteinValue]}>{gramsText(protein)}</Text>
        <Text style={[styles.label, styles.proteinLabel]}>{TextCopy.macros.protein}</Text>
      </View>
      <View style={styles.tile}>
        <Text style={styles.value}>{gramsText(carbs)}</Text>
        <Text style={styles.label}>{TextCopy.macros.carbs}</Text>
      </View>
      <View style={styles.tile}>
        <Text style={styles.value}>{gramsText(fat)}</Text>
        <Text style={styles.label}>{TextCopy.macros.fat}</Text>
      </View>
    </View>
  );
}
