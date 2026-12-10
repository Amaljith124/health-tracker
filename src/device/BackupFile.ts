// Backup to / restore from a JSON file on the phone. Works everywhere, including Expo Go,
// so it is the fallback while Google backup is not set up.
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { BackupData } from '../types/Models';
import { backupFileName } from '../constants/data';

// Writes the backup to a file and opens the Android share sheet (save to Files, Drive, WhatsApp...).
export const shareBackupFileRequest = (backup: BackupData): Promise<void> => {
  return new Promise(function (resolve, reject) {
    const file = new File(Paths.cache, backupFileName);
    if (file.exists) {
      file.delete();
    } else {
      // first export: nothing to replace
    }
    file.create();
    file.write(JSON.stringify(backup));
    Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save backup' })
      .then(function () {
        resolve();
      })
      .catch(function (err) {
        console.error('[BackupFile.shareBackupFileRequest] share failed', err);
        reject({ message: 'Could not share the backup file' });
      });
  });
};

// Lets the person pick a backup file and returns its parsed content (null when they cancel).
export const pickBackupFileRequest = (): Promise<BackupData | null> => {
  return new Promise(function (resolve, reject) {
    DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })
      .then(function (result) {
        if (result.canceled) {
          resolve(null);
        } else {
          new File(result.assets[0].uri)
            .text()
            .then(function (text) {
              // JSON.parse throws on a bad file; inside .then that becomes this Promise's rejection.
              resolve(JSON.parse(text));
            })
            .catch(function (err) {
              console.error('[BackupFile.pickBackupFileRequest] read failed', err);
              reject({ message: 'This file is not a Health Tracker backup' });
            });
        }
      })
      .catch(function (err) {
        console.error('[BackupFile.pickBackupFileRequest] picker failed', err);
        reject({ message: 'Could not open the file picker' });
      });
  });
};
