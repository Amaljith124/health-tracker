// Multiple-choice row of chips: tap to add or remove a value (used for muscle groups).
import React from 'react';
import { Text, View } from 'react-native';
import PressableScale from '../pressableScale/PressableScale';
import useThemedStyles from '../../hooks/useThemedStyles';
import makeStyles from '../chipGroup/chipGroupStyles';
import { selectHaptic } from '../../device/Haptics';

type Props = { options: string[]; values: string[]; onChange: (values: string[]) => void };

export default function MultiChipGroup({ options, values, onChange }: Props) {
  const styles = useThemedStyles(makeStyles);

  const toggle = (option: string) => {
    selectHaptic();
    if (values.includes(option)) {
      onChange(values.filter((value) => value !== option));
    } else {
      onChange([...values, option]);
    }
  };

  return (
    <View style={styles.row}>
      {options.map((option) => (
        <PressableScale key={option} onPress={() => toggle(option)} accessibilityState={{ selected: values.includes(option) }} style={[styles.chip, values.includes(option) ? styles.selected : null]}>
          <Text style={[styles.text, values.includes(option) ? styles.selectedText : null]}>{option}</Text>
        </PressableScale>
      ))}
    </View>
  );
}
