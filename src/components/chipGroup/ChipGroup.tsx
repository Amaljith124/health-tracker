// Single-choice row of chips (the dropdown stand-in on a phone).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import styles from './chipGroupStyles';

type Option = { value: string; label: string };

export default function ChipGroup({ options, value, onChange }: { options: Option[]; value: string; onChange: (value: string) => void }) {
  return (
    <View style={styles.row}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          style={[styles.chip, option.value === value ? styles.selected : null]}
        >
          <Text style={[styles.text, option.value === value ? styles.selectedText : null]}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
