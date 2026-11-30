/**
 * Services & Schemes browser — data from GET /api/v1/mobile/services and /mobile/schemes
 * Public endpoints; cached offline for 1 hour.
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { mobileApi } from '../../services/apiClient';

type Tab = 'services' | 'schemes';

export default function ServicesScreen() {
  const [tab, setTab] = useState<Tab>('services');
  const [search, setSearch] = useState('');

  const servicesQ = useQuery({ queryKey: ['mobile-services'], queryFn: () => mobileApi.services(), staleTime: 60 * 60 * 1000 });
  const schemesQ = useQuery({ queryKey: ['mobile-schemes'], queryFn: () => mobileApi.schemes(), staleTime: 60 * 60 * 1000 });

  const items = tab === 'services' ? (servicesQ.data ?? []) : (schemesQ.data ?? []);
  const isLoading = tab === 'services' ? servicesQ.isLoading : schemesQ.isLoading;
  const refetch = tab === 'services' ? servicesQ.refetch : schemesQ.refetch;
  const isRefetching = tab === 'services' ? servicesQ.isRefetching : schemesQ.isRefetching;

  const filtered = items.filter((item: any) => {
    const q = search.toLowerCase();
    return !q || (item.title_en ?? '').toLowerCase().includes(q) || (item.category ?? '').toLowerCase().includes(q);
  });

  return (
    <ScrollView
      style={s.container}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#A78BFA" />}
    >
      {/* Tab switcher */}
      <View style={s.tabs}>
        {(['services', 'schemes'] as Tab[]).map((t) => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t === 'services' ? 'Services' : 'Welfare Schemes'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search */}
      <View style={s.searchBox}>
        <TextInput
          style={s.search}
          value={search}
          onChangeText={setSearch}
          placeholder={`Search ${tab}…`}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      {/* Items */}
      <View style={s.list}>
        {isLoading ? (
          <Text style={s.loadingText}>Loading…</Text>
        ) : filtered.length === 0 ? (
          <Text style={s.emptyText}>No results found.</Text>
        ) : (
          filtered.map((item: any) => (
            <View key={item.id} style={s.card}>
              <Text style={s.cardTitle}>{item.title_en}</Text>
              {item.title_ta ? <Text style={s.cardTa}>{item.title_ta}</Text> : null}
              <View style={s.meta}>
                <Text style={s.metaTag}>{item.category}</Text>
                {tab === 'services' && item.fee != null && (
                  <Text style={s.fee}>Fee: ₹{item.fee}</Text>
                )}
                {tab === 'services' && item.sla_days != null && (
                  <Text style={s.sla}>SLA: {item.sla_days}d</Text>
                )}
                {tab === 'schemes' && item.target_group && (
                  <Text style={s.target}>{item.target_group}</Text>
                )}
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  tabs: { flexDirection: 'row', backgroundColor: '#071B3B', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 0 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#A78BFA' },
  tabText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
  tabTextActive: { color: '#A78BFA' },
  searchBox: { padding: 12, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  search: { backgroundColor: '#F1F5F9', borderRadius: 8, padding: 10, fontSize: 14, color: '#0F172A' },
  list: { padding: 12 },
  loadingText: { color: '#6B7280', textAlign: 'center', marginTop: 32 },
  emptyText: { color: '#9CA3AF', textAlign: 'center', marginTop: 32 },
  card: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: '#0F172A' },
  cardTa: { fontSize: 13, color: '#6D28D9', marginTop: 2 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  metaTag: { backgroundColor: '#F1F5F9', color: '#475569', fontSize: 11, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  fee: { backgroundColor: '#DCFCE7', color: '#15803D', fontSize: 11, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  sla: { backgroundColor: '#E0E7FF', color: '#3730A3', fontSize: 11, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  target: { backgroundColor: '#FEF3C7', color: '#92400E', fontSize: 11, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
});
