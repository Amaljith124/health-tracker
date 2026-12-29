# CLAUDE.md — Health Tracker (Expo / React Native)

Personal Android app to log meals (calories by plain arithmetic from a bundled food file), workouts,
profile and weight, with a dashboard, daily reminders and backup. No AI, no own server.

This file adapts the owner's React-site CLAUDE.md to React Native + Expo. **The working principles
(§0) and coding rules (§3) of that file apply unchanged**: think before coding, simplicity first,
surgical changes, goal-driven execution, follow the existing structure. Read AGENTS.md for Expo
commands (`npx expo install`, `npx tsc --noEmit`).

## Skills (owner's standing instruction)

Use the installed skills for craft, never for code style:
- Expo: `expo-animation`, `expo-design-system`, `expo-native-ui`, `expo-ui`, `expo-router`.
- Motion and polish: `reanimated-*`, `native-feel`, `ui-motion`, `ui-interactions`, `ui-surfaces`,
  `ui-typography`, `skia`, `lists`; `frontend-design` for theme work.
- Do NOT apply the clean-code skills (`error-handling`, `clean-review`, `refactor`, `functions`,
  `type-safety` export rules, `project`/monorepo) where they conflict with this file.
- Target is Android: ignore iPhone-only `mobile-app-design` skills.

**This file and the owner's React CLAUDE.md always win over any skill**: no try/catch, every `if` has an
`else`, nested `.then`/`.catch` with unique logs, constants in data/Text/Colors, contexts, one component
per file. When a skill suggests otherwise (try/catch, chained promises, springs and staggers, inline
strings or colours), follow this file.

## 1. Folder structure

```
src/
├── app/                 Expo Router routes (the App.js of the web sites). Each file only renders a page.
│   ├── _layout.tsx      providers (Loader → Notification) + the Stack of every route
│   ├── (tabs)/          bottom tabs: index (Meals), workouts, calendar, dashboard (Insights), profile
│   ├── edit-meal, add-food, add-workout, edit-exercise, edit-template, run-template, settings, rest-timer, lock-screen, foods, edit-food, +not-found
├── config/Config.ts     Google client id, Drive URLs, database name
├── datastore/           ⇐ replaces Webservice.js for local data
│   ├── Datastore.ts     the ONLY file that touches SQLite; one exported <action>Request per operation
│   ├── FoodData.ts      merge/search over data/foods.json + custom_foods
│   └── ExerciseData.ts  merge/search over data/exercises.json + custom_exercises
├── webservices/Webservice.ts   the ONLY file that calls a server (Google Drive appDataFolder)
├── session/User.ts      Google sign-in session (the stand-in for localStorage token/user)
├── device/              phone features: Reminders.ts (notifications), BackupFile.ts (export/import), HomeWidget.ts (refresh widget),
│                        RestAlarm.ts (rest-end alarm), WorkoutLive.ts (ongoing workout notification),
│                        TodayLive.ts (today's calories/protein as a Live Update), NotificationHandler.ts
├── widget/              home screen widget: TodayWidget.tsx (layout), renderTodayWidget.tsx (data → widget),
│                        widgetTaskHandler.tsx (headless entry Android calls); registered in /index.ts
├── contexts/            ThemeContext (light/dark/system), LoaderContext, NotificationContext (toasts)
├── hooks/               useThemedStyles.ts (StyleSheet from the palette), useRestTimer.ts (rest end + its alarm)
├── pages/<area>/<Area>.tsx + <area>Styles.ts
├── components/<name>/<Name>.tsx + <name>Styles.ts
├── constants/           data.ts (fixed lists, defaults), Text.ts (all copy), Colors.ts (light + dark palettes)
├── styles/              theme.ts (spacing, font sizes, radius, motion), pageStyles.ts (shared layout)
├── utils/               Date.ts, Calories.ts, Goal.ts, Workout.ts — small pure helpers
├── types/Models.ts      record shapes
└── data/               foods.json (food database), exercises.json (exercises, muscle groups, MET)
```

Outside `src/`: `modules/workout-live/` is a local Expo native module (Kotlin, autolinked) that posts the
ongoing workout notification as an Android 16 Live Update; `patches/` holds patch-package fixes applied on
`npm install` (react-native-android-widget: never take the widget size from tap bounds, and never use a size
larger than the screen; always the portrait size, since a redraw while the phone was sideways drew a thin strip;
taps open the app directly with an activity PendingIntent, since the library's broadcast dropped taps when the
launcher's size options had changed since the last draw;
each draw also prepares tomorrow's widget (`nextDay` from `renderTodayWidget`) and an exact alarm shows it at midnight
in native code, since Android may put off the 30-minute update, which needs WorkManager and JS, for hours).

