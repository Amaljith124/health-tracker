// The app's button. "primary" is filled, "secondary" is outlined, "danger" is red text.
import React from 'react';
import { Pressable, Text } from 'react-native';
import styles from './appButtonStyles';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
};

export default function AppButton({ title, onPress, variant = 'primary', disabled = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, styles[variant], disabled ? styles.disabled : null, pressed ? styles.pressed : null]}
    >
      <Text style={[styles.text, styles[variant + 'Text' as 'primaryText']]}>{title}</Text>
    </Pressable>
  );
}
