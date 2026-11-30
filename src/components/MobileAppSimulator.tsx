import React, { useState } from 'react';
import { 
  Home, Grid, Bot, FileText, User, Mic, ArrowLeft, 
  Search, Shield, Bell, CheckCircle2, ChevronRight, Phone, Camera, Sparkles
} from 'lucide-react';
import { TN_SERVICES, TN_SCHEMES, MOCK_APPLICATIONS } from '../data/mockData';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface MobileAppSimulatorProps {
  language: 'en' | 'ta';
}

export const MobileAppSimulator: React.FC<MobileAppSimulatorProps> = ({ language }) => {
  const isTamil = language === 'ta';
  const [activeTab, setActiveTab] = useState<'home' | 'services' | 'ai' | 'requests' | 'profile'>('home');
  const [activeScreenIndex, setActiveScreenIndex] = useState<number>(7); // Screen 07 is Home Dashboard
  const [selectedServiceId, setSelectedServiceId] = useState<string>('srv-01');
  const [voicePulse, setVoicePulse] = useState(false);

  const screens = [
    { id: 1, name: 'Screen 01: Splash Screen' },
    { id: 2, name: 'Screen 02: Onboarding' },
    { id: 3, name: 'Screen 03: Language Select' },
    { id: 4, name: 'Screen 04: Mobile Login' },
    { id: 5, name: 'Screen 05: Registration' },
    { id: 6, name: 'Screen 06: OTP Verification' },
    { id: 7, name: 'Screen 07: Home Dashboard' },
    { id: 8, name: 'Screen 08: Service Explorer' },
    { id: 9, name: 'Screen 09: Service Details' },
    { id: 10, name: 'Screen 10: Scheme Discovery' },
    { id: 11, name: 'Screen 11: Scheme Details' },
    { id: 12, name: 'Screen 12: Eligibility Wizard' },
    { id: 13, name: 'Screen 13: AI Chat' },
    { id: 14, name: 'Screen 14: Voice Assistant' },
    { id: 15, name: 'Screen 15: Application Form' },
    { id: 16, name: 'Screen 16: Document Scanner' },
    { id: 17, name: 'Screen 17: Application Tracking' },
    { id: 18, name: 'Screen 18: Application Timeline' },
    { id: 19, name: 'Screen 19: Grievance Lodging' },
    { id: 20, name: 'Screen 20: Grievance Tracking' },
    { id: 21, name: 'Screen 21: Notifications' },
    { id: 22, name: 'Screen 22: Profile & DigiLocker' },
    { id: 23, name: 'Screen 23: Settings & Consent' },
    { id: 24, name: 'Screen 24: Helpline 1100' },
  ];

  const currentService = TN_SERVICES.find(s => s.id === selectedServiceId) || TN_SERVICES[0];

  return (
    <div className="w-full py-8 px-4 max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8">
      {/* Simulator Control & Documentation Column */}
      <div className="w-full space-y-4 lg:w-1/2 animate-fade-up">
        <Badge variant="info" className="gap-1.5">
          <Sparkles className="size-3" />
          <span>React Native + Expo SDK 52 Architecture</span>
        </Badge>

        <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          {isTamil ? 'GovAI Nexus மொபைல் பயன்பாடு (Expo)' : 'GovAI Nexus Mobile Experience (Expo)'}
        </h2>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {isTamil
            ? 'அனைத்து 24 திரைகளும் Android மற்றும் iOS இயங்குதளங்களுக்கான நேட்டிவ் Expo Router மற்றும் TypeScript கட்டமைப்புடன் வடிவமைக்கப்பட்டுள்ளன. கீழே உள்ள திரையைத் தேர்ந்தெடுத்து முன்னோட்டம் பார்க்கவும்.'
            : 'Interactive device simulator running the native Expo Router citizen application. Includes Tamil/English voice interaction, document camera scanning, and real-time application milestone tracking.'}
        </p>

        {/* Screen Picker Dropdown */}
        <Card variant="glass" className="space-y-2 p-4">
          <label htmlFor="screen-picker" className="block text-xs font-bold uppercase tracking-wider text-foreground">
            {isTamil ? 'திரையைத் தேர்ந்தெடு (24 திரைகள்):' : 'Select Native Mobile Screen (24 Screens):'}
          </label>
          <select
            id="screen-picker"
            value={activeScreenIndex}
            onChange={(e) => setActiveScreenIndex(Number(e.target.value))}
            className="w-full rounded-lg border border-input bg-card p-2.5 text-xs font-medium text-foreground outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35 sm:text-sm"
          >
            {screens.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Card>

        {/* Features Checklist */}
        <div className="grid grid-cols-2 items-stretch gap-3 pt-2 text-xs text-foreground">
          {[
            'Expo Router Navigation',
            'Bilingual Tamil / English',
            'Whisper Tamil Voice ASR',
            'FastAPI Secure REST Sync',
          ].map((feature) => (
            <div
              key={feature}
              className="flex items-center gap-2 rounded-lg border border-border bg-card p-2.5 elevate"
            >
              <CheckCircle2 className="size-4 shrink-0 text-success" />
              <span>{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Smartphone Device Frame Simulator.
          The bezel stays graphite in both themes — it represents physical
          hardware, not app chrome, so it must not invert with the UI theme. */}
      <div className="relative shrink-0" role="img" aria-label={isTamil ? 'மொபைல் பயன்பாட்டு முன்னோட்டம்' : 'Mobile application preview device'}>
        {/* Side buttons */}
        <div className="absolute -left-[3px] top-28 h-10 w-[3px] rounded-l-sm bg-[oklch(0.42_0.01_280)]" aria-hidden="true" />
        <div className="absolute -left-[3px] top-44 h-16 w-[3px] rounded-l-sm bg-[oklch(0.42_0.01_280)]" aria-hidden="true" />
        <div className="absolute -right-[3px] top-36 h-20 w-[3px] rounded-r-sm bg-[oklch(0.42_0.01_280)]" aria-hidden="true" />

        <div className="flex h-[720px] w-[360px] flex-col rounded-[48px] border-[3px] border-[oklch(0.38_0.012_280)] bg-[linear-gradient(145deg,oklch(0.28_0.012_280),oklch(0.17_0.01_280)_45%,oklch(0.24_0.012_280))] p-3 shadow-[0_28px_70px_-18px_oklch(0.2_0.05_280/0.6)]">
          {/* Dynamic Island */}
          <div className="mx-auto mb-2 flex h-6 w-28 items-center justify-end rounded-full bg-[oklch(0.08_0_0)] px-3" aria-hidden="true">
            <div className="size-2.5 rounded-full bg-[oklch(0.18_0.02_250)] ring-1 ring-[oklch(0.32_0.02_250)]" />
          </div>

          {/* Mobile Screen Inside Frame */}
          <div className="relative flex w-full flex-1 flex-col overflow-hidden rounded-[36px] bg-background text-foreground">

          {/* Status Bar */}
          <div className="flex items-center justify-between border-b border-border bg-card px-5 pt-1.5 pb-1 text-[11px] font-bold text-foreground">
            <span>09:41</span>
            <div className="flex items-center gap-1.5 text-xs">
              <span>5G</span>
              <span>100%</span>
            </div>
          </div>

          {/* Screen Content Switcher */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* Screen 7: Home Dashboard */}
            {activeScreenIndex === 7 && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-muted-foreground font-semibold uppercase">
                      {isTamil ? 'தமிழ்நாடு அரசு' : 'Govt of Tamil Nadu'}
                    </span>
                    <h4 className="text-base font-bold text-foreground">
                      {isTamil ? 'வணக்கம், ஆனந்தி' : 'Vanakkam, Anandhi'}
                    </h4>
                  </div>
                  <button onClick={() => setActiveScreenIndex(21)} className="p-1.5 rounded-full bg-primary/10 text-primary">
                    <Bell className="w-4 h-4" />
                  </button>
                </div>

                {/* Mobile Search */}
                <div className="flex items-center gap-2 bg-card px-3 py-2 rounded-xl border border-border text-xs text-muted-foreground">
                  <Search className="w-4 h-4 text-primary" />
                  <span>{isTamil ? 'சேவைகள், திட்டங்களைத் தேடுங்கள்...' : 'Search services, schemes...'}</span>
                </div>

                {/* AI Assistant Banner */}
                <div 
                  onClick={() => setActiveScreenIndex(13)}
                  className="p-3 bg-[linear-gradient(120deg,var(--primary),var(--chart-6))] text-white rounded-2xl cursor-pointer shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-bold text-xs">GovAI Assistant</h5>
                      <p className="text-[10px] text-primary-foreground/75">
                        {isTamil ? 'குரல் மூலம் கேள்விகளைக் கேளுங்கள்' : 'Instant help in Tamil & English'}
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-card/20 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>

                {/* Service Categories */}
                <div>
                  <div className="flex justify-between items-center text-xs font-bold text-foreground mb-2">
                    <span>{isTamil ? 'பிரபலமான சேவைகள்' : 'Popular Services'}</span>
                    <button onClick={() => setActiveScreenIndex(8)} className="text-[10px] text-primary">
                      View All
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                    {TN_SERVICES.slice(0, 6).map((s) => (
                      <div 
                        key={s.id} 
                        onClick={() => { setSelectedServiceId(s.id); setActiveScreenIndex(9); }}
                        className="bg-card p-2 rounded-xl border border-border hover:border-primary/25 cursor-pointer transition-colors"
                      >
                        <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary mx-auto flex items-center justify-center mb-1">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-medium text-foreground line-clamp-1">
                          {isTamil ? s.titleTa : s.titleEn}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Active Application Card */}
                <div 
                  onClick={() => setActiveScreenIndex(17)}
                  className="bg-card p-3 rounded-xl border border-border cursor-pointer space-y-1.5 shadow-2xs"
                >
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="font-bold text-foreground">Community Certificate</span>
                    <span className="bg-warning/15 text-warning font-bold px-1.5 py-0.2 rounded text-[9px]">
                      Under Review
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground font-mono">App No: TN-REV-2026-00892</p>
                  <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
                    <div className="bg-primary h-full w-2/3"></div>
                  </div>
                </div>
              </div>
            )}

            {/* Screen 9: Service Details */}
            {activeScreenIndex === 9 && (
              <div className="space-y-3">
                <button onClick={() => setActiveScreenIndex(7)} className="flex items-center gap-1 text-xs text-primary font-semibold">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <h4 className="text-sm font-bold text-foreground">
                  {isTamil ? currentService.titleTa : currentService.titleEn}
                </h4>
                <div className="bg-card p-3 rounded-xl border border-border text-xs space-y-2">
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Department:</span>
                    <strong className="text-foreground">{currentService.department}</strong>
                  </div>
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Processing Time:</span>
                    <strong className="text-success">{currentService.slaDays} Working Days</strong>
                  </div>
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Government Fee:</span>
                    <strong className="text-foreground">₹{currentService.fee}</strong>
                  </div>
                </div>

                <div className="bg-card p-3 rounded-xl border border-border text-xs space-y-2">
                  <h5 className="font-bold text-foreground">Required Documents</h5>
                  <ul className="space-y-1 text-[11px] text-muted-foreground">
                    {currentService.documents.map((d, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-success shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button 
                  onClick={() => setActiveScreenIndex(15)}
                  className="w-full py-2.5 bg-primary text-white rounded-xl text-xs font-bold shadow-xs active:scale-95"
                >
                  Apply Now
                </button>
              </div>
            )}

            {/* Screen 14: Voice Assistant */}
            {activeScreenIndex === 14 && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-8">
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-foreground">
                    {isTamil ? 'GovAI குரல் உதவியாளர்' : 'Tamil Voice Assistant'}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {isTamil ? 'தமிழில் பேசுங்கள்...' : 'Listening in Tamil / English...'}
                  </p>
                </div>

                {/* Animated Pulsing Voice Circle */}
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center animate-ping absolute inset-0 opacity-40"></div>
                  <button 
                    onClick={() => setVoicePulse(!voicePulse)}
                    className="w-24 h-24 rounded-full bg-[linear-gradient(45deg,var(--primary),var(--chart-6))] text-white flex items-center justify-center shadow-lg relative z-10"
                  >
                    <Mic className="w-10 h-10" />
                  </button>
                </div>

                <div className="bg-card p-3 rounded-xl border border-border text-xs text-foreground max-w-xs shadow-2xs">
                  <p className="font-medium italic">
                    "{isTamil ? 'வருமானச் சான்றிதழ் பெற என்னென்ன ஆவணங்கள் தேவை?' : 'What documents are needed for Income Certificate?'}"
                  </p>
                </div>

                <button 
                  onClick={() => setActiveScreenIndex(7)}
                  className="px-4 py-1.5 bg-secondary text-foreground rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Screen 17: Application Tracking */}
            {activeScreenIndex === 17 && (
              <div className="space-y-3">
                <button onClick={() => setActiveScreenIndex(7)} className="flex items-center gap-1 text-xs text-primary font-semibold">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <div className="bg-card p-3 rounded-xl border border-border text-xs space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-foreground">Community Certificate</span>
                    <span className="text-[10px] bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">
                      In Progress
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-muted-foreground">App No: TN-REV-2026-00892</p>

                  {/* Vertical Progress Stepper */}
                  <div className="space-y-3 border-l-2 border-primary pl-3 ml-1 text-[11px]">
                    <div>
                      <strong className="text-foreground block">Application Submitted</strong>
                      <span className="text-[10px] text-muted-foreground">24 Oct 2026, 11:30 AM · Verified</span>
                    </div>
                    <div>
                      <strong className="text-foreground block">Village Administrative Officer (VAO)</strong>
                      <span className="text-[10px] text-muted-foreground">26 Oct 2026, 04:15 PM · Recommended</span>
                    </div>
                    <div>
                      <strong className="text-primary block">Revenue Inspector (RI) Review</strong>
                      <span className="text-[10px] text-muted-foreground">Under Review at Madurai North</span>
                    </div>
                    <div className="opacity-40">
                      <strong className="text-muted-foreground block">Zonal Deputy Tahsildar Approval</strong>
                      <span className="text-[10px]">Pending final digital signature</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Other generic screens fallback viewer */}
            {![7, 9, 14, 17].includes(activeScreenIndex) && (
              <div className="bg-card p-4 rounded-xl border border-border text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center font-bold text-xs">
                  {activeScreenIndex}
                </div>
                <h5 className="font-bold text-sm text-foreground">
                  {screens.find(s => s.id === activeScreenIndex)?.name}
                </h5>
                <p className="text-xs text-muted-foreground">
                  Native React Native screen specification configured with Expo Router and shared validation types.
                </p>
                <button 
                  onClick={() => setActiveScreenIndex(7)}
                  className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-semibold"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>

          {/* Native Bottom Navigation Bar */}
          <div className="bg-card border-t border-border px-3 py-2 flex justify-around items-center text-[10px] font-medium text-muted-foreground">
            <button 
              onClick={() => { setActiveTab('home'); setActiveScreenIndex(7); }} 
              className={`flex flex-col items-center gap-0.5 ${activeTab === 'home' ? 'text-primary font-bold' : ''}`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>
            <button 
              onClick={() => { setActiveTab('services'); setActiveScreenIndex(8); }} 
              className={`flex flex-col items-center gap-0.5 ${activeTab === 'services' ? 'text-primary font-bold' : ''}`}
            >
              <Grid className="w-4 h-4" />
              <span>Services</span>
            </button>
            <button 
              onClick={() => { setActiveTab('ai'); setActiveScreenIndex(14); }} 
              className={`flex flex-col items-center gap-0.5 ${activeTab === 'ai' ? 'text-primary font-bold' : ''}`}
            >
              <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center -mt-2 shadow-xs">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <span>GovAI</span>
            </button>
            <button 
              onClick={() => { setActiveTab('requests'); setActiveScreenIndex(17); }} 
              className={`flex flex-col items-center gap-0.5 ${activeTab === 'requests' ? 'text-primary font-bold' : ''}`}
            >
              <FileText className="w-4 h-4" />
              <span>Requests</span>
            </button>
            <button 
              onClick={() => { setActiveTab('profile'); setActiveScreenIndex(22); }} 
              className={`flex flex-col items-center gap-0.5 ${activeTab === 'profile' ? 'text-primary font-bold' : ''}`}
            >
              <User className="w-4 h-4" />
              <span>Profile</span>
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};
