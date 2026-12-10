// Single-choice row of chips (the dropdown stand-in on a phone).
import React from 'react';
import { Text, View } from 'react-native';
import PressableScale from '../pressableScale/PressableScale';
import useThemedStyles from '../../hooks/useThemedStyles';
import makeStyles from './chipGroupStyles';

type Option = { value: string; label: string };

export default function ChipGroup({ options, value, onChange }: { options: Option[]; value: string; onChange: (value: string) => void }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row}>
      {options.map((option) => (
        <PressableScale
          key={option.value}
          onPress={() => onChange(option.value)}
          style={[styles.chip, option.value === value ? styles.selected : null]}
        >
          <Text style={[styles.text, option.value === value ? styles.selectedText : null]}>{option.label}</Text>
        </PressableScale>
      ))}
    </View>
  );
}