Dependency direction: `app → pages → components`; `pages → datastore / webservices / session / device`;
everything → `contexts, constants, utils, styles, types`.

## 2. Departures from the React-site CLAUDE.md (and why)

| Web rule | Here | Why |
|---|---|---|
| CRA, react-router, `App.js` route list | Expo Router, routes in `src/app/` | Expo's standard router; route files stay logic-free like App.js |
| SCSS per component | `<name>Styles.ts` exporting `(colors: Palette) => StyleSheet.create({...})`, used through `useThemedStyles(makeStyles)` | React Native has no CSS; a function of the palette gives light and dark mode |
| MUI components | own small components (`AppButton`, `TextField`, `ChipGroup`, `ConfirmDialog`…) | MUI is web-only |
| `Webservice.js` + axios | `Datastore.ts` for SQLite, `Webservice.ts` (fetch) for Drive | data lives on the phone; Drive is the only remote call |
| `localStorage` session | `session/User.ts` with Google Sign-In | no own login; Google only for backup |
| JavaScript | TypeScript | Expo template default; `tsc` is the only check that runs without a phone |
| No `async/await` style | `async` callbacks only inside `withTransactionAsync` (restore, food import) | it requires an async function; errors still reach the outer `.catch` |
| Config.js `selectedEnv` | not needed | there is no backend environment |

## 3. Rules recap (mandatory)

- No `try/catch`; errors only through Promise `.catch`. Every `if` has an `else` (comment when empty).
- Every `.then` has its own `.catch`; dependent steps nested, never chained. Every `.catch` logs a unique
  `[File.function] step failed` message with ids.
- First load of a screen shows a `ScreenSkeleton` (a `loaded` state), never the full-page loader. Local
  saves/deletes show no loader (they are instant). The loader is only for slow steps: Google Drive, file import.
- Pages use `notify` for success and errors, in the §2.8 page pattern:
  `notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle })`.
- Destructive actions (delete, restore) go through `ConfirmDialog`, never `Alert`.
- Copy in `constants/Text.ts`, lists in `constants/data.ts`, colours in `constants/Colors.ts`. Never hard-code.
- One component per file; each page starts with a header comment saying what it shows and its rules.
- Meals are free-form: a `meals` row (date, time HH:MM, optional name) owns its `meal_entries`. Any number per day.
- Food list = bundled `foods.json` + `custom_foods` rows (same id overrides a bundled food, `hidden = 1` removes it).
  Merge rules live in `datastore/FoodData.ts`.
- Quick add (Add food › "Quick add calories", `QuickAddForm`): a one-off item with a name and guessed calories
  (protein optional) saved as a meal entry with `foodId = quickFoodId`, amount 1, unit `quickUnit`, carbs/fat null.
  It is never added to the food list; Meals shows it as "Quick add". It counts in totals, widget and backup like any entry.
- Animations use react-native-reanimated (entering/layout animations, `PressableScale`); keep them short (`motion` in theme.ts).
- Widget code uses react-native-android-widget primitives (FlexWidget/TextWidget), not RN views: no hooks,
  state or animation. After any change to today's meals/workouts or the goal, call `refreshTodayWidget()`.
- Calorie goal = the person's own `{ mode: limit|deficit|surplus, target }` in settings. Suggestions
  (`utils/Goal.ts`, Mifflin-St Jeor) only prefill the field.
- Workouts are exercises: each `workouts` row copies the exercise's name, kind and muscles. Strength =
  one row per set in `set_list` (JSON: reps + weight each, weight optional, empty = 0 kg, shown as "Bodyweight" only for exercises with `bodyweight: true`; sets/reps/weight_kg
  columns summarise it as count, total reps, heaviest), minutes optional (else 2 per set); cardio = minutes +
  optional distance. Exercise list = `exercises.json` + `custom_exercises`, same override/hidden rules as foods.
- Drop sets: a `set_list` entry may carry `drops: [{ reps, weightKg }]` (more reps at another weight inside the same
  set; rest-pause = same weight). Missing = a normal set, the default. `setParts` (utils/Workout.ts) lists a set's
  parts; volume, total reps and heaviest weight include the drops; history shows "12×40→10×30". The form's "Drop"
  button prefills 80% of the weight (`dropWeightFactor`, rounded to `dropWeightStep`) and does not start the rest timer.
- Personal records: `utils/Records.ts` works them out from every logged entry of an exercise (`getPersonalRecordsRequest`,
  nothing stored): heaviest weight (any set or drop, most reps at it), best session volume, most reps in a set
  (bodyweight), longest distance and longest time (cardio/other). `ExerciseForm` shows them (`PersonalRecord`) when the
  page passes `record`; Add exercise and a running template do, and a save that beats one says "New personal record"
  (a first log is not announced). A running template reloads them after an undo.
