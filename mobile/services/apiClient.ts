/**
 * GovAI Nexus Mobile – Centralized API Client
 * All requests go through here; auth headers injected automatically.
 */
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

const API_BASE: string =
  Constants.expoConfig?.extra?.apiBaseUrl ?? 'http://10.0.2.2:8000/api/v1';

const TOKEN_KEY = 'govai_access_token';

class ApiError extends Error {
  constructor(public status: number, public detail: string) {
    super(detail);
    this.name = 'ApiError';
  }
}

async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requiresAuth = true,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> ?? {}),
  };

  if (requiresAuth) {
    const token = await getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE}${path}`;
  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body?.detail ?? detail;
    } catch {}
    throw new ApiError(res.status, detail);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : ({} as T);
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export const authApi = {
  login: (email: string, password: string) =>
    request<{ access_token: string; user_type: string }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ username_or_email: email, password }) },
      false,
    ),

  register: (data: {
    email: string;
    phone_number: string;
    password: string;
    full_name_en: string;
  }) =>
    request<{ access_token: string }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify({ ...data, user_type: 'citizen' }) },
      false,
    ),

  me: () => request<{ id: string; email: string; user_type: string; preferred_language: string }>('/auth/me'),

  logout: () => request<void>('/auth/logout', { method: 'POST' }),
};

// ---------------------------------------------------------------------------
// Mobile home
// ---------------------------------------------------------------------------
export const mobileApi = {
  home: (lang: 'en' | 'ta' = 'en') =>
    request<{
      greeting: string;
      active_applications_count: number;
      unread_notifications_count: number;
      recent_applications: any[];
    }>(`/mobile/home?lang=${lang}`),

  services: (lang: 'en' | 'ta' = 'en') =>
    request<any[]>(`/mobile/services?lang=${lang}`, {}, false),

  schemes: (lang: 'en' | 'ta' = 'en') =>
    request<any[]>(`/mobile/schemes?lang=${lang}`, {}, false),

  notifications: (limit = 20) =>
    request<any[]>(`/mobile/notifications?limit=${limit}`),

  notificationPreferences: () =>
    request<any[]>('/mobile/notifications/preferences'),

  updateNotificationPreferences: (prefs: { channel: string; event_type: string; is_enabled: boolean }[]) =>
    request<{ status: string }>('/mobile/notifications/preferences', {
      method: 'POST',
      body: JSON.stringify(prefs),
    }),

  registerDevice: (token: string, platform: 'ANDROID' | 'IOS', appVersion?: string) =>
    request<{ status: string; device_id: string }>('/mobile/device/register', {
      method: 'POST',
      body: JSON.stringify({ device_token: token, platform, app_version: appVersion ?? '1.0.0' }),
    }),

  unregisterDevice: (token: string) =>
    request<{ status: string }>('/mobile/device/unregister', {
      method: 'POST',
      body: JSON.stringify({ device_token: token }),
    }),
};

// ---------------------------------------------------------------------------
// Services & Schemes (full detail from services router)
// ---------------------------------------------------------------------------
export const servicesApi = {
  list: () => request<any[]>('/services', {}, false),
  detail: (id: string) => request<any>(`/services/${id}`, {}, false),
  schemeList: () => request<any[]>('/schemes', {}, false),
  schemeDetail: (id: string) => request<any>(`/schemes/${id}`, {}, false),
  checkEligibility: (schemeId: string, answers: Record<string, any>) =>
    request<any>('/schemes/check-eligibility', {
      method: 'POST',
      body: JSON.stringify({ scheme_id: schemeId, answers }),
    }),
};

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
export const applicationsApi = {
  list: () => request<any[]>('/applications'),
  get: (id: string) => request<any>(`/applications/${id}`),
  create: (data: { service_id: string; form_data?: Record<string, any> }) =>
    request<any>('/applications', { method: 'POST', body: JSON.stringify(data) }),
  history: (id: string) => request<any[]>(`/applications/${id}/history`),
};

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------
export const documentsApi = {
  list: () => request<any[]>('/documents/'),
  upload: (formData: FormData) => {
    // Multipart — no JSON Content-Type
    return getToken().then((token) => {
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      return fetch(`${API_BASE}/documents/upload`, {
        method: 'POST',
        headers,
        body: formData,
      }).then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new ApiError(res.status, body?.detail ?? `HTTP ${res.status}`);
        }
        return res.json();
      });
    });
  },
  download: (id: string) => `${API_BASE}/documents/${id}/download`,
};

// ---------------------------------------------------------------------------
// Grievances / Complaints
// ---------------------------------------------------------------------------
export const grievancesApi = {
  list: () => request<any[]>('/complaints'),
  get: (id: string) => request<any>(`/complaints/${id}`),
  create: (data: { subject: string; description: string; category: string }) =>
    request<any>('/complaints', { method: 'POST', body: JSON.stringify(data) }),
};

// ---------------------------------------------------------------------------
// Notifications (in-app from notifications router)
// ---------------------------------------------------------------------------
export const notificationsApi = {
  list: () => request<any[]>('/notifications'),
  unreadCount: () => request<{ count: number }>('/notifications/unread-count'),
  markRead: (id: string) =>
    request<void>(`/notifications/${id}/mark-read`, { method: 'POST' }),
  markAllRead: () => request<void>('/notifications/mark-all-read', { method: 'POST' }),
};

// ---------------------------------------------------------------------------
// AI Assistant
// ---------------------------------------------------------------------------
export const aiApi = {
  chat: (message: string, language: 'en' | 'ta' = 'en', conversationId?: string) =>
    request<{ response: string; sources?: any[]; conversation_id?: string }>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, language, conversation_id: conversationId }),
    }),
  conversations: () => request<any[]>('/ai/conversations'),
  conversation: (id: string) => request<any>(`/ai/conversations/${id}`),
  feedback: (messageId: string, rating: number) =>
    request<void>('/ai/feedback', {
      method: 'POST',
      body: JSON.stringify({ message_id: messageId, rating }),
    }),
};

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------
export const profileApi = {
  get: () => request<any>('/profile'),
  update: (data: Partial<{ full_name_en: string; phone_number: string; preferred_language: string }>) =>
    request<any>('/profile', { method: 'PATCH', body: JSON.stringify(data) }),
};

export { ApiError };
