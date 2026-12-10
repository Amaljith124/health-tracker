// In-app confirm dialog for destructive actions (never Alert / window.confirm).
import React from 'react';
import { Modal, Text, View } from 'react-native';
import AppButton from '../appButton/AppButton';
import TextCopy from '../../constants/Text';
import styles from './confirmDialogStyles';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({ visible, title, message, confirmLabel = TextCopy.common.delete, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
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
        </View>
      </View>
    </Modal>
  );
}
