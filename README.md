# Health Tracker

Personal Android app to log what you eat and your workouts.

- **Meals:** search 345 bundled foods, enter the amount, calories = amount / per × calories (plain maths, no AI, works offline).
- **Workouts:** activity, minutes, notes.
- **Profile:** name, sex, age, height, and a weight history (one entry per day).
- **Dashboard:** last 30 days: weight trend, calories per day, most eaten foods, workout minutes per day, workout days.
- **Reminders:** daily notifications for breakfast, lunch, dinner and workout (times editable).
- **Backup:** export/import a file (works everywhere) and Google Drive backup (installed app only, needs setup below).

Food values are approximate typical figures (USDA FoodData Central; Indian Food Composition Tables 2017
for Indian foods; recipe estimates for dishes). Edit `src/data/foods.json` to correct any value.

## Run it on your Android phone (quickest: Expo Go)

1. Install **Expo Go** from the Play Store.
2. On a computer with Node.js 20+:
   ```bash
   git clone https://github.com/Amaljith124/health-tracker
   cd health-tracker
   npm install
   npx expo start
   ```
3. Scan the QR code with Expo Go (phone and computer on the same Wi-Fi; otherwise `npx expo start --tunnel`).

Everything except Google Drive backup works in Expo Go.

## Build an installable APK (EAS, free account)

```bash
npm install -g eas-cli
eas login            # your Expo account
eas build:configure  # first time only, links the project
eas build -p android --profile preview
```
EAS prints a link to download the `.apk`; open it on the phone to install.

## Google Drive backup setup (one time)

Needs a Google Cloud project you own:
1. Enable the **Google Drive API**.
2. OAuth consent screen: External, add yourself as a test user, scope `.../auth/drive.appdata`.
3. Create an OAuth client of type **Web application**. Copy its client id into
   `googleWebClientId` in `src/config/Config.ts`.
4. Create an OAuth client of type **Android** with package `com.amaljith.healthtracker` and the SHA-1
   from `eas credentials` (Android → Keystore).
5. Rebuild the APK.

The backup is a single file in the hidden app folder of your Drive; the app never sees your other files.
