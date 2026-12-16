// One line of a check list: a green tick or a red cross, then the label (used by the Lock screen phone check).
import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import makeStyles from './statusRowStyles';

type Props = { label: string; ok: boolean };

export default function StatusRow({ label, ok }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityLabel={label} accessibilityState={{ checked: ok }}>
      <Ionicons name={ok ? 'checkmark-circle' : 'close-circle'} size={20} color={ok ? colors.success : colors.error} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}
