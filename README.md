# Health Tracker

Personal Android app to log what you eat and your workouts.

- **Meals:** as many meals a day as you like, each with the time you ate. Search about 13,500 bundled foods (common Indian, Kerala and Arabic foods and dishes plus the USDA FoodData Central database), enter the amount, calories = amount / per × calories (plain maths, no AI, works offline). Protein, carbs and fat the same way; protein is shown up front against your own daily protein target.
- **Food list:** add your own foods or correct calories; export/import the list as JSON; it's included in the Google Drive backup.
- **Calendar:** month view with calories, workouts and weigh-ins per day.
- **Light / dark mode:** follow the phone or pick one.
- **Calorie goal:** your own daily target as a limit, deficit or surplus (with an optional suggestion from your profile); calories left/over shown on Meals, Insights and the widget.
- **Home screen widget:** glass style, resizable from a 1×1 tile or 1-row strip up to a large card; shows today's calories, protein, goal progress and an "Add meal" button (long-press the home screen › Widgets › Health Tracker).
- **Quick add:** a one-off snack can be logged with just a name and a guessed calorie number (Add food › Quick add calories), without adding it to the food list.
- **Workouts:** 650+ bundled exercises (every common barbell, dumbbell, cable, machine, band and bodyweight variant, plus sports) (machines, cables, free weights, bodyweight, cardio; searchable by nickname and filterable by muscle) plus your own, with muscle groups. Strength = sets × reps × weight (0 = bodyweight); cardio = minutes + optional distance. Estimated calories burned (MET × weight × time). Per-set reps and weight (empty = bodyweight). A set is a normal set by default; tap "Drop" under it to add drop-set (or rest-pause) parts at another weight, counted in volume and shown as 12×40→10×30. Each exercise shows your personal records (heaviest weight, best session, most reps, longest distance or time) when you log it or run a template, and a save that beats one is announced. Templates like "Push Day" start in one tap, with a rest timer between sets; swap, remove or add exercises for that session without changing the template. The rest end rings like an alarm (sound + vibration, also in the background), and an ongoing notification shows the countdown and the current / next exercise on the lock screen and, on Android 16 (Live Updates), the always-on display.
- **Lock screen & always-on display:** today's calories, goal and protein can stay on the lock screen / always-on display as an ongoing Live Update (Android 16). Settings › Lock screen & always-on display has separate on/off switches for the workout notification, the today summary and the rest alarm.
- **Profile:** name, sex, age, height, and a weight history (one entry per day).
- **Dashboard:** this week (average calories, average protein, days on goal, muscle groups, weight change), then the last 30 days: weight trend, calories per day, most eaten foods, workout minutes per day, workout days, muscles trained this week.
- **Reminders:** three daily meal reminders and a workout reminder (times editable).
- **Backup:** export/import a file (works everywhere) and Google Drive backup (installed app only, needs setup below).

Food values are approximate typical figures (USDA FoodData Central; Indian Food Composition Tables 2017
for Indian foods; recipe estimates for dishes). Edit `src/data/foods.json` to correct any value.

## Install the APK (easiest)

Every push to `main` builds an APK with GitHub Actions and attaches it to the
[latest release](https://github.com/Amaljith124/health-tracker/releases/tag/latest).
On your phone open that link, tap `health-tracker.apk`, and allow "install unknown apps" for your browser
when Android asks. A newer APK installs over the old one and keeps your data.

## Run it on your Android phone with Expo Go (for development)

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

## Or build the APK with EAS (needs an Expo account)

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
4. Create an OAuth client of type **Android** with package `com.amaljith.healthtracker` and SHA-1
   `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25` (the keystore the GitHub build signs with;
   use the one from `eas credentials` instead if you build with EAS).
5. Push to `main`; the new APK has Google backup turned on.

The backup is a single file in the hidden app folder of your Drive; the app never sees your other files.
