// Light / dark mode. The choice ("system", "light" or "dark") is saved in settings; "system" follows the phone.
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';
import { darkColors, lightColors, Palette } from '../constants/Colors';
import { getSettingsRequest, saveSettingRequest } from '../datastore/Datastore';

export type ThemeMode = 'system' | 'light' | 'dark';

type ThemeValue = { colors: Palette; isDark: boolean; mode: ThemeMode; setMode: (mode: ThemeMode) => void };

const ThemeContext = createContext<ThemeValue>({ colors: lightColors, isDark: false, mode: 'system', setMode: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const isDark = mode === 'dark' || (mode === 'system' && scheme === 'dark');
  const colors = isDark ? darkColors : lightColors;

  useEffect(() => {
    getSettingsRequest()
      .then((settings) => {
        if (settings.themeMode === 'light' || settings.themeMode === 'dark' || settings.themeMode === 'system') {
          setModeState(settings.themeMode);
        } else {
          // never chosen: follow the phone
        }
      })
      .catch((error) => console.error('[ThemeProvider] load theme mode failed', error));
  }, []);

  // Keeps the window behind the app the same colour, so screen changes never flash white.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background)
      .then(() => {
        // background updated
      })
      .catch((error) => console.error('[ThemeProvider] set system background failed', error));
  }, [colors.background]);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    saveSettingRequest('themeMode', next)
      .then(() => {
        // saved for next launch
      })
      .catch((error) => console.error('[ThemeProvider.setMode] save theme mode failed', next, error));
  };

  return <ThemeContext.Provider value={{ colors, isDark, mode, setMode }}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): ThemeValue => useContext(ThemeContext);
