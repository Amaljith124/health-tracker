// Root of the app (the index.js + App.js of the web projects): providers outermost first, then
// every route. Route files only render a page from src/pages; no logic lives in src/app.
import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoaderContextProvider } from '../contexts/LoaderContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import { initDatabaseRequest } from '../datastore/Datastore';
import Colors from '../constants/Colors';
import TextCopy from '../constants/Text';

export default function RootLayout() {
  // Pages read the database as soon as they mount, so open it (and create tables) first.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initDatabaseRequest()
      .then(() => setReady(true))
      .catch((error) => {
        console.error('[RootLayout] database init failed', error);
        setReady(true);
      });
  }, []);

  return (
    <SafeAreaProvider>
      <LoaderContextProvider>
        <NotificationProvider>
          <StatusBar style="dark" />
          {ready ? (
            <Stack screenOptions={{ headerStyle: { backgroundColor: Colors.surface }, headerTintColor: Colors.text }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="add-food" options={{ title: TextCopy.addFood.title, presentation: 'modal' }} />
              <Stack.Screen name="add-workout" options={{ title: TextCopy.addWorkout.title, presentation: 'modal' }} />
              <Stack.Screen name="+not-found" options={{ title: TextCopy.notFound.title }} />
            </Stack>
          ) : null}
        </NotificationProvider>
      </LoaderContextProvider>
    </SafeAreaProvider>
  );
}
