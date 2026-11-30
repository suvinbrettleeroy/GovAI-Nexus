/**
 * Citizen registration screen — POST /api/v1/auth/register
 * Only citizen (user_type = "citizen") registration is permitted.
 * Employee, officer, and admin accounts must be provisioned through the web portal.
 */
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../services/apiClient';

export default function RegisterScreen() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [form, setForm] = useState({ full_name_en: '', email: '', phone_number: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function set(key: keyof typeof form) {
    return (val: string) => setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleRegister() {
    const { full_name_en, email, phone_number, password, confirm } = form;
    if (!full_name_en.trim() || !email.trim() || !phone_number.trim() || !password) {
      setError('All fields are required.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await authApi.register({ full_name_en: full_name_en.trim(), email: email.trim(), phone_number: phone_number.trim(), password });
      const me = await authApi.me();
      await setAuth(data.access_token, {
        id: me.id,
        email: me.email,
        user_type: me.user_type,
        preferred_language: (me.preferred_language as 'en' | 'ta') ?? 'en',
      });
      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err?.detail ?? err?.message ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <View style={s.govBadge}><Text style={s.govBadgeText}>GOVERNMENT OF TAMIL NADU</Text></View>
          <Text style={s.appTitle}>GovAI Nexus</Text>
          <Text style={s.appSubtitle}>Citizen Registration</Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Create Citizen Account</Text>
          {!!error && <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View>}

          {([
            ['Full Name', 'full_name_en', 'name', 'words'],
            ['Email Address', 'email', 'email', 'none'],
            ['Phone Number', 'phone_number', 'tel', 'numeric'],
            ['Password', 'password', 'password', 'default'],
            ['Confirm Password', 'confirm', 'password', 'default'],
          ] as const).map(([label, key, autoComplete, keyboard]) => (
            <View key={key}>
              <Text style={s.label}>{label}</Text>
              <TextInput
                style={s.input}
                value={form[key as keyof typeof form]}
                onChangeText={set(key as keyof typeof form)}
                placeholder={label}
                secureTextEntry={key === 'password' || key === 'confirm'}
                keyboardType={keyboard as any}
                autoCapitalize={key === 'full_name_en' ? 'words' : 'none'}
                autoComplete={autoComplete as any}
              />
            </View>
          ))}

          <TouchableOpacity style={[s.button, loading && s.buttonDisabled]} onPress={handleRegister} disabled={loading}>
            <Text style={s.buttonText}>{loading ? 'Creating account…' : 'Register'}</Text>
          </TouchableOpacity>

          <View style={s.loginRow}>
            <Text style={s.loginText}>Already registered? </Text>
            <Link href="/(auth)/login" style={s.loginLink}>Sign in</Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#071B3B' },
  container: { flexGrow: 1, padding: 24, paddingTop: 60 },
  header: { alignItems: 'center', marginBottom: 24 },
  govBadge: { backgroundColor: '#F59E0B', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 4, marginBottom: 10 },
  govBadgeText: { color: '#071B3B', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  appTitle: { color: '#FFFFFF', fontSize: 26, fontWeight: 'bold' },
  appSubtitle: { color: '#94A3B8', fontSize: 13, marginTop: 4 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginBottom: 16 },
  errorBox: { backgroundColor: '#FEE2E2', padding: 10, borderRadius: 8, marginBottom: 12 },
  errorText: { color: '#DC2626', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 5 },
  input: {
    borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8,
    padding: 12, fontSize: 15, color: '#111827', marginBottom: 14,
    backgroundColor: '#F9FAFB',
  },
  button: { backgroundColor: '#6D28D9', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 4 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  loginText: { color: '#6B7280', fontSize: 13 },
  loginLink: { color: '#6D28D9', fontSize: 13, fontWeight: '600' },
});
