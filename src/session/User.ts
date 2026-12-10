// Google sign-in session. The Google Sign-In library only works in the installed app (APK / dev build),
// not inside Expo Go, so it is loaded lazily and every function first checks that it is available.
import Constants, { ExecutionEnvironment } from 'expo-constants';
import Config from '../config/Config';

type GoogleSigninModule = typeof import('@react-native-google-signin/google-signin');

export type GoogleUser = { email: string; name: string | null };

let googleModule: GoogleSigninModule | null = null;
let configured = false;

export const isExpoGo = (): boolean => Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const isGoogleConfigured = (): boolean => Config.googleWebClientId.length > 0;

const getGoogle = (): GoogleSigninModule | null => {
  if (isExpoGo() || !isGoogleConfigured()) {
    return null;
  } else {
    if (googleModule === null) {
      googleModule = require('@react-native-google-signin/google-signin');
    } else {
      // already loaded
    }
    if (googleModule && !configured) {
      googleModule.GoogleSignin.configure({ webClientId: Config.googleWebClientId, scopes: [Config.googleDriveScope] });
      configured = true;
    } else {
      // already configured
    }
    return googleModule;
  }
};

// The signed-in account from the last session, restored without showing any UI. null when none.
export const restoreGoogleSession = (): Promise<GoogleUser | null> => {
  return new Promise(function (resolve, reject) {
    const google = getGoogle();
    if (google) {
      google.GoogleSignin.signInSilently()
        .then(function (response) {
          if (response.type === 'success') {
            resolve({ email: response.data.user.email, name: response.data.user.name });
          } else {
            resolve(null);
          }
        })
        .catch(function (err) {
          console.error('[User.restoreGoogleSession] silent sign-in failed', err);
          reject({ message: 'Could not restore Google sign-in' });
        });
    } else {
      resolve(null);
    }
  });
};

export const signInWithGoogle = (): Promise<GoogleUser | null> => {
  return new Promise(function (resolve, reject) {
    const google = getGoogle();
    if (google) {
      google.GoogleSignin.hasPlayServices()
        .then(function () {
          google.GoogleSignin.signIn()
            .then(function (response) {
              if (response.type === 'success') {
                resolve({ email: response.data.user.email, name: response.data.user.name });
              } else {
                // the person closed the Google dialog
                resolve(null);
              }
            })
            .catch(function (err) {
              console.error('[User.signInWithGoogle] sign-in failed', err && err.code, err && err.message);
              // Show Google's own code and text: code 10 (DEVELOPER_ERROR) means the Android OAuth client's
              // package name or SHA-1 doesn't match this app; code 12500/12501 is a consent-screen or cancel issue.
              reject({
                title: 'Google sign-in failed',
                message: (err && err.code ? 'Code ' + err.code + ': ' : '') + (err && err.message ? err.message : 'unknown error'),
              });
            });
        })
        .catch(function (err) {
          console.error('[User.signInWithGoogle] play services missing', err);
          reject({ message: 'Google Play services are not available' });
        });
    } else {
      reject({ message: 'Google sign-in is not available in this build' });
    }
  });
};

export const signOutOfGoogle = (): Promise<void> => {
  return new Promise(function (resolve, reject) {
    const google = getGoogle();
    if (google) {
      google.GoogleSignin.signOut()
        .then(function () {
          resolve();
        })
        .catch(function (err) {
          console.error('[User.signOutOfGoogle] sign-out failed', err);
          reject({ message: 'Google sign-out failed' });
        });
    } else {
      resolve();
    }
  });
};

// A fresh access token for Drive calls. Never logged.
export const getGoogleAccessToken = (): Promise<string> => {
  return new Promise(function (resolve, reject) {
    const google = getGoogle();
    if (google) {
      google.GoogleSignin.getTokens()
        .then(function (tokens) {
          resolve(tokens.accessToken);
        })
        .catch(function (err) {
          console.error('[User.getGoogleAccessToken] get tokens failed', err);
          reject({ message: 'Please sign in with Google again' });
        });
    } else {
      reject({ message: 'Google sign-in is not available in this build' });
    }
  });
};
