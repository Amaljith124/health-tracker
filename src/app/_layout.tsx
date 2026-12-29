// Root of the app (the index.js + App.js of the web projects): providers outermost first, then
// every route. Route files only render a page from src/pages; no logic lives in src/app.
import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LoaderContextProvider } from '../contexts/LoaderContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { initDatabaseRequest } from '../datastore/Datastore';
import { refreshTodayWidget } from '../device/HomeWidget';
import TextCopy from '../constants/Text';
import { fontSize } from '../styles/theme';

// A deep link (e.g. the widget's "Add meal" -> healthtracker://edit-meal) opens on top of the tabs,
// so Back returns to the app instead of closing it.
export const unstable_settings = { initialRouteName: '(tabs)' };

SplashScreen.preventAutoHideAsync()
  .then(() => {
    // splash stays until the database is ready
  })
  .catch((error) => console.error('[RootLayout] keep splash failed', error));

// The navigator, themed. Separate from RootLayout because it needs the theme from ThemeProvider.
function ThemedStack() {
  const { colors, isDark } = useTheme();
  // Pushed screens keep their content above Android's navigation buttons; the tabs handle it in their own bar.
  const insets = useSafeAreaInsets();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700', fontSize: fontSize.title },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background, paddingBottom: insets.bottom },
          animation: 'fade_from_bottom',
          animationDuration: 200,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
        <Stack.Screen name="add-food" options={{ title: TextCopy.addFood.title }} />
        <Stack.Screen name="edit-meal" options={{ title: TextCopy.editMeal.newTitle }} />
        <Stack.Screen name="add-workout" options={{ title: TextCopy.addWorkout.title }} />
        <Stack.Screen name="settings" options={{ title: TextCopy.tabs.settings }} />
        <Stack.Screen name="foods" options={{ title: TextCopy.foods.title }} />
        <Stack.Screen name="edit-food" options={{ title: TextCopy.editFood.newTitle }} />
        <Stack.Screen name="edit-exercise" options={{ title: TextCopy.editExercise.newTitle }} />
        <Stack.Screen name="edit-template" options={{ title: TextCopy.templates.newTitle }} />
        <Stack.Screen name="run-template" options={{ title: TextCopy.templates.title }} />
        <Stack.Screen name="rest-timer" options={{ title: TextCopy.restTimer.title }} />
        <Stack.Screen name="lock-screen" options={{ title: TextCopy.lockScreen.title }} />
        <Stack.Screen name="+not-found" options={{ title: TextCopy.notFound.title }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  // Pages read the database as soon as they mount, so open it (and run migrations) first.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initDatabaseRequest()
      .then(() => {
        setReady(true);
        // the day may have changed since the widget was last drawn
        refreshTodayWidget();
        SplashScreen.hideAsync()
          .then(() => {
            // splash hidden
          })
          .catch((error) => console.error('[RootLayout] hide splash failed', error));
      })
      .catch((error) => {
        console.error('[RootLayout] database init failed', error);
        setReady(true);
        SplashScreen.hideAsync()
          .then(() => {
            // splash hidden; pages will show the database error
          })
          .catch((hideError) => console.error('[RootLayout] hide splash after failure failed', hideError));
      });
  }, []);

  // Coming back to an app that was still open does not run the effect above, so redraw the widget here too.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshTodayWidget();
      } else {
        // going to the background: the widget is already up to date
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LoaderContextProvider>
          <NotificationProvider>{ready ? <ThemedStack /> : null}</NotificationProvider>
        </LoaderContextProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
