// One-line, sideways-scrolling row of muscle group chips ("All", chest, back...) that filters an
// exercise list. Single choice; '' means all.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import PressableScale from '../pressableScale/PressableScale';
import useThemedStyles from '../../hooks/useThemedStyles';
import { selectHaptic } from '../../device/Haptics';
import TextCopy from '../../constants/Text';
import makeStyles from './muscleFilterStyles';

type Props = { groups: string[]; value: string; onChange: (value: string) => void };

export default function MuscleFilter({ groups, value, onChange }: Props) {
  const styles = useThemedStyles(makeStyles);
  const options = [{ value: '', label: TextCopy.muscleFilter.all }, ...groups.map((group) => ({ value: group, label: group }))];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row} keyboardShouldPersistTaps="handled">
      {options.map((option) => (
        <PressableScale
          key={option.value}
          style={[styles.chip, option.value === value ? styles.selected : null]}
          accessibilityState={{ selected: option.value === value }}
          onPress={() => {
            selectHaptic();
            onChange(option.value);
          }}
        >
          <Text style={[styles.text, option.value === value ? styles.selectedText : null]}>{option.label}</Text>
        </PressableScale>
      ))}
    </ScrollView>
  );
}
