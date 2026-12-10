// Bottom tabs: Meals (home), Workouts, Dashboard, Profile, Settings.
import React from 'react';
import { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import TextCopy from '../../constants/Text';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const tabIcon = (name: IconName) => ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: Colors.primary, headerStyle: { backgroundColor: Colors.surface }, headerTintColor: Colors.text }}>
      <Tabs.Screen name="index" options={{ title: TextCopy.tabs.meals, tabBarIcon: tabIcon('restaurant-outline') }} />
      <Tabs.Screen name="workouts" options={{ title: TextCopy.tabs.workouts, tabBarIcon: tabIcon('barbell-outline') }} />
      <Tabs.Screen name="dashboard" options={{ title: TextCopy.tabs.dashboard, tabBarIcon: tabIcon('stats-chart-outline') }} />
      <Tabs.Screen name="profile" options={{ title: TextCopy.tabs.profile, tabBarIcon: tabIcon('person-outline') }} />
      <Tabs.Screen name="settings" options={{ title: TextCopy.tabs.settings, tabBarIcon: tabIcon('settings-outline') }} />
    </Tabs>
  );
}
