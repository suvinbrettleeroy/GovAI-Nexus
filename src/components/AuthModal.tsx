import React, { useState, useEffect } from 'react';
import {
  X, Lock, User, Mail, Phone, Shield, Building2, KeyRound,
  Sparkles, CheckCircle2, AlertCircle, ArrowRight, Loader2,
  Fingerprint, Globe, Smartphone, MapPin, BadgeCheck, Eye, EyeOff
} from 'lucide-react';
import { PortalType, AuthUser } from '../types';
import { govApi } from '../services/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/misc';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPortal?: PortalType;
  initialMode?: 'login' | 'signup';
  language: 'en' | 'ta';
  onLoginSuccess: (user: AuthUser, targetPortal: PortalType) => void;
}

const TN_DISTRICTS = [
  'Chennai', 'Madurai', 'Coimbatore', 'Tiruchirappalli', 'Salem',
  'Tirunelveli', 'Erode', 'Vellore', 'Thanjavur', 'Dindigul',
  'Kanchipuram', 'Cuddalore', 'Thiruvallur', 'Tiruppur', 'Villupuram'
];

const DEPARTMENTS = [
  'Revenue & Disaster Management',
  'Social Welfare & Women Empowerment',
  'Agriculture & Farmers Welfare',
  'School Education',
  'Health & Family Welfare',
  'Commercial Taxes & Registration',
  'Rural Development & Panchayat Raj',
  'Information Technology & Digital Services (TNeGA)'
];

type PortalKey = 'citizen' | 'employee' | 'officer' | 'admin' | 'analytics';

const PORTALS: Record<PortalKey, {
  label: string;
  labelTa: string;
  title: string;
  titleTa: string;
  badge: string;
  icon: React.ElementType;
  tint: string;
  demoUser: { name: string; email: string };
}> = {
  citizen: {
    label: 'Citizen', labelTa: 'குடிமக்கள்',
    title: 'Citizen Portal', titleTa: 'குடிமக்கள் தளம்',
    badge: 'Public & Citizen Services',
    icon: User, tint: 'var(--portal-citizen)',
    demoUser: { name: 'M. Anandhi', email: 'anandhi.m@gmail.com' }
  },
  employee: {
    label: 'Employee', labelTa: 'ஊழியர்',
    title: 'Employee Portal', titleTa: 'அரசு ஊழியர் தளம்',
    badge: 'Caseworkers & Field Verification',
    icon: Building2, tint: 'var(--portal-employee)',
    demoUser: { name: 'K. Ramanathan (VAO)', email: 'k.ramanathan@tn.gov.in' }
  },
  officer: {
    label: 'Officer / HOD', labelTa: 'அலுவலர்',
    title: 'Department Officer / HOD', titleTa: 'துறை அலுவலர் தளம்',
    badge: 'Zonal & Supervisory Authority',
    icon: Shield, tint: 'var(--portal-officer)',
    demoUser: { name: 'R. Sundaram (Deputy Tahsildar)', email: 'r.sundaram@tn.gov.in' }
  },
  admin: {
    label: 'Super Admin', labelTa: 'நிர்வாகி',
    title: 'Super Admin Portal', titleTa: 'முதன்மை நிர்வாகி தளம்',
    badge: 'Secretariat System & Security Admin',
    icon: KeyRound, tint: 'var(--portal-admin)',
    demoUser: { name: 'State System Administrator', email: 'admin@tn.gov.in' }
  },
  analytics: {
    label: 'AI Analytics', labelTa: 'AI பகுப்பாய்வு',
    title: 'AI & Analytics Centre', titleTa: 'AI & பகுப்பாய்வு மையம்',
    badge: 'Policy & Intelligence Unit',
    icon: Sparkles, tint: 'var(--portal-analytics)',
    demoUser: { name: 'Dr. S. Kabilan (AI Director)', email: 's.kabilan@tnega.tn.gov.in' }
  }
};

const PORTAL_ORDER: PortalKey[] = ['citizen', 'employee', 'officer', 'admin', 'analytics'];

