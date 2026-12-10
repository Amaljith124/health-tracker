// Stack of toasts rendered by NotificationContext. Tap a toast to close it early.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '../../constants/Colors';
import styles from './toastStyles';

type Item = { id: number; type: 'SUCCESS' | 'ERROR' | 'INFO'; title: string; message: string };

const typeColors = { SUCCESS: Colors.success, ERROR: Colors.error, INFO: Colors.info };

export default function Toast({ items, onClose }: { items: Item[]; onClose: (id: number) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { top: insets.top + 8 }]} pointerEvents="box-none">
      {items.map((item) => (
        <Pressable key={item.id} onPress={() => onClose(item.id)} style={[styles.toast, { borderLeftColor: typeColors[item.type] }]}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.message}>{item.message}</Text>
        </Pressable>
      ))}
    </View>
  );
}
