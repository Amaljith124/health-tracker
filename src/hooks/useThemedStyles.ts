// Builds a component's StyleSheet from the current palette, rebuilt only when the theme changes.
// Every <name>Styles.ts exports `(colors: Palette) => StyleSheet.create({...})`.
import { useMemo } from 'react';
import { Palette } from '../constants/Colors';
import { useTheme } from '../contexts/ThemeContext';

export default function useThemedStyles<T>(makeStyles: (colors: Palette) => T): T {
  const { colors } = useTheme();
  return useMemo(() => makeStyles(colors), [colors, makeStyles]);
}
