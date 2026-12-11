// Floating action button in the bottom-right corner; fades in when the screen opens.
import React from 'react';
import { Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { motion } from '../../styles/theme';
import PressableScale from '../pressableScale/PressableScale';
import { tapHaptic } from '../../device/Haptics';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import makeStyles from './fabStyles';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function Fab({ label, icon, onPress }: { label: string; icon: IconName; onPress: () => void }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.wrap}>
      <PressableScale
        onPress={() => {
          tapHaptic();
          onPress();
        }}
        style={styles.fab}
        onColor
        accessibilityLabel={label}
      >
        <Ionicons name={icon} size={22} color={colors.onPrimary} />
        <Text style={styles.label}>{label}</Text>
      </PressableScale>
    </Animated.View>
  );
}