function normalisePortal(p?: PortalType): PortalKey {
  return PORTAL_ORDER.includes(p as PortalKey) ? (p as PortalKey) : 'citizen';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialPortal = 'citizen',
  initialMode = 'login',
  language,
  onLoginSuccess
}) => {
  const isTamil = language === 'ta';

  const [selectedPortal, setSelectedPortal] = useState<PortalKey>(normalisePortal(initialPortal));
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [authMethod, setAuthMethod] = useState<'password' | 'otp'>('password');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [district, setDistrict] = useState('Madurai');
  const [department, setDepartment] = useState('Revenue & Disaster Management');
  const [designation, setDesignation] = useState('Village Administrative Officer');
  const [idNumber, setIdNumber] = useState('');
  const [dpdpConsent, setDpdpConsent] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [forgotPasswordSent, setForgotPasswordSent] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedPortal(normalisePortal(initialPortal));
    setAuthMode(initialMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setOtpSent(false);
    setForgotPasswordSent(false);
  }, [isOpen, initialPortal, initialMode]);

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const meta = PORTALS[selectedPortal];
  const PortalIcon = meta.icon;
  const isCitizen = selectedPortal === 'citizen';

  const handleQuickDemoLogin = async (portalKey: PortalKey) => {
    const demoPassword = import.meta.env.VITE_DEMO_PASSWORD;
    if (!demoPassword) {
      setErrorMsg(isTamil
        ? 'டெமோ உள்நுழைவு உள்ளமைக்கப்படவில்லை.'
        : 'Demo login is unavailable until configured.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    try {
      const user = await govApi.login({
        username_or_email: PORTALS[portalKey].demoUser.email,
        password: demoPassword,
        portal: portalKey
      });
      setSuccessMsg(isTamil ? 'உள்நுழைவு வெற்றிகரமானது!' : 'Authenticated successfully!');
      onLoginSuccess(user, portalKey); onClose();
    } catch (err: any) {
      const msg: string = err?.message || '';
      const rateLimited = /429|too many/i.test(msg);
      setErrorMsg(
        isTamil
          ? (rateLimited
              ? 'பாதுகாப்பிற்காக உள்நுழைவு முயற்சிகள் வரம்பிடப்பட்டுள்ளன. சிறிது நேரம் கழித்து முயற்சிக்கவும்.'
              : 'டெமோ உள்நுழைவுக்கு இயங்கும் பின்தள சர்வர் தேவை')
          : (msg || 'Demo login requires a running backend with seeded accounts.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      if (authMode === 'login') {
        if (!identifier.trim()) {
          setErrorMsg(isTamil ? 'அடையாள அட்டை அல்லது மின்னஞ்சலை உள்ளிடவும்' : 'Please enter your username, email or ID');
          setIsLoading(false);
          return;
        }
        if (authMethod === 'password' && !password.trim()) {
          setErrorMsg(isTamil ? 'கடவுச்சொல்லை உள்ளிடவும்' : 'Please enter your password');
          setIsLoading(false);
          return;
        }
        if (authMethod === 'otp' && otpCode.trim().length < 4) {
          setErrorMsg(isTamil ? 'சரியான OTP ஐ உள்ளிடவும்' : 'Please enter the OTP sent to your mobile');
          setIsLoading(false);
          return;
        }

        const user = await govApi.login({
          username_or_email: identifier,
          password: authMethod === 'otp' ? otpCode : password,
          portal: selectedPortal
        });

        setSuccessMsg(isTamil ? 'உள்நுழைவு வெற்றிகரமானது!' : `Welcome back, ${user.name}!`);
        onLoginSuccess(user, selectedPortal); onClose();
      } else {
        if (!fullName.trim() || !email.trim() || !phone.trim() || !signupPassword.trim()) {
          setErrorMsg(isTamil ? 'தயவுசெய்து அனைத்து கட்டாய புலங்களையும் நிரப்பவும்' : 'Please fill all required fields including password');
          setIsLoading(false);
          return;
        }
        if (signupPassword.length < 8) {
          setErrorMsg(isTamil ? 'கடவுச்சொல் குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்' : 'Password must be at least 8 characters');
          setIsLoading(false);
          return;
        }
        if (!dpdpConsent) {
          setErrorMsg(isTamil ? 'DPDP 2023 ஒப்புதல் அவசியம்' : 'DPDP Act 2023 consent is mandatory for registration');
          setIsLoading(false);
          return;
        }
        if (!isCitizen) {
          setErrorMsg(isTamil
            ? 'ஊழியர்/அலுவலர் கணக்குகள் நிர்வாகி ஒதுக்கீடு மூலம் மட்டுமே.'
            : 'Employee, Officer, and Admin accounts are provisioned by administrators — not self-registered.');
          setIsLoading(false);
          return;
        }

        const user = await govApi.register({
          full_name: fullName,
          email,
          phone,
          password: signupPassword,
          consent_accepted: dpdpConsent,
        });

        setSuccessMsg(isTamil ? 'பதிவு வெற்றிகரமானது!' : `Account created! Welcome, ${user.name}.`);
        onLoginSuccess(user, selectedPortal); onClose();
      }
    } catch (err: any) {
      setErrorMsg(
        isTamil
          ? 'அங்கீகாரத்தில் பிழை. சான்றுகளைச் சரிபார்க்கவும்.'
          : err?.message || 'Authentication request failed. Please check your credentials.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={isTamil ? 'அங்கீகார வாயில்' : 'Authentication portal'}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="relative w-full max-w-3xl max-h-[94vh] overflow-hidden rounded-3xl border border-border/60 bg-card shadow-[var(--shadow-lg)] animate-scale-in flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ---------- Header ---------- */}
        <div className="relative shrink-0 overflow-hidden px-5 py-4 sm:px-6 sm:py-5 text-white">
          <div
            className="absolute inset-0 -z-10"
            style={{
              background: `linear-gradient(125deg, oklch(0.22 0.06 282) 0%, color-mix(in oklab, ${meta.tint} 55%, oklch(0.2 0.05 280)) 58%, color-mix(in oklab, ${meta.tint} 72%, transparent) 100%)`
            }}
          />
          <div className="absolute inset-0 -z-10 bg-mesh opacity-55" />
          <div
            className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full blur-3xl animate-aurora"
            style={{ background: `color-mix(in oklab, ${meta.tint} 42%, transparent)` }}
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/25 bg-white/12 backdrop-blur-sm">
                <PortalIcon className="size-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-heading text-base font-extrabold tracking-tight sm:text-lg">
                    GovAI <span className="text-white/70">Nexus</span>
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/12 px-2 py-0.5 text-[10px] font-bold">
                    <Fingerprint className="size-2.5" />
                    {isTamil ? 'பாதுகாப்பான IAM' : 'Secure IAM'}
                  </span>
                </div>
                <p className="truncate text-[11px] text-white/75">
                  {isTamil ? meta.titleTa : meta.title} · {meta.badge}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label={isTamil ? 'மூடு' : 'Close'}
              className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 bg-white/12 transition-colors hover:bg-white/25"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* ---------- Portal selector ---------- */}
        <div className="shrink-0 border-b border-border bg-secondary/45 px-3 py-2">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {PORTAL_ORDER.map((key) => {
              const p = PORTALS[key];
              const Icon = p.icon;
              const active = selectedPortal === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedPortal(key);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    if (key !== 'citizen') setAuthMode('login');
                  }}
                  aria-pressed={active}
                  className={cn(
                    'group relative inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition-all duration-200',
                    active
                      ? 'text-white shadow-[var(--shadow-sm)]'
                      : 'text-muted-foreground hover:bg-card hover:text-foreground'
                  )}
                  style={active ? { background: p.tint } : undefined}
                >
                  <Icon className="size-3.5" />
                  <span className="whitespace-nowrap">{isTamil ? p.labelTa : p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------- Body ---------- */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid gap-0 md:grid-cols-[1fr_280px]">
            {/* Form column */}
            <div className="p-5 sm:p-6">
              {/* Login / Signup switch */}
              <div className="mb-5 inline-flex rounded-xl bg-secondary/70 p-1">
                {(['login', 'signup'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setAuthMode(m); setErrorMsg(null); setSuccessMsg(null); }}
                    disabled={m === 'signup' && !isCitizen}
                    className={cn(
                      'rounded-lg px-4 py-1.5 text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40',
                      authMode === m
                        ? 'bg-card text-foreground shadow-[var(--shadow-sm)]'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {m === 'login'
                      ? (isTamil ? 'உள்நுழைவு' : 'Login')
                      : (isTamil ? 'பதிவு' : 'Sign Up')}
                  </button>
                ))}
              </div>

              {/* Status messages */}
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-xs font-semibold text-destructive animate-fade-up"
                >
                  <AlertCircle className="mt-px size-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2 rounded-xl border border-success/25 bg-success/10 px-3 py-2.5 text-xs font-semibold text-success animate-fade-up"
                >
                  <CheckCircle2 className="mt-px size-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === 'login' ? (
                  <>
                    {/* Method switch */}
                    <div className="inline-flex rounded-lg border border-border bg-background/60 p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => { setAuthMethod('password'); setOtpSent(false); }}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-bold transition-all',
                          authMethod === 'password' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <Lock className="size-3" />
                        {isTamil ? 'கடவுச்சொல்' : 'Password / Email'}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setAuthMethod('otp'); setOtpSent(false); }}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-bold transition-all',
                          authMethod === 'otp' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <Smartphone className="size-3" />
                        {isTamil ? 'மொபைல் OTP' : 'Mobile OTP'}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="auth-identifier">
                        {isTamil ? 'மின்னஞ்சல் / பயனர் ஐடி' : 'Email, Username or Government ID'}
                      </Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="auth-identifier"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="e.g. anandhi.m@gmail.com"
                          className="pl-9"
                          autoComplete="username"
                        />
                      </div>
                    </div>

                    {authMethod === 'password' ? (
                      <div className="space-y-1.5">
                        <Label htmlFor="auth-password">{isTamil ? 'கடவுச்சொல்' : 'Password'}</Label>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="auth-password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="pl-9 pr-10"
                            autoComplete="current-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </button>
                        </div>
                        <div className="flex justify-end pt-0.5">
                          <button
                            type="button"
                            onClick={() => setForgotPasswordSent(true)}
                            className="text-[11px] font-bold text-primary hover:underline"
                          >
                            {isTamil ? 'கடவுச்சொல் மறந்துவிட்டதா?' : 'Forgot Password?'}
                          </button>
                        </div>
                        {forgotPasswordSent && (
                          <div className="flex items-start gap-2 rounded-xl border border-info/25 bg-info/10 px-3 py-2 text-[11px] font-semibold text-info animate-fade-up">
                            <CheckCircle2 className="mt-px size-3.5 shrink-0" />
                            <span>
                              {isTamil
                                ? 'மீட்டமைப்பு இணைப்பு பதிவு செய்யப்பட்ட மின்னஞ்சலுக்கு அனுப்பப்பட்டது.'
                                : 'A secure reset link has been sent to your registered email address.'}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <Label htmlFor="auth-otp">{isTamil ? 'ஒரு முறை கடவுச்சொல்' : 'One-Time Password'}</Label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="auth-otp"
                              value={otpCode}
                              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              placeholder="6-digit code"
                              inputMode="numeric"
                              className="pl-9 tracking-[0.35em] font-mono"
                            />
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOtpSent(true)}
                            disabled={!identifier.trim()}
                          >
                            {otpSent ? (isTamil ? 'மீண்டும்' : 'Resend') : (isTamil ? 'OTP அனுப்பு' : 'Send OTP')}
                          </Button>
                        </div>
                        {otpSent && (
                          <p className="text-[11px] font-semibold text-success animate-fade-up">
                            {isTamil
                              ? 'OTP அனுப்பப்பட்டது — 5 நிமிடங்களுக்கு செல்லுபடியாகும்.'
                              : 'OTP sent — valid for 5 minutes, maximum 3 attempts.'}
                          </p>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="su-name">{isTamil ? 'முழுப் பெயர்' : 'Full Name'} *</Label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input id="su-name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="M. Anandhi" className="pl-9" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="su-email">{isTamil ? 'மின்னஞ்சல்' : 'Email'} *</Label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input id="su-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-9" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="su-phone">{isTamil ? 'கைபேசி எண்' : 'Mobile Number'} *</Label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input id="su-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" className="pl-9" />
                        </div>
                      </div>

                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="su-pass">{isTamil ? 'கடவுச்சொல்' : 'Password'} *</Label>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="su-pass"
                            type={showPassword ? 'text' : 'password'}
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            placeholder={isTamil ? 'குறைந்தது 8 எழுத்துகள்' : 'Minimum 8 characters'}
                            className="pl-9 pr-10"
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="su-district">{isTamil ? 'மாவட்டம்' : 'District'}</Label>
                        <div className="relative">
                          <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <select
                            id="su-district"
                            value={district}
                            onChange={(e) => setDistrict(e.target.value)}
                            className="h-10 w-full rounded-lg border border-input bg-background/70 pl-9 pr-3 text-sm outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                          >
                            {TN_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      </div>

                      {!isCitizen && (
                        <>
                          <div className="space-y-1.5">
                            <Label htmlFor="su-dept">{isTamil ? 'துறை' : 'Department'}</Label>
                            <select
                              id="su-dept"
                              value={department}
                              onChange={(e) => setDepartment(e.target.value)}
                              className="h-10 w-full rounded-lg border border-input bg-background/70 px-3 text-sm outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                            >
                              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="su-desig">{isTamil ? 'பதவி' : 'Designation'}</Label>
                            <Input id="su-desig" value={designation} onChange={(e) => setDesignation(e.target.value)} />
                          </div>
                          <div className="space-y-1.5 sm:col-span-2">
                            <Label htmlFor="su-id">{isTamil ? 'அரசு ஊழியர் ஐடி' : 'Government Employee ID'}</Label>
                            <div className="relative">
                              <BadgeCheck className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                              <Input id="su-id" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="TN/EMP/00000" className="pl-9" />
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    {/* DPDP consent */}
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-secondary/40 p-3">
                      <input
                        type="checkbox"
                        checked={dpdpConsent}
                        onChange={(e) => setDpdpConsent(e.target.checked)}
                        className="mt-0.5 size-4 shrink-0 rounded accent-[var(--primary)]"
                      />
                      <span className="text-[11px] leading-relaxed text-muted-foreground">
                        {isTamil
                          ? 'டிஜிட்டல் தனிநபர் தரவு பாதுகாப்புச் சட்டம் 2023 (DPDP) இன் கீழ், எனது தரவை அரசு சேவைகளுக்காக மட்டும் பயன்படுத்த ஒப்புக்கொள்கிறேன்.'
                          : 'Under the Digital Personal Data Protection Act 2023, I consent to my data being processed solely for delivering the government services I request.'}
                      </span>
                    </label>
                  </>
                )}

                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      {isTamil ? 'சரிபார்க்கிறது…' : 'Authenticating…'}
                    </>
                  ) : (
                    <>
                      {authMode === 'login'
                        ? (isTamil ? `${meta.titleTa} உள்நுழைவு` : `Login to ${meta.title}`)
                        : (isTamil ? 'கணக்கை உருவாக்கு' : 'Create Citizen Account')}
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* ---------- Side rail ---------- */}
            <aside className="border-t border-border bg-secondary/35 p-5 md:border-l md:border-t-0">
              <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <Sparkles className="size-3" />
                {isTamil ? 'விரைவு டெமோ அணுகல்' : 'Quick Demo Access'}
              </p>

              <div className="space-y-1.5">
                {PORTAL_ORDER.map((key) => {
                  const p = PORTALS[key];
                  const Icon = p.icon;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleQuickDemoLogin(key)}
                      disabled={isLoading}
                      className="group flex w-full items-center gap-2.5 rounded-xl border border-border bg-card/70 p-2.5 text-left transition-all hover:border-primary/40 hover:shadow-[var(--shadow-sm)] disabled:opacity-50"
                    >
                      <span
                        className="grid size-7 shrink-0 place-items-center rounded-lg text-white"
                        style={{ background: p.tint }}
                      >
                        <Icon className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-bold text-foreground">{p.demoUser.name}</span>
                        <span className="block truncate text-[10px] text-muted-foreground">{p.label}</span>
                      </span>
                      <ArrowRight className="size-3 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 space-y-2 border-t border-border pt-4 text-[10px] text-muted-foreground">
                <p className="flex items-center gap-1.5"><Shield className="size-3 shrink-0 text-success" />{isTamil ? 'TLS 1.3 குறியாக்கம்' : 'TLS 1.3 encrypted in transit'}</p>
                <p className="flex items-center gap-1.5"><Lock className="size-3 shrink-0 text-success" />{isTamil ? 'DPDP 2023 இணக்கம்' : 'DPDP Act 2023 compliant'}</p>
                <p className="flex items-center gap-1.5"><Globe className="size-3 shrink-0 text-success" />{isTamil ? 'தமிழ் & ஆங்கிலம்' : 'Bilingual — Tamil & English'}</p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
};
