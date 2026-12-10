// In-app confirm dialog for destructive actions (never Alert / window.confirm). Fades in.
import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { motion } from '../../styles/theme';
import AppButton from '../appButton/AppButton';
import TextCopy from '../../constants/Text';
import useThemedStyles from '../../hooks/useThemedStyles';
import makeStyles from './confirmDialogStyles';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({ visible, title, message, confirmLabel = TextCopy.common.delete, onConfirm, onCancel }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(motion.fast)} style={styles.backdrop}>
        <Pressable style={styles.dismiss} onPress={onCancel} />
        <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <View style={styles.action}>
              <AppButton title={TextCopy.common.cancel} variant="secondary" onPress={onCancel} />
            </View>
            <View style={styles.action}>
              <AppButton title={confirmLabel} variant="danger" onPress={onConfirm} />
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
