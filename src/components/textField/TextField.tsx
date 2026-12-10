// Labelled text input; the border lights up in the theme colour while focused.
import React, { useState } from 'react';
import { KeyboardTypeOptions, Text, TextInput, View } from 'react-native';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import makeStyles from './textFieldStyles';

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  autoFocus?: boolean;
  suffix?: string;
};

export default function TextField({ label, value, onChangeText, placeholder, keyboardType = 'default', autoFocus = false, suffix }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused ? styles.boxFocused : null]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={keyboardType}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={colors.primary}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}
