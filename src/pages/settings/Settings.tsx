// Settings page: daily reminder times, and backup / restore.
// - Reminders are scheduled on the phone (device/Reminders.ts) and saved in settings so they survive a restore.
// - Google Drive backup keeps one file in the hidden app folder of the person's Drive. It needs the
//   installed app (not Expo Go) and the Google client id in config/Config.ts.
// - File backup works everywhere and is the fallback.
// Restoring replaces all data, so it always asks first.
import React, { useCallback, useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Card from '../../components/card/Card';
import AppButton from '../../components/appButton/AppButton';
import TextField from '../../components/textField/TextField';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useLoader } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { exportAllDataRequest, getSettingsRequest, importAllDataRequest, saveSettingRequest } from '../../datastore/Datastore';
import { downloadBackupRequest, uploadBackupRequest } from '../../webservices/Webservice';
import { GoogleUser, isExpoGo, isGoogleConfigured, restoreGoogleSession, signInWithGoogle, signOutOfGoogle } from '../../session/User';
import { cancelRemindersRequest, scheduleRemindersRequest } from '../../device/Reminders';
import { pickBackupFileRequest, shareBackupFileRequest } from '../../device/BackupFile';
import { defaultReminders } from '../../constants/data';
import Colors from '../../constants/Colors';
import TextCopy from '../../constants/Text';
import { parseTime, timeToShow } from '../../utils/Date';
import { BackupData, Reminder } from '../../types/Models';
import pageStyles from '../../styles/pageStyles';
import styles from './settingsStyles';

