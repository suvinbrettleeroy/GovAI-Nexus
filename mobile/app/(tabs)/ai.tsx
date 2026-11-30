/**
 * AI Assistant screen — authenticated chat with RAG-grounded responses.
 * POST /api/v1/ai/chat  |  Rate limit: 10 req/min  |  Tamil & English support
 * AI advisory only — does not make legally binding decisions.
 */
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { aiApi, ApiError } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: any[];
  error?: boolean;
}

export default function AIAssistantScreen() {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: user?.preferred_language === 'ta'
        ? 'வணக்கம்! நான் GovAI உதவியாளர். தமிழ்நாடு அரசின் சேவைகள் மற்றும் திட்டங்களைப் பற்றி கேட்கலாம்.'
        : 'Welcome to GovAI Nexus AI Assistant. I can help you with Tamil Nadu government services, schemes, and application processes.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<'en' | 'ta'>(user?.preferred_language ?? 'en');
  const [conversationId, setConversationId] = useState<string | undefined>();
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { id: `u${Date.now()}`, role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiApi.chat(text, lang, conversationId);
      if (res.conversation_id && !conversationId) setConversationId(res.conversation_id);
      const aiMsg: Message = {
        id: `a${Date.now()}`,
        role: 'assistant',
        content: res.response,
        sources: res.sources,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      let errorText = 'Sorry, I could not process your request. Please try again.';
      if (err instanceof ApiError && err.status === 429) {
        errorText = 'Rate limit reached. Please wait a moment before sending another message.';
      } else if (err instanceof ApiError && err.status === 400) {
        errorText = 'Your message could not be processed. Please rephrase and try again.';
      }
      setMessages((prev) => [...prev, { id: `e${Date.now()}`, role: 'assistant', content: errorText, error: true }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={80}>
      {/* Language toggle */}
      <View style={s.langBar}>
        {(['en', 'ta'] as const).map((l) => (
          <TouchableOpacity key={l} style={[s.langBtn, lang === l && s.langBtnActive]} onPress={() => setLang(l)}>
            <Text style={[s.langBtnText, lang === l && s.langBtnTextActive]}>{l === 'en' ? 'English' : 'தமிழ்'}</Text>
          </TouchableOpacity>
        ))}
        <Text style={s.disclaimer}>Advisory only</Text>
      </View>

      {/* Messages */}
      <ScrollView ref={scrollRef} style={s.messages} contentContainerStyle={{ padding: 12 }}>
        {messages.map((msg) => (
          <View key={msg.id} style={[s.bubble, msg.role === 'user' ? s.userBubble : s.aiBubble, msg.error && s.errorBubble]}>
            <Text style={[s.bubbleText, msg.role === 'user' ? s.userText : s.aiText]}>{msg.content}</Text>
            {msg.sources && msg.sources.length > 0 && (
              <View style={s.sources}>
                <Text style={s.sourcesLabel}>Sources:</Text>
                {msg.sources.slice(0, 3).map((src: any, i: number) => (
                  <Text key={i} style={s.sourceItem}>• {src.title ?? src.chunk_id ?? 'Government document'}</Text>
                ))}
              </View>
            )}
          </View>
        ))}
        {loading && (
          <View style={[s.bubble, s.aiBubble]}>
            <Text style={s.aiText}>Thinking…</Text>
          </View>
        )}
      </ScrollView>

      {/* Input */}
      <View style={s.inputRow}>
        <TextInput
          style={s.input}
          value={input}
          onChangeText={setInput}
          placeholder={lang === 'ta' ? 'உங்கள் கேள்வியை தட்டச்சு செய்யுங்கள்…' : 'Ask about government services…'}
          placeholderTextColor="#9CA3AF"
          multiline
          returnKeyType="send"
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity style={[s.sendBtn, (!input.trim() || loading) && s.sendBtnDisabled]} onPress={sendMessage} disabled={!input.trim() || loading}>
          <Text style={s.sendBtnText}>→</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F8FAFC' },
  langBar: { flexDirection: 'row', backgroundColor: '#071B3B', padding: 10, alignItems: 'center', gap: 8 },
  langBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: '#475569' },
  langBtnActive: { backgroundColor: '#6D28D9', borderColor: '#6D28D9' },
  langBtnText: { color: '#94A3B8', fontSize: 12 },
  langBtnTextActive: { color: '#FFF', fontWeight: '600' },
  disclaimer: { flex: 1, textAlign: 'right', color: '#64748B', fontSize: 10, fontStyle: 'italic' },
  messages: { flex: 1 },
  bubble: { maxWidth: '85%', padding: 12, borderRadius: 14, marginBottom: 10 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#6D28D9', borderBottomRightRadius: 4 },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E2E8F0', borderBottomLeftRadius: 4 },
  errorBubble: { backgroundColor: '#FEE2E2', borderColor: '#FECACA' },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  userText: { color: '#FFF' },
  aiText: { color: '#0F172A' },
  sources: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  sourcesLabel: { fontSize: 10, color: '#6B7280', fontWeight: '600', marginBottom: 2 },
  sourceItem: { fontSize: 11, color: '#6D28D9', marginBottom: 1 },
  inputRow: { flexDirection: 'row', padding: 12, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E2E8F0', gap: 8 },
  input: { flex: 1, backgroundColor: '#F1F5F9', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: '#0F172A', maxHeight: 100 },
  sendBtn: { width: 44, height: 44, backgroundColor: '#6D28D9', borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
});
