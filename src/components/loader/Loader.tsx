// Full-screen spinner shown by LoaderContext.
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import Colors from '../../constants/Colors';
import styles from './loaderStyles';

export default function Loader({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <View style={styles.overlay} pointerEvents="auto">
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  } else {
    return null;
  }
}
