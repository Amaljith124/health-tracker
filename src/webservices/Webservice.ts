// Webservice: the ONLY file that calls a server. The app has no server of its own; the one remote
// service is Google Drive, used to keep a backup file in the hidden appDataFolder of the person's Drive.
import Config from '../config/Config';
import { getGoogleAccessToken } from '../session/User';
import { backupFileName } from '../constants/data';
import { BackupData } from '../types/Models';

const requestMethod = { get: 'GET', post: 'POST', patch: 'PATCH' };

const relativeUrl = {
  findBackup:
    'files?spaces=appDataFolder&fields=files(id,name,modifiedTime)&q=' + encodeURIComponent("name = '" + backupFileName + "'"),
  createBackup: 'files?uploadType=multipart&fields=id',
  updateBackup: (id: string) => 'files/' + id + '?uploadType=media&fields=id',
  downloadBackup: (id: string) => 'files/' + id + '?alt=media',
};

// Calls Drive with the signed-in person's token. Resolves the parsed JSON body; rejects with
// { message } so pages can show it as is.
const makeRequest = (method: string, url: string, body: string | null, contentType: string | null): Promise<any> => {
  return new Promise(function (resolve, reject) {
    getGoogleAccessToken()
      .then(function (token) {
        const headers: Record<string, string> = { Authorization: 'Bearer ' + token };
        if (contentType) {
          headers['Content-Type'] = contentType;
        } else {
          // GET requests have no body
        }
        fetch(url, { method: method, headers: headers, body: body })
          .then(function (response) {
            response
              .json()
              .then(function (data) {
                if (response.ok) {
                  resolve(data);
                } else {
                  console.error('[Webservice.makeRequest] drive error', response.status, data);
                  reject({ message: data && data.error && data.error.message ? data.error.message : 'Google Drive error ' + response.status });
                }
              })
              .catch(function (err) {
                console.error('[Webservice.makeRequest] bad response body', response.status, err);
                reject({ message: 'Unexpected answer from Google Drive' });
              });
          })
          .catch(function (err) {
            console.error('[Webservice.makeRequest] network failed', url, err);
            reject({ message: 'No internet connection' });
          });
      })
      .catch(function (err) {
        console.error('[Webservice.makeRequest] no token', err);
        reject(err);
      });
  });
};

// The id of the backup file, or null when there is none yet.
export const findBackupRequest = (): Promise<{ id: string; modifiedTime: string } | null> => {
  return new Promise(function (resolve, reject) {
    makeRequest(requestMethod.get, Config.driveApiUrl + relativeUrl.findBackup, null, null)
      .then(function (data) {
        if (data.files && data.files.length > 0) {
          resolve(data.files[0]);
        } else {
          resolve(null);
        }
      })
      .catch(function (err) {
        console.error('[Webservice.findBackupRequest] failed', err);
        reject(err);
      });
  });
};

// Creates the backup file the first time, then overwrites it on later backups.
export const uploadBackupRequest = (backup: BackupData): Promise<string> => {
  return new Promise(function (resolve, reject) {
    const content = JSON.stringify(backup);
    findBackupRequest()
      .then(function (existing) {
        if (existing) {
          makeRequest(requestMethod.patch, Config.driveUploadUrl + relativeUrl.updateBackup(existing.id), content, 'application/json')
            .then(function () {
              resolve('Backup saved to Google Drive');
            })
            .catch(function (err) {
              console.error('[Webservice.uploadBackupRequest] update failed', existing.id, err);
              reject(err);
            });
        } else {
          const boundary = 'health-tracker-boundary';
          const metadata = JSON.stringify({ name: backupFileName, parents: ['appDataFolder'] });
          const body =
            '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + metadata + '\r\n' +
            '--' + boundary + '\r\nContent-Type: application/json\r\n\r\n' + content + '\r\n' +
            '--' + boundary + '--';
          makeRequest(requestMethod.post, Config.driveUploadUrl + relativeUrl.createBackup, body, 'multipart/related; boundary=' + boundary)
            .then(function () {
              resolve('Backup saved to Google Drive');
            })
            .catch(function (err) {
              console.error('[Webservice.uploadBackupRequest] create failed', err);
              reject(err);
            });
        }
      })
      .catch(function (err) {
        console.error('[Webservice.uploadBackupRequest] find failed', err);
        reject(err);
      });
  });
};

// The backup content, or null when there is no backup in Drive.
export const downloadBackupRequest = (): Promise<BackupData | null> => {
  return new Promise(function (resolve, reject) {
    findBackupRequest()
      .then(function (existing) {
        if (existing) {
          makeRequest(requestMethod.get, Config.driveApiUrl + relativeUrl.downloadBackup(existing.id), null, null)
            .then(function (data) {
              resolve(data);
            })
            .catch(function (err) {
              console.error('[Webservice.downloadBackupRequest] download failed', existing.id, err);
              reject(err);
            });
        } else {
          resolve(null);
        }
      })
      .catch(function (err) {
        console.error('[Webservice.downloadBackupRequest] find failed', err);
        reject(err);
      });
  });
};