export default function Settings() {
  const { showLoader, hideLoader } = useLoader();
  const notify = useNotification();
  const [remindersOn, setRemindersOn] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>(defaultReminders);
  const [timeTexts, setTimeTexts] = useState<Record<string, string>>({});
  const [googleUser, setGoogleUser] = useState<GoogleUser | null>(null);
  const [pendingRestore, setPendingRestore] = useState<BackupData | null>(null);

  const showError = (step: string, error: any) => {
    console.error('[Settings.' + step + '] failed', error);
    hideLoader();
    notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
  };

  const loadSettings = () => {
    getSettingsRequest()
      .then((settings) => {
        const saved: Reminder[] = settings.reminders ? JSON.parse(settings.reminders) : defaultReminders;
        setReminders(saved);
        setRemindersOn(settings.remindersEnabled === 'true');
        const texts: Record<string, string> = {};
        saved.forEach((reminder) => {
          texts[reminder.id] = timeToShow(reminder.hour, reminder.minute);
        });
        setTimeTexts(texts);
      })
      .catch((error) => showError('loadSettings', error));
    restoreGoogleSession()
      .then((user) => setGoogleUser(user))
      .catch((error) => {
        // not signed in any more: show the sign-in button
        console.error('[Settings.loadSettings] restore google session failed', error);
        setGoogleUser(null);
      });
  };

  // Turns reminders on (with the typed times) or off, and remembers the choice.
  const applyReminders = (enable: boolean) => {
    const updated: Reminder[] = [];
    let invalid = false;
    reminders.forEach((reminder) => {
      const time = parseTime(timeTexts[reminder.id] ? timeTexts[reminder.id] : '');
      if (time) {
        updated.push({ ...reminder, hour: time.hour, minute: time.minute });
      } else {
        invalid = true;
      }
    });
    if (invalid) {
      notify({ type: 'ERROR', message: TextCopy.settings.invalidTime, title: TextCopy.common.errorTitle });
    } else {
      showLoader();
      const scheduleStep = enable ? scheduleRemindersRequest(updated) : cancelRemindersRequest().then(() => true);
      scheduleStep
        .then((granted) => {
          if (granted) {
            saveSettingRequest('reminders', JSON.stringify(updated))
              .then(() => {
                saveSettingRequest('remindersEnabled', String(enable))
                  .then(() => {
                    hideLoader();
                    setReminders(updated);
                    setRemindersOn(enable);
                    notify({ type: 'SUCCESS', message: TextCopy.settings.remindersSaved, title: TextCopy.common.savedTitle });
                  })
                  .catch((error) => showError('applyReminders.saveEnabled', error));
              })
              .catch((error) => showError('applyReminders.saveTimes', error));
          } else {
            hideLoader();
            setRemindersOn(false);
            notify({ type: 'ERROR', message: TextCopy.settings.permissionDenied, title: TextCopy.common.errorTitle });
          }
        })
        .catch((error) => showError('applyReminders.schedule', error));
    }
  };

  const googleSignIn = () => {
    showLoader();
    signInWithGoogle()
      .then((user) => {
        hideLoader();
        setGoogleUser(user);
      })
      .catch((error) => showError('googleSignIn', error));
  };

  const googleSignOut = () => {
    signOutOfGoogle()
      .then(() => setGoogleUser(null))
      .catch((error) => showError('googleSignOut', error));
  };

  const backupToDrive = () => {
    showLoader();
    exportAllDataRequest()
      .then((backup) => {
        uploadBackupRequest(backup)
          .then((message) => {
            hideLoader();
            notify({ type: 'SUCCESS', message: message, title: TextCopy.settings.backupTitle });
          })
          .catch((error) => showError('backupToDrive.upload', error));
      })
      .catch((error) => showError('backupToDrive.export', error));
  };

  const restoreFromDrive = () => {
    showLoader();
    downloadBackupRequest()
      .then((backup) => {
        hideLoader();
        if (backup) {
          setPendingRestore(backup);
        } else {
          notify({ type: 'INFO', message: TextCopy.settings.noBackup, title: TextCopy.settings.backupTitle });
        }
      })
      .catch((error) => showError('restoreFromDrive', error));
  };

  const exportFile = () => {
    showLoader();
    exportAllDataRequest()
      .then((backup) => {
        hideLoader();
        shareBackupFileRequest(backup)
          .then(() => {
            // share sheet closed; nothing else to do
          })
          .catch((error) => showError('exportFile.share', error));
      })
      .catch((error) => showError('exportFile.export', error));
  };

  const importFile = () => {
    pickBackupFileRequest()
      .then((backup) => {
        if (backup) {
          setPendingRestore(backup);
        } else {
          // the person cancelled the picker
        }
      })
      .catch((error) => showError('importFile', error));
  };

  const confirmRestore = () => {
    if (pendingRestore) {
      const backup = pendingRestore;
      setPendingRestore(null);
      showLoader();
      importAllDataRequest(backup)
        .then((message) => {
          hideLoader();
          notify({ type: 'SUCCESS', message: message, title: TextCopy.settings.backupTitle });
          loadSettings();
        })
        .catch((error) => showError('confirmRestore', error));
    } else {
      // dialog closed without a backup selected
    }
  };

  useFocusEffect(useCallback(() => { loadSettings(); }, []));

  const googleBlocked = isExpoGo() ? TextCopy.settings.googleUnavailable : isGoogleConfigured() ? '' : TextCopy.settings.googleNotConfigured;

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        <Card
          title={TextCopy.settings.remindersTitle}
          right={<Switch value={remindersOn} onValueChange={applyReminders} trackColor={{ true: Colors.primary, false: Colors.border }} />}
        >
          <Text style={pageStyles.muted}>{TextCopy.settings.remindersHint}</Text>
          <View style={styles.spacer} />
          {reminders.map((reminder) => (
            <TextField
              key={reminder.id}
              label={reminder.title}
              value={timeTexts[reminder.id] ? timeTexts[reminder.id] : ''}
              onChangeText={(text) => setTimeTexts({ ...timeTexts, [reminder.id]: text })}
              keyboardType="numbers-and-punctuation"
            />
          ))}
          {remindersOn ? <AppButton title={TextCopy.common.save} onPress={() => applyReminders(true)} /> : null}
        </Card>
        <Card title={TextCopy.settings.googleTitle}>
          {googleBlocked ? <Text style={pageStyles.muted}>{googleBlocked}</Text> : null}
          {!googleBlocked && googleUser ? (
            <View>
              <Text style={pageStyles.muted}>
                {TextCopy.settings.signedInAs} {googleUser.email}
              </Text>
              <AppButton title={TextCopy.settings.backupNow} onPress={backupToDrive} />
              <AppButton title={TextCopy.settings.restore} variant="secondary" onPress={restoreFromDrive} />
              <AppButton title={TextCopy.settings.googleSignOut} variant="danger" onPress={googleSignOut} />
            </View>
          ) : null}
          {!googleBlocked && !googleUser ? <AppButton title={TextCopy.settings.googleSignIn} onPress={googleSignIn} /> : null}
        </Card>
        <Card title={TextCopy.settings.fileTitle}>
          <AppButton title={TextCopy.settings.exportFile} onPress={exportFile} />
          <AppButton title={TextCopy.settings.importFile} variant="secondary" onPress={importFile} />
        </Card>
        <Text style={pageStyles.muted}>{TextCopy.settings.about}</Text>
      </ScrollView>
      <ConfirmDialog
        visible={pendingRestore !== null}
        title={TextCopy.settings.restoreConfirmTitle}
        message={TextCopy.settings.restoreConfirmMessage}
        confirmLabel={TextCopy.settings.restore}
        onConfirm={confirmRestore}
        onCancel={() => setPendingRestore(null)}
      />
    </View>
  );
}
