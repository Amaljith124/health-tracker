// Full-screen spinner shown by LoaderContext. Fades in, so quick database reads don't flash it.
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import makeStyles from './loaderStyles';

export default function Loader({ visible }: { visible: boolean }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  if (visible) {
    return (
      <Animated.View entering={FadeIn.delay(250).duration(200)} exiting={FadeOut.duration(150)} style={styles.overlay}>
        <View style={styles.box}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </Animated.View>
    );
  } else {
    return null;
  }
}
