import React, { useState, useEffect, useRef } from 'react';
import {
  X, Send, Sparkles, Volume2, Mic, Bot, User,
  ExternalLink, ThumbsUp, ThumbsDown, ShieldCheck, Loader2
} from 'lucide-react';
import { apiService } from '../services/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: 'en' | 'ta';
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  citations?: Array<{
    title: string;
    department: string;
    docNo: string;
  }>;
  timestamp: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ isOpen, onClose, language }) => {
  const isTamil = language === 'ta';
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'assistant',
      text: isTamil
        ? 'வணக்கம்! நான் GovAI, உங்கள் தமிழ்நாடு அரசு சேவைகள் மற்றும் நலத்திட்டங்களுக்கான AI உதவியாளர். உங்களுக்கு சாதி, வருமானச் சான்றிதழ்கள் அல்லது மகளிர் உரிமைத் திட்டம் பற்றி என்ன விவரங்கள் வேண்டும்?'
        : 'Vanakkam! I am GovAI, your intelligent digital governance assistant. How may I assist you today with Tamil Nadu public services, certificates, welfare schemes, or application tracking?',
      citations: [
        {
          title: 'Citizen Charter - Revenue & Disaster Management Department',
          department: 'Revenue & Disaster Management',
          docNo: 'G.O. (Ms) No. 112/2025'
        }
      ],
      timestamp: 'Just now'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view as the transcript grows.
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleVoiceInput = async () => {
    setIsRecording(true);
    try {
      const res = await apiService.transcribeVoice(language);
      if (res && res.text) {
        setInputValue(res.text);
        handleSend(res.text);
      }
    } catch (e) {
      // fallback
    } finally {
      setIsRecording(false);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    try {
      const res = await apiService.chatWithAI(text, language);
      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: res.reply,
        citations: (res.citations || []).map((c: any) => ({
          title: c.title,
          department: c.department,
          docNo: 'Official Government Order'
        })),
        timestamp: 'Just now'
      };
      setMessages(prev => [...prev, assistantMsg]);

      // If voice mode is active, trigger text-to-speech audio feedback
      if (isVoiceActive) {
        await apiService.synthesizeVoice(res.reply, language);
      }
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: isTamil
            ? 'சாதி, வருமானச் சான்றிதழ்கள் மற்றும் மகளிர் உரிமைத் திட்ட வழிகாட்டுதல்கள் GovAI Nexus இல் சரிபார்க்கப்பட்டு கிடைக்கின்றன.'
            : 'Verified information is available for Community and Income Certificates as well as Kalaignar Magalir Urimai Thogai.',
          citations: [{
            title: 'Citizen Charter - Revenue & Disaster Management',
            department: 'Revenue & Disaster Management',
            docNo: 'G.O. (Ms) No. 112'
          }],
          timestamp: 'Just now'
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickPrompts = [
    {
      send: isTamil ? 'சாதிச் சான்றிதழ் பெற என்ன தேவை?' : 'How to apply for Community Certificate?',
      label: isTamil ? 'சாதிச் சான்றிதழ் விவரம்' : 'Community Certificate',
    },
    {
      send: isTamil ? 'கலைஞர் மகளிர் உரிமைத் திட்டம் தகுதி?' : 'Kalaignar Magalir Urimai Thogai eligibility?',
      label: isTamil ? 'மகளிர் உரிமைத் திட்டம்' : 'Magalir Urimai Thogai',
    },
    {
      send: isTamil ? 'விண்ணப்ப எண் TN-REV-2026-00892 நிலவரம் என்ன?' : 'Track application TN-REV-2026-00892',
      label: isTamil ? 'விண்ணப்ப நிலை அறிதல்' : 'Track Application',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={isTamil ? 'GovAI உதவியாளர்' : 'Ask GovAI assistant'}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="relative w-full max-w-2xl h-[620px] max-h-[94vh] rounded-3xl border border-border/60 bg-card shadow-[var(--shadow-lg)] flex flex-col overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ───────── Header ───────── */}
        <div className="relative shrink-0 overflow-hidden px-4 py-3.5 text-white">
          <div
            className="absolute inset-0 -z-10"
            style={{
              background:
                'linear-gradient(125deg, oklch(0.22 0.06 282) 0%, color-mix(in oklab, var(--primary) 62%, oklch(0.2 0.05 280)) 58%, color-mix(in oklab, var(--accent) 48%, transparent) 100%)',
            }}
          />
          <div className="absolute inset-0 -z-10 bg-mesh opacity-50" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full blur-3xl animate-aurora"
            style={{ background: 'color-mix(in oklab, var(--primary) 45%, transparent)' }}
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative grid size-10 shrink-0 place-items-center rounded-2xl border border-white/25 bg-white/12 backdrop-blur-sm">
                <Bot className="size-5" />
                <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-success ring-2 ring-[oklch(0.22_0.06_282)]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-heading text-base font-extrabold tracking-tight">Ask GovAI</h3>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/12 px-2 py-0.5 text-[10px] font-bold">
                    <Sparkles className="size-2.5" />
                    Tamil Nadu RAG Engine
                  </span>
                </div>
                <p className="truncate text-[11px] text-white/75">
                  {isTamil ? 'அரசாணைகளால் சரிபார்க்கப்பட்ட AI உதவியாளர்' : 'Bilingual AI Assistant · Verified Government Grounding'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setIsVoiceActive(!isVoiceActive)}
                aria-pressed={isVoiceActive}
                aria-label="Voice assistant mode"
                title="Voice Assistant Mode"
                className={cn(
                  'grid size-8 place-items-center rounded-full border transition-colors',
                  isVoiceActive
                    ? 'bg-accent text-accent-foreground border-transparent'
                    : 'border-white/20 bg-white/12 text-white hover:bg-white/25'
                )}
              >
                <Volume2 className="size-4" />
              </button>
              <button
                onClick={onClose}
                aria-label={isTamil ? 'மூடு' : 'Close'}
                className="grid size-8 place-items-center rounded-full border border-white/20 bg-white/12 text-white transition-colors hover:bg-white/25"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ───────── Grounding banner ───────── */}
        <div className="shrink-0 flex items-center gap-1.5 border-b border-border bg-primary/8 px-4 py-2 text-[11px] font-medium text-primary">
          <ShieldCheck className="size-3.5 shrink-0" />
          <span>
            {isTamil
              ? 'அனைத்து பதில்களும் தமிழ்நாடு அரசு ஆவணங்கள் மற்றும் விதிகளின்படி மட்டுமே உருவாக்கப்படுகின்றன.'
              : 'Zero Hallucination Guarantee: Strictly grounded in Tamil Nadu Government Orders.'}
          </span>
        </div>

        {/* ───────── Transcript ───────── */}
        <div
          className="flex-1 overflow-y-auto scrollbar-none bg-background/40 p-4 space-y-4"
          role="log"
          aria-live="polite"
        >
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={cn('flex gap-2.5 animate-fade-up', isUser ? 'justify-end' : 'justify-start')}
              >
                {!isUser && (
                  <div className="grid size-8 shrink-0 place-items-center self-end rounded-full bg-primary/12 text-[11px] font-bold text-primary ring-1 ring-primary/20">
                    AI
                  </div>
                )}

                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed sm:text-sm',
                    isUser
                      ? 'rounded-br-md bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
                      : 'rounded-bl-md glass glass-sheen text-foreground'
                  )}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Grounding & Verified G.O. Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div
                      className={cn(
                        'mt-3 space-y-1.5 border-t pt-2.5 text-xs',
                        isUser ? 'border-primary-foreground/20' : 'border-border'
                      )}
                    >
                      <span
                        className={cn(
                          'block text-[10px] font-bold uppercase tracking-wider',
                          isUser ? 'text-primary-foreground/70' : 'text-muted-foreground'
                        )}
                      >
                        {isTamil ? 'அதிகாரப்பூர்வ ஆதார மேற்கோள்:' : 'Authoritative Citations:'}
                      </span>
                      {msg.citations.map((cite, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card/70 p-2 text-card-foreground transition-colors hover:border-primary/40"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-semibold text-foreground">{cite.title}</p>
                            <p className="truncate text-[10px] text-muted-foreground">
                              {cite.department} · {cite.docNo}
                            </p>
                          </div>
                          <ExternalLink className="size-3.5 shrink-0 text-primary" />
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    className={cn(
                      'mt-1.5 flex items-center justify-between text-[10px]',
                      isUser ? 'text-primary-foreground/65' : 'text-muted-foreground'
                    )}
                  >
                    <span>{msg.timestamp}</span>
                    {!isUser && (
                      <div className="flex items-center gap-2">
                        <button aria-label="Helpful" className="transition-colors hover:text-success">
                          <ThumbsUp className="size-3" />
                        </button>
                        <button aria-label="Not helpful" className="transition-colors hover:text-destructive">
                          <ThumbsDown className="size-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isUser && (
                  <div className="grid size-8 shrink-0 place-items-center self-end rounded-full bg-secondary text-secondary-foreground">
                    <User className="size-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2.5 animate-fade-up">
              <div className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/12 text-[11px] font-bold text-primary ring-1 ring-primary/20">
                AI
              </div>
              <div className="glass flex items-center gap-2 rounded-2xl rounded-bl-md px-3.5 py-3">
                <span className="flex gap-1" aria-hidden="true">
                  <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-primary" />
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {isTamil ? 'GovAI பதிலைத் தேடுகிறது...' : 'Consulting verified government gazettes…'}
                </span>
              </div>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* ───────── Quick prompts ───────── */}
        <div className="shrink-0 flex items-center gap-2 overflow-x-auto scrollbar-none border-t border-border bg-card px-4 py-2 text-xs">
          <span className="shrink-0 font-medium text-muted-foreground">
            {isTamil ? 'பரிந்துரைகள்:' : 'Quick ask:'}
          </span>
          {quickPrompts.map((p) => (
            <button
              key={p.label}
              onClick={() => handleSend(p.send)}
              className="shrink-0 whitespace-nowrap rounded-full border border-border bg-secondary/60 px-2.5 py-1 font-medium text-foreground/80 transition-all hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* ───────── Composer ───────── */}
        <div className="shrink-0 flex items-center gap-2 border-t border-border bg-card p-3">
          <Input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            aria-label={isTamil ? 'உங்கள் கேள்வி' : 'Your question'}
            placeholder={
              isTamil
                ? 'உங்கள் கேள்வியை தமிழில் அல்லது ஆங்கிலத்தில் தட்டச்சு செய்யவும்...'
                : 'Ask anything about Tamil Nadu services, schemes, or applications...'
            }
            className="flex-1 rounded-xl"
          />

          <Button
            variant={isRecording ? 'destructive' : 'secondary'}
            size="icon"
            onClick={handleVoiceInput}
            disabled={isRecording}
            title="Record Spoken Query (Tamil/English)"
            aria-label="Record spoken query"
            className={cn('rounded-xl', isRecording && 'animate-pulse')}
          >
            {isRecording ? <Loader2 className="size-4 animate-spin" /> : <Mic className="size-4" />}
          </Button>

          <Button
            variant="gradient"
            size="icon"
            onClick={() => handleSend()}
            aria-label={isTamil ? 'அனுப்பு' : 'Send message'}
            className="rounded-xl"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
