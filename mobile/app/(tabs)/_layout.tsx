import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';

function TabIcon({ focused, label }: { focused: boolean; label: string }) {
  return <Text style={[ts.icon, focused && ts.iconActive]}>{label[0]}</Text>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#071B3B' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarStyle: { backgroundColor: '#071B3B', borderTopColor: '#1E3A5F', height: 60 },
        tabBarActiveTintColor: '#A78BFA',
        tabBarInactiveTintColor: '#64748B',
        tabBarLabelStyle: { fontSize: 11, marginBottom: 4 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarLabel: 'Home' }} />
      <Tabs.Screen name="services" options={{ title: 'Services', tabBarLabel: 'Services' }} />
      <Tabs.Screen name="applications" options={{ title: 'Applications', tabBarLabel: 'Applications' }} />
      <Tabs.Screen name="grievances" options={{ title: 'Grievances', tabBarLabel: 'Grievances' }} />
      <Tabs.Screen name="ai" options={{ title: 'AI Assistant', tabBarLabel: 'AI' }} />
      <Tabs.Screen name="notifications" options={{ title: 'Notifications', tabBarLabel: 'Alerts' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarLabel: 'Profile' }} />
      <Tabs.Screen name="requests" options={{ href: null }} />
    </Tabs>
  );
}

const ts = StyleSheet.create({
  icon: { fontSize: 18, color: '#64748B' },
  iconActive: { color: '#A78BFA' },
});