- Exercise search (`searchExercises`) treats hyphens as spaces, also matches names with the spaces removed, and drops a
  plural "s" from typed words.
- Logging form = `components/exerciseForm` (shared by add-workout and run-template; the page saves). "Add set" and
  saving in a template start `RestTimer` (page owns `restEndAt`) when it is on. The person's choices live in settings
  `restTimer` (`{ enabled, presets, defaultSeconds }`, `getRestTimerRequest`, defaults in data.ts), edited on the
  `rest-timer` page (Settings › Rest timer); the running timer offers the presets as restart chips.
- Templates = `workout_templates` (name + ordered exercise ids JSON), part of the backup. In a running template a
  saved exercise can be undone (entry deleted, form keeps its values).
- Exercise pickers use `MuscleFilter` chips + `searchExercises(list, query, muscle)`.
- Calories burned = MET × latest weight (70 kg if none) × hours, an estimate shown with "≈", stored on the entry.
- Calories are only computed in `utils/Calories.ts`: `amount / per x calories`. The result is stored on the
  entry, so editing `foods.json` never changes past days. Macros the same way (`calculateMacro`): every food has
  `protein`, `carbs`, `fat` grams for `per`; own foods may leave them empty (null = unknown). Entries store
  them (DB v6). Protein is the headline macro: `ProteinCard` on Meals, the person's own `proteinTarget` setting
  (Profile; 1.6 g/kg only prefills), widget and Insights.
- Workout pages use `useRestTimer` (alarm notification at rest end, exact `alarmClock` delivery) and
  `showWorkoutLive`/`hideWorkoutLive` while open. A running template can swap/remove/add exercises for the
  session only (`sessionIds` state, `ExercisePicker`); it never saves the template.
- Lock screen / always-on display: settings key `aod` (`{ workout, today, restAlarm }`, `getAodSettingsRequest`,
  defaults in data.ts), edited on the `lock-screen` page (Settings › Lock screen & always-on display). Each feature
  checks its own switch. The page's "Phone check" card reads `device/LiveStatus.ts` (notifications, Live updates
  allowed, today posted/promoted). Ongoing channels are IMPORTANCE_DEFAULT with no sound: LOW counts as silent and
  Pixel hides silent notifications on the lock screen / AOD. `refreshTodayWidget()` also refreshes the "today" Live Update (`refreshTodayLive`).
  The workout notification has priority: native `show()` cancels today's summary and `showToday()` skips while it is
  up; `hideWorkoutLive()` posts the summary again.
- Never log tokens.

## 4. Workflows

- **Add an exercise:** add an object to `src/data/exercises.json` (`id`, `name`, `kind` strength|cardio|other,
  `muscles` from `muscleGroups`, `met`, `bodyweight`, `aliases` (nicknames search matches, e.g. "pec dec").
  Generated by scripts kept outside the repo; edit the JSON directly. Keep existing ids: logs and templates use them.
- **Food list:** `foods.json` = the original foods (`legacyCount`, the only ones old entries can point at), then common
  Kerala / Indian / Arabic dishes (`in-` ids), then about 13,000 USDA FoodData Central foods (`usda-<fdc id>`, SR Legacy
  + FNDDS survey, per 100 g; generated by scripts kept outside the repo). Lookups go through the id index in
  FoodData.ts; `searchFoods` ranks non-USDA foods first. Pages memoize `mergeFoods`/`searchFoods` (the list is large).
- **Add a food:** add an object to `src/data/foods.json` (`id`, `name`, `category`, `unit` g|ml|piece|tbsp|cup,
  `per`, `calories`, `protein`, `carbs`, `fat` (grams for `per`), optional `unitNote`).
- **Add a page:** page in `src/pages/<area>/`, route file in `src/app/`, copy in `Text.ts`, data access in `Datastore.ts`.
- **Change the database:** add a `migrationToVN` string in `Datastore.ts` that ends with `PRAGMA user_version = N`,
  run it from `migrate()` when the version is lower, and handle older backups in `importAllDataRequest`.
- **Widget sizes:** `renderTodayWidget.sizeFor` picks mini (1 wide) / strip (1 tall) / tiny / small / full from
  the dp size Android reports; min size is set in app.json (the plugin has no minResize, so minWidth/Height act as it).
- **Logo:** `assets/logo-source/logo.html` holds the SVG; icons are rendered from it at 1024 px.
- **APK:** every push to `main` builds one on GitHub Actions (release tag `latest`). Bump `android.versionCode` in app.json for releases.
- **Native module:** `modules/workout-live` (Kotlin, classic Expo `ModuleDefinition`). It cannot be compiled in the
  cloud container (no Android SDK); the GitHub Actions APK build is the compile check.
- **Check:** `npx tsc --noEmit`, then run on the phone (README).
