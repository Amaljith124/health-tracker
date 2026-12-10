// App configuration. Nothing secret lives here: an OAuth client id is public by design.

// The "Web application" OAuth client id from the owner's Google Cloud project.
// Google Sign-In on Android needs it (plus an "Android" client registered with the app's
// package name and SHA-1). Leave empty until it is created; the app then hides Google backup.
const googleWebClientId = '493940291103-t5bmb9k8lvcob75d36343t79leouru2a.apps.googleusercontent.com';

// Only the hidden app-data folder of the person's Drive is touched, never their files.
const googleDriveScope = 'https://www.googleapis.com/auth/drive.appdata';

const Config = {
  googleWebClientId: googleWebClientId,
  googleDriveScope: googleDriveScope,
  driveApiUrl: 'https://www.googleapis.com/drive/v3/',
  driveUploadUrl: 'https://www.googleapis.com/upload/drive/v3/',
  databaseName: 'health-tracker.db',
};

export default Config;
