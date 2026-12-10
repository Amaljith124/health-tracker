// Saving JSON files from the app (backups, the food list) and opening them again. Works everywhere,
// including Expo Go, so it is also the fallback while Google backup is not set up.
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

// Writes `data` to a JSON file and opens the Android share sheet (save to Files, Drive, WhatsApp...).
export const shareJsonFileRequest = (fileName: string, data: unknown): Promise<void> => {
  return new Promise(function (resolve, reject) {
    const file = new File(Paths.cache, fileName);
    if (file.exists) {
      file.delete();
    } else {
      // first export: nothing to replace
    }
    file.create();
    file.write(JSON.stringify(data, null, 1));
    Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: fileName })
      .then(function () {
        resolve();
      })
      .catch(function (err) {
        console.error('[BackupFile.shareJsonFileRequest] share failed', fileName, err);
        reject({ message: 'Could not share the file' });
      });
  });
};

// Lets the person pick a JSON file and returns its parsed content (null when they cancel).
export const pickJsonFileRequest = (): Promise<any | null> => {
  return new Promise(function (resolve, reject) {
    DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true })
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
              console.error('[BackupFile.pickJsonFileRequest] read failed', err);
              reject({ message: 'This file could not be read as JSON' });
            });
        }
      })
      .catch(function (err) {
        console.error('[BackupFile.pickJsonFileRequest] picker failed', err);
        reject({ message: 'Could not open the file picker' });
      });
  });
};
