/**
 * Notifications screen — in-app notification feed with read/unread management.
 * Data from GET /api/v1/mobile/notifications
 */
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mobileApi, notificationsApi } from '../../services/apiClient';

export default function NotificationsScreen() {
  const qc = useQueryClient();
  const notifQ = useQuery({ queryKey: ['mobile-notifications'], queryFn: () => mobileApi.notifications(30) });

  const markAllMutation = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['mobile-notifications'] }); qc.invalidateQueries({ queryKey: ['mobile-home'] }); },
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['mobile-notifications'] }); qc.invalidateQueries({ queryKey: ['mobile-home'] }); },
  });

  const notifications = notifQ.data ?? [];
  const unread = notifications.filter((n: any) => !n.is_read).length;

  return (
    <ScrollView
      style={s.container}
      refreshControl={<RefreshControl refreshing={notifQ.isRefetching} onRefresh={notifQ.refetch} tintColor="#A78BFA" />}
    >
      <View style={s.header}>
        <Text style={s.headerTitle}>Notifications {unread > 0 ? `(${unread} unread)` : ''}</Text>
        {unread > 0 && (
          <TouchableOpacity style={s.markAllBtn} onPress={() => markAllMutation.mutate()}>
            <Text style={s.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {notifQ.isLoading ? (
        <Text style={s.loading}>Loading notifications…</Text>
      ) : notifications.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyTitle}>No notifications</Text>
          <Text style={s.emptyText}>You're all caught up!</Text>
        </View>
      ) : (
        notifications.map((n: any) => (
          <TouchableOpacity
            key={n.id}
            style={[s.card, !n.is_read && s.cardUnread]}
            onPress={() => !n.is_read && markReadMutation.mutate(n.id)}
          >
            {!n.is_read && <View style={s.dot} />}
            <View style={s.content}>
              <Text style={s.title}>{n.title}</Text>
              <Text style={s.message}>{n.message}</Text>
              <Text style={s.time}>{n.created_at ? new Date(n.created_at).toLocaleString() : ''}</Text>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  headerTitle: { fontSize: 17, fontWeight: 'bold', color: '#0F172A' },
  markAllBtn: { paddingHorizontal: 10, paddingVertical: 5 },
  markAllText: { color: '#6D28D9', fontSize: 13, fontWeight: '600' },
  loading: { textAlign: 'center', color: '#6B7280', marginTop: 40 },
  empty: { alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#374151', marginBottom: 8 },
  emptyText: { color: '#6B7280' },
  card: { flexDirection: 'row', backgroundColor: '#FFF', marginHorizontal: 12, marginBottom: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: '#6D28D9' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#6D28D9', marginTop: 4, marginRight: 10 },
  content: { flex: 1 },
  title: { fontSize: 14, fontWeight: '600', color: '#0F172A', marginBottom: 2 },
  message: { fontSize: 13, color: '#475569', lineHeight: 18 },
  time: { fontSize: 11, color: '#9CA3AF', marginTop: 4 },
});
