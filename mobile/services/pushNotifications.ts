/**
 * GovAI Nexus Mobile – Push Notifications Service
 * Registers Expo push token with the authenticated backend.
 * Token is stored in DB (registered_mobile_devices) against the user's account.
 * Credential-free: Expo project ID is from app.json — never hardcoded here.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { mobileApi } from './apiClient';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const pushNotificationsService = {
  async registerForPushNotificationsAsync(): Promise<string | null> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('govai_alerts', {
        name: 'GovAI Nexus Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#6D28D9',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.warn('[PushNotifications] Permission not granted.');
      return null;
    }

    try {
      const pushTokenData = await Notifications.getExpoPushTokenAsync();
      const token = pushTokenData.data;
      const platform = (Platform.OS === 'ios' ? 'IOS' : 'ANDROID') as 'IOS' | 'ANDROID';

      await mobileApi.registerDevice(token, platform);
      return token;
    } catch (error) {
      console.warn('[PushNotifications] Token registration failed:', error);
      return null;
    }
  },

  async unregisterDevice(token: string): Promise<void> {
    try {
      await mobileApi.unregisterDevice(token);
    } catch (error) {
      console.warn('[PushNotifications] Token unregistration failed:', error);
    }
  },
};
