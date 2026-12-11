// The app's button. "primary" is filled, "secondary" is soft-tinted, "danger" is red, "ghost" is text only.
import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PressableScale from '../pressableScale/PressableScale';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import makeStyles from './appButtonStyles';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = { title: string; onPress: () => void; variant?: Variant; disabled?: boolean; icon?: IconName };

export default function AppButton({ title, onPress, variant = 'primary', disabled = false, icon }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const textColors = { primary: colors.onPrimary, secondary: colors.primaryDark, danger: colors.error, ghost: colors.primary };
  return (
    <PressableScale onPress={onPress} disabled={disabled} onColor={variant === 'primary'} accessibilityLabel={title} accessibilityState={{ disabled: disabled }} style={[styles.button, styles[variant], disabled ? styles.disabled : null]}>
      <View style={styles.inner}>
        {icon ? <Ionicons name={icon} size={18} color={textColors[variant]} /> : null}
        <Text style={[styles.text, { color: textColors[variant] }]}>{title}</Text>
      </View>
    </PressableScale>
  );
}
