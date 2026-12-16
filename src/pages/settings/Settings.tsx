// Settings page: appearance (light / dark), Google account, backup / restore, the food list, and
// daily reminder times.
// - Reminders are scheduled on the phone (device/Reminders.ts) and saved in settings so they survive a restore.
// - Google Drive backup keeps one file in the hidden app folder of the person's Drive. It needs the
//   installed app (not Expo Go) and the Google client id in config/Config.ts.
// - File backup works everywhere and is the fallback.
// Restoring replaces all data, so it always asks first.
import React, { useCallback, useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/card/Card';
import AppButton from '../../components/appButton/AppButton';
import TextField from '../../components/textField/TextField';
import Segmented from '../../components/segmented/Segmented';
import PressableScale from '../../components/pressableScale/PressableScale';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useLoader } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { exportAllDataRequest, getSettingsRequest, importAllDataRequest, saveSettingRequest } from '../../datastore/Datastore';
import { downloadBackupRequest, uploadBackupRequest } from '../../webservices/Webservice';
import { GoogleUser, isExpoGo, isGoogleConfigured, restoreGoogleSession, signInWithGoogle, signOutOfGoogle } from '../../session/User';
import { cancelRemindersRequest, scheduleRemindersRequest } from '../../device/Reminders';
import { pickJsonFileRequest, shareJsonFileRequest } from '../../device/BackupFile';
import { backupFileName, defaultReminders, themeOptions } from '../../constants/data';
import { ThemeMode, useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { refreshTodayWidget } from '../../device/HomeWidget';
import TextCopy from '../../constants/Text';
import { parseTime, timeToShow } from '../../utils/Date';
import { BackupData, Reminder } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './settingsStyles';

export default function Settings() {
  const { showLoader, hideLoader } = useLoader();
  const notify = useNotification();
  const { colors, mode, setMode } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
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
        // Saved reminders keep only their times; titles and texts always come from the current defaults.
        const savedTimes: Reminder[] = settings.reminders ? JSON.parse(settings.reminders) : [];
        const saved: Reminder[] = defaultReminders.map((reminder) => {
          const old = savedTimes.find((item) => item.id === reminder.id);
          return old ? { ...reminder, hour: old.hour, minute: old.minute } : reminder;
        });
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
        shareJsonFileRequest(backupFileName, backup)
          .then(() => {
            // share sheet closed; nothing else to do
          })
          .catch((error) => showError('exportFile.share', error));
      })
      .catch((error) => showError('exportFile.export', error));
  };

  const importFile = () => {
    pickJsonFileRequest()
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
          refreshTodayWidget();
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
        <Card title={TextCopy.settings.appearanceTitle}>
          <Segmented options={themeOptions} value={mode} onChange={(value) => setMode(value as ThemeMode)} />
        </Card>
        <Card title={TextCopy.settings.accountTitle} subtitle={TextCopy.settings.accountHint}>
          {googleBlocked ? (
            <View style={styles.notice}>
              <Ionicons name="information-circle-outline" size={20} color={colors.info} />
              <Text style={[pageStyles.muted, pageStyles.flex]}>{googleBlocked}</Text>
            </View>
          ) : null}
          {!googleBlocked && googleUser ? (
            <View>
              <View style={styles.account}>
                <View style={styles.accountIcon}>
                  <Ionicons name="logo-google" size={18} color={colors.primary} />
                </View>
                <View style={pageStyles.flex}>
                  <Text style={pageStyles.muted}>{TextCopy.settings.signedInAs}</Text>
                  <Text style={pageStyles.body}>{googleUser.email}</Text>
                </View>
              </View>
              <AppButton title={TextCopy.settings.backupNow} icon="cloud-upload-outline" onPress={backupToDrive} />
              <AppButton title={TextCopy.settings.restore} icon="cloud-download-outline" variant="secondary" onPress={restoreFromDrive} />
              <AppButton title={TextCopy.settings.googleSignOut} variant="ghost" onPress={googleSignOut} />
              <Text style={pageStyles.muted}>{TextCopy.settings.backupIncludes}</Text>
            </View>
          ) : null}
          {!googleBlocked && !googleUser ? <AppButton title={TextCopy.settings.googleSignIn} icon="logo-google" onPress={googleSignIn} /> : null}
        </Card>
        <Card title={TextCopy.settings.foodsTitle} subtitle={TextCopy.settings.foodsHint}>
          <PressableScale style={styles.linkRow} onPress={() => router.push('/foods')}>
            <Ionicons name="nutrition-outline" size={20} color={colors.primary} />
            <Text style={[pageStyles.body, pageStyles.flex]}>{TextCopy.settings.openFoods}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </PressableScale>
        </Card>
        <Card title={TextCopy.restTimer.title} subtitle={TextCopy.restTimer.hint}>
          <PressableScale style={styles.linkRow} onPress={() => router.push('/rest-timer')}>
            <Ionicons name="timer-outline" size={20} color={colors.primary} />
            <Text style={[pageStyles.body, pageStyles.flex]}>{TextCopy.restTimer.open}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </PressableScale>
        </Card>
        <Card title={TextCopy.lockScreen.title} subtitle={TextCopy.lockScreen.hint}>
          <PressableScale style={styles.linkRow} onPress={() => router.push('/lock-screen')}>
            <Ionicons name="phone-portrait-outline" size={20} color={colors.primary} />
            <Text style={[pageStyles.body, pageStyles.flex]}>{TextCopy.lockScreen.open}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </PressableScale>
        </Card>
        <Card title={TextCopy.settings.fileTitle}>
          <View style={pageStyles.row}>
            <View style={pageStyles.flex}>
              <AppButton title={TextCopy.settings.exportFile} icon="share-outline" variant="secondary" onPress={exportFile} />
            </View>
            <View style={pageStyles.flex}>
              <AppButton title={TextCopy.settings.importFile} icon="download-outline" variant="secondary" onPress={importFile} />
            </View>
          </View>
        </Card>
        <Card
          title={TextCopy.settings.remindersTitle}
          subtitle={TextCopy.settings.remindersHint}
         
          right={<Switch value={remindersOn} onValueChange={applyReminders} trackColor={{ true: colors.primary, false: colors.border }} thumbColor={colors.surface} />}
        >
          {reminders.map((reminder) => (
            <TextField
              key={reminder.id}
              label={reminder.title}
              value={timeTexts[reminder.id] ? timeTexts[reminder.id] : ''}
              onChangeText={(text) => setTimeTexts({ ...timeTexts, [reminder.id]: text })}
              keyboardType="numbers-and-punctuation"
            />
          ))}
          {remindersOn ? <AppButton title={TextCopy.common.save} icon="checkmark" onPress={() => applyReminders(true)} /> : null}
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
