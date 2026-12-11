// Bottom tabs: Meals (home), Workouts, Calendar, Insights, Profile. Settings opens from the gear on Profile.
import React from 'react';
import { ColorValue, Pressable, StyleSheet } from 'react-native';
import { router, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import TextCopy from '../../constants/Text';
import { fontSize, spacing } from '../../styles/theme';
import { selectHaptic } from '../../device/Haptics';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// Filled icon for the active tab, outline for the others.
const tabIcon = (active: IconName, inactive: IconName) => ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
  <Ionicons name={focused ? active : inactive} color={color as string} size={size} />
);

export default function TabsLayout() {
  const { colors } = useTheme();
  // The bar sits above Android's navigation (3 buttons or gesture bar), whose height comes from the insets.
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenListeners={{ tabPress: () => selectHaptic() }}
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, elevation: 0, height: 60 + insets.bottom, paddingTop: 6, paddingBottom: insets.bottom + 6 },
        tabBarLabelStyle: { fontSize: fontSize.tiny, fontWeight: '600' },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '800', fontSize: fontSize.heading },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: TextCopy.tabs.meals, tabBarIcon: tabIcon('restaurant', 'restaurant-outline') }} />
      <Tabs.Screen name="workouts" options={{ title: TextCopy.tabs.workouts, tabBarIcon: tabIcon('barbell', 'barbell-outline') }} />
      <Tabs.Screen name="calendar" options={{ title: TextCopy.tabs.calendar, tabBarIcon: tabIcon('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="dashboard" options={{ title: TextCopy.tabs.dashboard, tabBarIcon: tabIcon('stats-chart', 'stats-chart-outline') }} />
      <Tabs.Screen
        name="profile"
        options={{
          title: TextCopy.tabs.profile,
          tabBarIcon: tabIcon('person', 'person-outline'),
          headerRight: () => (
            <Pressable onPress={() => router.push('/settings')} hitSlop={12} style={{ marginRight: spacing.lg }} accessibilityRole="button" accessibilityLabel={TextCopy.tabs.settings}>
              <Ionicons name="settings-outline" size={22} color={colors.text} />
            </Pressable>
          ),
        }}
      />
    </Tabs>
  );
}
