/**
 * Grievances screen — submit and track grievances.
 * Data from GET/POST /api/v1/complaints
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Modal, TextInput, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { grievancesApi } from '../../services/apiClient';

const STATUS_COLOR: Record<string, string> = {
  OPEN: '#3B82F6', IN_PROGRESS: '#F59E0B', RESOLVED: '#10B981', CLOSED: '#6B7280',
};

const CATEGORIES = ['Service Delay', 'Document Issue', 'Officer Conduct', 'Technical Problem', 'Other'];

export default function GrievancesScreen() {
  const qc = useQueryClient();
  const [showNew, setShowNew] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');

  const grievancesQ = useQuery({ queryKey: ['grievances'], queryFn: grievancesApi.list });

  const createMutation = useMutation({
    mutationFn: () => grievancesApi.create({ subject, description, category }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['grievances'] });
      setShowNew(false);
      setSubject(''); setDescription(''); setCategory('');
      Alert.alert('Grievance Filed', 'Your grievance has been submitted. You will receive a reference number and updates via notifications.');
    },
    onError: (err: any) => {
      Alert.alert('Submission Failed', err?.detail ?? 'Could not file grievance. Please try again.');
    },
  });

  const grievances = grievancesQ.data ?? [];

  return (
    <View style={s.flex}>
      <ScrollView
        style={s.container}
        refreshControl={<RefreshControl refreshing={grievancesQ.isRefetching} onRefresh={grievancesQ.refetch} tintColor="#A78BFA" />}
      >
        <View style={s.header}>
          <Text style={s.headerTitle}>My Grievances</Text>
          <TouchableOpacity style={s.newBtn} onPress={() => setShowNew(true)}>
            <Text style={s.newBtnText}>+ File</Text>
          </TouchableOpacity>
        </View>

        {grievancesQ.isLoading ? (
          <Text style={s.loading}>Loading grievances…</Text>
        ) : grievances.length === 0 ? (
          <View style={s.empty}>
            <Text style={s.emptyTitle}>No grievances</Text>
            <Text style={s.emptyText}>Tap "+ File" to submit a grievance to the department.</Text>
          </View>
        ) : (
          grievances.map((g: any) => (
            <View key={g.id} style={s.card}>
              <View style={s.row}>
                <Text style={s.ref}>{g.complaint_number ?? g.id.slice(0, 10)}</Text>
                <Text style={[s.badge, { backgroundColor: STATUS_COLOR[g.status] ?? '#6B7280' }]}>{g.status}</Text>
              </View>
              <Text style={s.subject}>{g.subject}</Text>
              <Text style={s.category}>{g.category}</Text>
              <Text style={s.date}>{g.created_at ? new Date(g.created_at).toLocaleDateString() : ''}</Text>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={showNew} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowNew(false)}>
        <View style={s.modal}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>File Grievance</Text>
            <TouchableOpacity onPress={() => setShowNew(false)}><Text style={s.closeBtn}>✕</Text></TouchableOpacity>
          </View>
          <ScrollView style={s.modalBody}>
            <Text style={s.label}>Category</Text>
            <View style={s.catRow}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity key={c} style={[s.catChip, category === c && s.catChipActive]} onPress={() => setCategory(c)}>
                  <Text style={[s.catText, category === c && s.catTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={s.label}>Subject</Text>
            <TextInput style={s.input} value={subject} onChangeText={setSubject} placeholder="Brief subject of your grievance" />

            <Text style={s.label}>Description</Text>
            <TextInput
              style={s.textarea}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your grievance in detail…"
              multiline
              numberOfLines={5}
            />

            <TouchableOpacity
              style={[s.submitBtn, (!subject || !description || !category || createMutation.isPending) && s.submitBtnDisabled]}
              onPress={() => createMutation.mutate()}
              disabled={!subject || !description || !category || createMutation.isPending}
            >
              <Text style={s.submitBtnText}>{createMutation.isPending ? 'Submitting…' : 'Submit Grievance'}</Text>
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
  newBtn: { backgroundColor: '#DC2626', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  newBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  loading: { textAlign: 'center', color: '#6B7280', marginTop: 40 },
  empty: { alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#374151', marginBottom: 8 },
  emptyText: { color: '#6B7280', textAlign: 'center' },
  card: { backgroundColor: '#FFF', margin: 12, marginTop: 0, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  ref: { fontWeight: 'bold', fontSize: 12, color: '#0F172A', flex: 1 },
  badge: { color: '#FFF', fontSize: 10, fontWeight: 'bold', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  subject: { fontSize: 13, fontWeight: '600', color: '#1E293B', marginBottom: 2 },
  category: { fontSize: 11, color: '#6D28D9' },
  date: { fontSize: 11, color: '#9CA3AF', marginTop: 4 },
  modal: { flex: 1, backgroundColor: '#FFF' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', backgroundColor: '#071B3B' },
  modalTitle: { fontSize: 17, fontWeight: 'bold', color: '#FFF' },
  closeBtn: { fontSize: 20, color: '#94A3B8', paddingHorizontal: 8 },
  modalBody: { flex: 1, padding: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 16 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  catChipActive: { backgroundColor: '#DC2626', borderColor: '#DC2626' },
  catText: { fontSize: 12, color: '#374151' },
  catTextActive: { color: '#FFF', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 12, fontSize: 14, color: '#111827', marginBottom: 4 },
  textarea: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 12, minHeight: 120, textAlignVertical: 'top', fontSize: 14, color: '#111827' },
  submitBtn: { backgroundColor: '#DC2626', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 24, marginBottom: 40 },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
});
