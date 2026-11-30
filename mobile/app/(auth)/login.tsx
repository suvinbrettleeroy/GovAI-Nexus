/**
 * Login screen — connects to POST /api/v1/auth/login
 * Only citizen login is exposed from this screen.
 * Employee / officer / admin provisioning is never accessible here.
 */
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../services/apiClient';

export default function LoginScreen() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await authApi.login(email.trim(), password);
      const me = await authApi.me();
      await setAuth(data.access_token, {
        id: me.id,
        email: me.email,
        user_type: me.user_type,
        preferred_language: (me.preferred_language as 'en' | 'ta') ?? 'en',
      });
      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err?.detail ?? err?.message ?? 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={s.header}>
          <View style={s.govBadge}><Text style={s.govBadgeText}>GOVERNMENT OF TAMIL NADU</Text></View>
          <Text style={s.appTitle}>GovAI Nexus</Text>
          <Text style={s.appSubtitle}>Digital Governance Platform</Text>
        </View>

        {/* Form */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Citizen Sign In</Text>

          {!!error && <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View>}

          <Text style={s.label}>Email / Phone</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <Text style={s.label}>Password</Text>
          <TextInput
            style={s.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            autoComplete="password"
          />

          <TouchableOpacity style={[s.button, loading && s.buttonDisabled]} onPress={handleLogin} disabled={loading}>
            <Text style={s.buttonText}>{loading ? 'Signing in…' : 'Sign In'}</Text>
          </TouchableOpacity>

          <View style={s.registerRow}>
            <Text style={s.registerText}>New citizen? </Text>
            <Link href="/(auth)/register" style={s.registerLink}>Register here</Link>
          </View>
        </View>

        <Text style={s.footer}>For government officials, use the web portal.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#071B3B' },
  container: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 32 },
  govBadge: { backgroundColor: '#F59E0B', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 4, marginBottom: 12 },
  govBadgeText: { color: '#071B3B', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  appTitle: { color: '#FFFFFF', fontSize: 32, fontWeight: 'bold', letterSpacing: 1 },
  appSubtitle: { color: '#94A3B8', fontSize: 13, marginTop: 4 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#0F172A', marginBottom: 20 },
  errorBox: { backgroundColor: '#FEE2E2', padding: 10, borderRadius: 8, marginBottom: 12 },
  errorText: { color: '#DC2626', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8,
    padding: 12, fontSize: 15, color: '#111827', marginBottom: 16,
    backgroundColor: '#F9FAFB',
  },
  button: { backgroundColor: '#6D28D9', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 4 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  registerText: { color: '#6B7280', fontSize: 13 },
  registerLink: { color: '#6D28D9', fontSize: 13, fontWeight: '600' },
  footer: { color: '#64748B', fontSize: 11, textAlign: 'center', marginTop: 24 },
});
