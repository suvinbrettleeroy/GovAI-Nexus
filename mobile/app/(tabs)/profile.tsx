/**
 * Profile screen — view/edit profile, manage notification preferences, logout.
 * Data from GET/PATCH /api/v1/profile  |  POST /api/v1/mobile/device/unregister on logout.
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch, Alert, TextInput } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { profileApi, mobileApi, authApi } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';

const CHANNELS = ['IN_APP', 'PUSH'];
const EVENT_TYPES = ['APPLICATION_UPDATE', 'SCHEME_ALERT', 'RENEWAL_REMINDER', 'GRIEVANCE_UPDATE', 'GENERAL'];

export default function ProfileScreen() {
  const router = useRouter();
  const qc = useQueryClient();
  const { clearAuth } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [nameEdit, setNameEdit] = useState('');

  const profileQ = useQuery({ queryKey: ['profile'], queryFn: profileApi.get });
  const prefsQ = useQuery({ queryKey: ['notif-prefs'], queryFn: mobileApi.notificationPreferences });

  const updateProfileMutation = useMutation({
    mutationFn: (data: { full_name_en?: string }) => profileApi.update(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['profile'] }); setEditing(false); },
  });

  const updatePrefsMutation = useMutation({
    mutationFn: (prefs: { channel: string; event_type: string; is_enabled: boolean }[]) =>
      mobileApi.updateNotificationPreferences(prefs),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notif-prefs'] }),
  });

  async function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          try { await authApi.logout(); } catch {}
          await clearAuth();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }

  function isPrefEnabled(channel: string, eventType: string): boolean {
    const prefs = prefsQ.data ?? [];
    const pref = prefs.find((p: any) => p.channel === channel && p.event_type === eventType);
    return pref?.is_enabled ?? true;
  }

  async function togglePref(channel: string, eventType: string, enabled: boolean) {
    await updatePrefsMutation.mutateAsync([{ channel, event_type: eventType, is_enabled: enabled }]);
  }

  const profile = profileQ.data;

  return (
    <ScrollView style={s.container}>
      {/* Profile card */}
      <View style={s.profileCard}>
        <View style={s.avatar}><Text style={s.avatarText}>{(profile?.full_name_en ?? '?')[0].toUpperCase()}</Text></View>
        {editing ? (
          <>
            <TextInput style={s.editInput} value={nameEdit} onChangeText={setNameEdit} placeholder="Full name" autoFocus />
            <View style={s.editRow}>
              <TouchableOpacity style={s.saveBtn} onPress={() => updateProfileMutation.mutate({ full_name_en: nameEdit })}>
                <Text style={s.saveBtnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.cancelBtn} onPress={() => setEditing(false)}>
                <Text style={s.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <Text style={s.name}>{profile?.full_name_en ?? '—'}</Text>
            <Text style={s.email}>{profile?.email ?? '—'}</Text>
            <Text style={s.type}>{profile?.user_type?.toUpperCase() ?? 'CITIZEN'}</Text>
            <TouchableOpacity style={s.editBtn} onPress={() => { setNameEdit(profile?.full_name_en ?? ''); setEditing(true); }}>
              <Text style={s.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Notification preferences */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Notification Preferences</Text>
        {CHANNELS.map((channel) => (
          <View key={channel} style={s.channelBlock}>
            <Text style={s.channelLabel}>{channel}</Text>
            {EVENT_TYPES.map((evt) => (
              <View key={evt} style={s.prefRow}>
                <Text style={s.prefLabel}>{evt.replace(/_/g, ' ')}</Text>
                <Switch
                  value={isPrefEnabled(channel, evt)}
                  onValueChange={(val) => togglePref(channel, evt, val)}
                  trackColor={{ true: '#6D28D9', false: '#D1D5DB' }}
                  thumbColor="#FFF"
                />
              </View>
            ))}
          </View>
        ))}
      </View>

      {/* Sign out */}
      <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
        <Text style={s.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  profileCard: { backgroundColor: '#071B3B', padding: 24, alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#6D28D9', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#FFF', fontSize: 28, fontWeight: 'bold' },
  name: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  email: { color: '#94A3B8', fontSize: 13, marginBottom: 4 },
  type: { color: '#F59E0B', fontSize: 11, fontWeight: 'bold', marginBottom: 12 },
  editBtn: { borderWidth: 1, borderColor: '#475569', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 7 },
  editBtnText: { color: '#94A3B8', fontSize: 13 },
  editInput: { backgroundColor: '#FFF', borderRadius: 8, padding: 10, width: '80%', fontSize: 15, marginBottom: 12 },
  editRow: { flexDirection: 'row', gap: 10 },
  saveBtn: { backgroundColor: '#6D28D9', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 8 },
  saveBtnText: { color: '#FFF', fontWeight: '600' },
  cancelBtn: { borderWidth: 1, borderColor: '#475569', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 8 },
  cancelBtnText: { color: '#94A3B8' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#0F172A', marginBottom: 12 },
  channelBlock: { marginBottom: 16, backgroundColor: '#FFF', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  channelLabel: { fontSize: 12, fontWeight: 'bold', color: '#6D28D9', textTransform: 'uppercase', marginBottom: 8 },
  prefRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  prefLabel: { fontSize: 13, color: '#374151', flex: 1 },
  logoutBtn: { margin: 16, marginTop: 8, backgroundColor: '#FEE2E2', padding: 14, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#FECACA', marginBottom: 40 },
  logoutText: { color: '#DC2626', fontWeight: 'bold', fontSize: 15 },
});
