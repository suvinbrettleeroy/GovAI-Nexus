/**
 * Applications screen — list + submit + track.
 * Data from GET/POST /api/v1/applications
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Modal, TextInput, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationsApi, servicesApi } from '../../services/apiClient';

const STATUS_COLOR: Record<string, string> = {
  SUBMITTED: '#3B82F6',
  UNDER_REVIEW: '#F59E0B',
  APPROVED: '#10B981',
  REJECTED: '#EF4444',
};

export default function ApplicationsScreen() {
  const qc = useQueryClient();
  const [showNew, setShowNew] = useState(false);
  const [serviceId, setServiceId] = useState('');
  const [formData, setFormData] = useState('');

  const appsQ = useQuery({ queryKey: ['applications'], queryFn: applicationsApi.list });
  const servicesQ = useQuery({ queryKey: ['services-list'], queryFn: servicesApi.list });

  const createMutation = useMutation({
    mutationFn: (data: { service_id: string }) => applicationsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['applications'] });
      qc.invalidateQueries({ queryKey: ['mobile-home'] });
      setShowNew(false);
      setServiceId('');
      Alert.alert('Application Submitted', 'Your application has been submitted. You will receive updates via notifications.');
    },
    onError: (err: any) => {
      Alert.alert('Submission Failed', err?.detail ?? err?.message ?? 'Could not submit application.');
    },
  });

  const apps = appsQ.data ?? [];
  const services = servicesQ.data ?? [];

  return (
    <View style={s.flex}>
      <ScrollView
        style={s.container}
        refreshControl={<RefreshControl refreshing={appsQ.isRefetching} onRefresh={appsQ.refetch} tintColor="#A78BFA" />}
      >
        <View style={s.header}>
          <Text style={s.headerTitle}>My Applications</Text>
          <TouchableOpacity style={s.newBtn} onPress={() => setShowNew(true)}>
            <Text style={s.newBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>

        {appsQ.isLoading ? (
          <Text style={s.loading}>Loading applications…</Text>
        ) : apps.length === 0 ? (
          <View style={s.empty}>
            <Text style={s.emptyTitle}>No applications yet</Text>
            <Text style={s.emptyText}>Tap "+ New" to start a government service application.</Text>
          </View>
        ) : (
          apps.map((app: any) => (
            <View key={app.id} style={s.card}>
              <View style={s.row}>
                <Text style={s.appNum}>{app.application_number}</Text>
                <Text style={[s.badge, { backgroundColor: STATUS_COLOR[app.current_status] ?? '#6B7280' }]}>
                  {app.current_status}
                </Text>
              </View>
              <Text style={s.serviceName}>{app.service?.title_en ?? app.service_id}</Text>
              <Text style={s.date}>{app.submitted_at ? `Submitted: ${new Date(app.submitted_at).toLocaleDateString()}` : ''}</Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* New application modal */}
      <Modal visible={showNew} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowNew(false)}>
        <View style={s.modal}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>New Application</Text>
            <TouchableOpacity onPress={() => setShowNew(false)}><Text style={s.closeBtn}>✕</Text></TouchableOpacity>
          </View>

          <ScrollView style={s.modalBody}>
            <Text style={s.label}>Select Service</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.serviceList}>
              {services.map((srv: any) => (
                <TouchableOpacity
                  key={srv.id}
                  style={[s.serviceChip, serviceId === srv.id && s.serviceChipActive]}
                  onPress={() => setServiceId(srv.id)}
                >
                  <Text style={[s.serviceChipText, serviceId === srv.id && s.serviceChipTextActive]}>
                    {srv.title_en}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={s.label}>Additional Notes (optional)</Text>
            <TextInput
              style={s.textarea}
              value={formData}
              onChangeText={setFormData}
              placeholder="Any additional information…"
              multiline
              numberOfLines={4}
            />

            <TouchableOpacity
              style={[s.submitBtn, (!serviceId || createMutation.isPending) && s.submitBtnDisabled]}
              onPress={() => createMutation.mutate({ service_id: serviceId })}
              disabled={!serviceId || createMutation.isPending}
            >
              <Text style={s.submitBtnText}>{createMutation.isPending ? 'Submitting…' : 'Submit Application'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  newBtn: { backgroundColor: '#6D28D9', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  newBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  loading: { textAlign: 'center', color: '#6B7280', marginTop: 40 },
  empty: { alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#374151', marginBottom: 8 },
  emptyText: { color: '#6B7280', textAlign: 'center' },
  card: { backgroundColor: '#FFF', margin: 12, marginTop: 0, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  appNum: { fontWeight: 'bold', fontSize: 13, color: '#0F172A', flex: 1 },
  badge: { color: '#FFF', fontSize: 10, fontWeight: 'bold', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  serviceName: { fontSize: 13, color: '#475569' },
  date: { fontSize: 11, color: '#9CA3AF', marginTop: 4 },
  modal: { flex: 1, backgroundColor: '#FFF' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', backgroundColor: '#071B3B' },
  modalTitle: { fontSize: 17, fontWeight: 'bold', color: '#FFF' },
  closeBtn: { fontSize: 20, color: '#94A3B8', paddingHorizontal: 8 },
  modalBody: { flex: 1, padding: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 16 },
  serviceList: { flexDirection: 'row' },
  serviceChip: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8, backgroundColor: '#F9FAFB' },
  serviceChipActive: { backgroundColor: '#6D28D9', borderColor: '#6D28D9' },
  serviceChipText: { fontSize: 13, color: '#374151' },
  serviceChipTextActive: { color: '#FFF', fontWeight: '600' },
  textarea: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 12, minHeight: 100, textAlignVertical: 'top', fontSize: 14, color: '#111827' },
  submitBtn: { backgroundColor: '#6D28D9', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 24, marginBottom: 40 },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
});
