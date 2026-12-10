// App configuration. Nothing secret lives here: an OAuth client id is public by design.

// GUESS / TO FILL: the "Web application" OAuth client id from Google Cloud Console.
// Google Sign-In on Android needs it (plus an "Android" client registered with the app's
// package name and SHA-1). Leave empty until it is created; the app then hides Google backup.
const googleWebClientId = '';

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
