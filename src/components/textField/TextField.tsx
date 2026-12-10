// Labelled text input.
import React from 'react';
import { KeyboardTypeOptions, Text, TextInput, View } from 'react-native';
import Colors from '../../constants/Colors';
import styles from './textFieldStyles';

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  autoFocus?: boolean;
};

export default function TextField({ label, value, onChangeText, placeholder, keyboardType = 'default', autoFocus = false }: Props) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        keyboardType={keyboardType}
        autoFocus={autoFocus}
      />
    </View>
  );
}
