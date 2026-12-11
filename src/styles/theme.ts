// Sizes shared by every StyleSheet (the React Native stand-in for variables.scss).
import { Platform, TextStyle, ViewStyle } from 'react-native';
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const fontSize = {
  tiny: 11,
  small: 13,
  body: 15,
  title: 17,
  heading: 22,
  big: 34,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};

// Numbers that change (calories, minutes, kg) use equal-width digits so they don't jump around.
export const tabularNumbers: TextStyle = { fontVariant: ['tabular-nums'] };

// Cards lift with a soft shadow on iOS and a low elevation on Android (iOS shadows do nothing there).
export const cardLift = (shadowColor: string): ViewStyle =>
  Platform.select<ViewStyle>({
    ios: { shadowColor: shadowColor, shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
    android: { elevation: 1 },
    default: {},
  });

// Text that may grow with the phone's font size setting, capped where big numbers would break the layout.
export const bigNumberFontScale = 1.4;

// Animation timings (ms) so every screen moves the same way.
// Kept short and without springs so screens feel instant, not bouncy.
export const motion = {
  enter: 180,
  fast: 120,
  press: 90,
};
