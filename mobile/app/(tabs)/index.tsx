/**
 * Citizen Dashboard — authenticated home screen.
 * Data from GET /api/v1/mobile/home
 */
import React from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { mobileApi } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import { useNetwork } from '../../hooks/useNetwork';
import { offlineCache } from '../../services/offlineCache';

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED: '#3B82F6',
  UNDER_REVIEW: '#F59E0B',
  APPROVED: '#10B981',
  REJECTED: '#EF4444',
  PENDING: '#6B7280',
};

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { isOnline } = useNetwork();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['mobile-home', user?.preferred_language ?? 'en'],
    queryFn: () => mobileApi.home(user?.preferred_language ?? 'en'),
    staleTime: 2 * 60 * 1000,
  });

  return (
    <ScrollView
      style={s.container}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#A78BFA" />}
    >
      {/* Hero */}
      <View style={s.hero}>
        <View style={s.row}>
          <View style={s.govBadge}><Text style={s.govBadgeText}>GOVT. OF TAMIL NADU</Text></View>
          {!isOnline && <View style={s.offlineBadge}><Text style={s.offlineBadgeText}>OFFLINE</Text></View>}
        </View>
        <Text style={s.greeting}>{isLoading ? 'Loading…' : (data?.greeting ?? `Welcome, ${user?.email?.split('@')[0]}`)}</Text>
        <View style={s.statsRow}>
          <View style={s.statBox}>
            <Text style={s.statNum}>{data?.active_applications_count ?? '-'}</Text>
            <Text style={s.statLabel}>Active Applications</Text>
          </View>
          <View style={s.statBox}>
            <Text style={s.statNum}>{data?.unread_notifications_count ?? '-'}</Text>
            <Text style={s.statLabel}>Unread Alerts</Text>
          </View>
        </View>
      </View>

      {/* Quick actions */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Quick Actions</Text>
        <View style={s.grid}>
          {[
            { label: '+ New Application', route: '/(tabs)/services' },
            { label: 'Track Application', route: '/(tabs)/applications' },
            { label: 'File Grievance', route: '/(tabs)/grievances' },
            { label: 'AI Assistant', route: '/(tabs)/ai' },
          ].map((item) => (
            <TouchableOpacity key={item.label} style={s.tile} onPress={() => router.push(item.route as any)}>
              <Text style={s.tileText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent applications */}
      {!!data?.recent_applications?.length && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Recent Applications</Text>
          {data.recent_applications.map((app: any) => (
            <TouchableOpacity
              key={app.id}
              style={s.appCard}
              onPress={() => router.push(`/(tabs)/applications` as any)}
            >
              <View style={s.row}>
                <Text style={s.appNum}>{app.application_number}</Text>
                <Text style={[s.statusBadge, { backgroundColor: STATUS_COLORS[app.current_status] ?? '#6B7280' }]}>
                  {app.current_status}
                </Text>
              </View>
              <Text style={s.appDate}>{app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : ''}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  hero: { backgroundColor: '#071B3B', padding: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  govBadge: { backgroundColor: '#F59E0B', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  govBadgeText: { color: '#071B3B', fontSize: 9, fontWeight: 'bold' },
  offlineBadge: { backgroundColor: '#EF4444', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  offlineBadgeText: { color: '#FFF', fontSize: 9, fontWeight: 'bold' },
  greeting: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: 12, alignItems: 'center' },
  statNum: { color: '#A78BFA', fontSize: 24, fontWeight: 'bold' },
  statLabel: { color: '#94A3B8', fontSize: 11, marginTop: 2 },
  section: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#0F172A', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '48%', backgroundColor: '#FFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  tileText: { fontSize: 13, fontWeight: '600', color: '#6D28D9' },
  appCard: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 8 },
  appNum: { fontSize: 13, fontWeight: 'bold', color: '#0F172A', flex: 1 },
  statusBadge: { color: '#FFF', fontSize: 10, fontWeight: 'bold', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  appDate: { fontSize: 11, color: '#64748B', marginTop: 4 },
});
