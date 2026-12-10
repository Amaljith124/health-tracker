// Stack of toasts rendered by NotificationContext. They slide down from the top; tap to close early.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeOutUp, LinearTransition, SlideInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import makeStyles from './toastStyles';

type Item = { id: number; type: 'SUCCESS' | 'ERROR' | 'INFO'; title: string; message: string };

const icons = { SUCCESS: 'checkmark-circle', ERROR: 'alert-circle', INFO: 'information-circle' } as const;

export default function Toast({ items, onClose }: { items: Item[]; onClose: (id: number) => void }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const typeColors = { SUCCESS: colors.success, ERROR: colors.error, INFO: colors.info };
  return (
    <View style={[styles.container, { top: insets.top + 8 }]} pointerEvents="box-none">
      {items.map((item) => (
        <Animated.View key={item.id} entering={SlideInUp.springify().damping(16)} exiting={FadeOutUp.duration(200)} layout={LinearTransition}>
          <Pressable onPress={() => onClose(item.id)} style={styles.toast}>
            <Ionicons name={icons[item.type]} size={22} color={typeColors[item.type]} />
            <View style={styles.texts}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.message}>{item.message}</Text>
            </View>
          </Pressable>
        </Animated.View>
      ))}
    </View>
  );
}
