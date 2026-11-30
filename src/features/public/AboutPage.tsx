import React, { useState } from 'react';
import {
  CheckCircle2, Landmark, Compass, Eye
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

interface AboutPageProps {
  language: 'en' | 'ta';
  onNavigatePage: (page: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ language, onNavigatePage }) => {
  const isTamil = language === 'ta';
  const [activeTab, setActiveTab] = useState<'overview' | 'vision' | 'departments' | 'leadership'>('overview');

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-8 space-y-10">
      {/* Hero Banner */}
      <header className="relative rounded-2xl p-8 sm:p-12 overflow-hidden text-white shadow-[var(--shadow-lg)] border border-border/40 animate-fade-up">
        <div
          className="absolute inset-0 -z-10"
          style={{ background: 'linear-gradient(125deg, oklch(0.18 0.05 266) 0%, oklch(0.24 0.08 272) 45%, var(--primary) 100%)' }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 -z-10 bg-mesh opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-primary/30 blur-3xl animate-aurora"
          aria-hidden="true"
        />

        <div className="max-w-3xl space-y-4 relative">
          <div className="inline-flex items-center gap-2 border border-white/25 bg-white/12 px-3.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">
            <Landmark className="size-3.5" />
            <span>{isTamil ? 'தமிழ்நாடு அரசு டிஜிட்டல் சாசனம்' : 'Government of Tamil Nadu Digital Charter'}</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {isTamil ? 'GovAI Nexus பற்றி' : 'About GovAI Nexus'}
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            {isTamil
              ? 'தமிழ்நாட்டின் 7.5+ கோடி குடிமக்களுக்கு வெளிப்படையான, சமத்துவமான, விரைவான மற்றும் தரவு சார்ந்த அரசு சேவைகளை வழங்கும் அதிகாரப்பூர்வ AI ஆளுகைத் தளம்.'
              : 'The flagship AI-powered digital governance platform for the Government of Tamil Nadu, delivering transparent, inclusive, zero-delay public services across all 38 districts.'}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 pt-6 relative">
          {[
            { id: 'overview', label: isTamil ? 'கண்ணோட்டம்' : 'Platform Overview' },
            { id: 'vision', label: isTamil ? 'பார்வை & நோக்கம்' : 'Vision & Mission' },
            { id: 'departments', label: isTamil ? 'துறைகள் & கட்டமைப்பு' : 'Governance & Departments' },
            { id: 'leadership', label: isTamil ? 'தலைமை வழிகாட்டல்' : 'Leadership & Organization' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              aria-pressed={activeTab === tab.id}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 outline-none',
                'focus-visible:ring-[3px] focus-visible:ring-white/50 active:scale-95',
                activeTab === tab.id
                  ? 'bg-card text-card-foreground shadow-[var(--shadow-md)]'
                  : 'bg-white/12 hover:bg-white/22 text-white/90 border border-white/15 backdrop-blur-sm'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <Card variant="default" interactive className="p-6 space-y-3 h-full">
              <div className="size-10 rounded-xl bg-primary/12 text-primary flex items-center justify-center">
                <Compass className="size-5" />
              </div>
              <h2 className="font-heading font-bold text-base text-foreground">What is GovAI Nexus?</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                GovAI Nexus is an enterprise GovTech platform conceived to unify 500+ government services, 400+ welfare assistance schemes, and statewide grievance redressal under one intelligent data plane.
              </p>
            </Card>

            <Card variant="default" interactive className="p-6 space-y-3 h-full">
              <div className="size-10 rounded-xl bg-success/12 text-success flex items-center justify-center">
                <CheckCircle2 className="size-5" />
              </div>
              <h2 className="font-heading font-bold text-base text-foreground">Platform Objectives</h2>
              <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
                <li>Zero physical queues for citizen certificates.</li>
                <li>Instant AI guidance in simple Tamil &amp; English.</li>
                <li>100% statutory SLA adherence with predictive alerts.</li>
                <li>DPDP Act 2023 compliant citizen privacy.</li>
              </ul>
            </Card>

            <Card variant="default" interactive className="p-6 space-y-3 h-full">
              <div className="size-10 rounded-xl bg-info/12 text-info flex items-center justify-center">
                <Eye className="size-5" />
              </div>
              <h2 className="font-heading font-bold text-base text-foreground">Radical Transparency</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Public access to real-time capital budgets, project milestones, and department performance rankings eliminates informational asymmetries between citizens and the state.
              </p>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: Vision & Mission */}
      {activeTab === 'vision' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in items-stretch">
          <Card variant="gradient" className="p-8 space-y-4 h-full border-primary/25">
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Our State Vision</span>
            <h2 className="font-heading text-2xl font-extrabold text-foreground">A Zero-Friction Digital State</h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              To transform Tamil Nadu into South Asia’s foremost digitally empowered state, where every citizen, farmer, student, and entrepreneur receives public entitlements with dignity, zero intermediaries, and zero delays.
            </p>
            <div className="pt-4 border-t border-border space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <CheckCircle2 className="size-4 text-success shrink-0" />
                <span>Inclusive technology for rural and urban areas alike</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <CheckCircle2 className="size-4 text-success shrink-0" />
                <span>Sovereign state data hosting at TNSDC Chennai</span>
              </div>
            </div>
          </Card>

          <Card variant="default" className="p-8 space-y-4 h-full border-success/25">
            <span className="text-xs font-bold text-success uppercase tracking-widest">Our Mission</span>
            <h2 className="font-heading text-2xl font-extrabold text-foreground">People-First Governance</h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              We leverage modern artificial intelligence, machine learning, and multi-agent coordination not to replace human discretion, but to accelerate review workflows, prevent backlogs, and ensure government responsiveness.
            </p>
            <div className="pt-4 border-t border-border space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <CheckCircle2 className="size-4 text-primary shrink-0" />
                <span>Multi-channel delivery: Web, Mobile, e-Sevai, and WhatsApp</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <CheckCircle2 className="size-4 text-primary shrink-0" />
                <span>Tamil natural language processing at state scale</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 3: Governance Structure & Departments */}
      {activeTab === 'departments' && (
        <div className="space-y-6 animate-fade-in">
          <Card variant="default" className="p-6 sm:p-8 space-y-6">
            <h2 className="font-heading text-xl font-bold text-foreground">State Governance Hierarchy</h2>
            <p className="text-xs text-muted-foreground max-w-2xl">
              GovAI Nexus digitally connects all administrative tiers of the Government of Tamil Nadu into one coherent operational fabric.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {[
                { title: 'Level 1: Secretariat', count: '50+ Ministries', desc: 'Policy formulation, budget allocations, state G.O. gazettes.' },
                { title: 'Level 2: Collectorates', count: '38 Districts', desc: 'District Collectors, revenue supervision, grievance coordination.' },
                { title: 'Level 3: Taluk Offices', count: '313 Taluks', desc: 'Tahsildars, e-Sevai operations, certificate authorizations.' },
                { title: 'Level 4: Field Units', count: '12,525 Panchayats', desc: 'VAOs, Revenue Inspectors, grassroots welfare delivery.' }
              ].map((tier, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-secondary/50 border border-border space-y-2 h-full flex flex-col elevate"
                >
                  <div className="text-[10px] font-bold text-primary uppercase tracking-wider">{tier.title}</div>
                  <div className="font-heading text-lg font-extrabold text-foreground tabular-nums">{tier.count}</div>
                  <p className="text-xs text-muted-foreground leading-snug">{tier.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Tab 4: Leadership Information */}
      {activeTab === 'leadership' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <Card variant="gradient" className="p-6 text-center space-y-4 h-full border-accent/35">
              <div className="size-24 mx-auto rounded-full overflow-hidden border-2 border-accent shadow-[var(--shadow-md)] bg-accent">
                <img
                  src="/assets/aistudio/image_2cfeaf36.png"
                  alt="C. Joseph Vijay, Leader, Tamil Nadu"
                  className="size-full object-cover object-top"
                />
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-base text-foreground">C. Joseph Vijay</h3>
                <p className="text-xs font-semibold text-accent-foreground">Leader, Tamil Nadu</p>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Championing ethical, progressive, people-first digital governance and educational empowerment across Tamil Nadu.
                </p>
              </div>
            </Card>

            <Card variant="default" className="p-6 text-center space-y-4 h-full">
              <div
                className="size-24 mx-auto rounded-full bg-secondary border-2 border-border flex items-center justify-center text-muted-foreground font-bold text-xl"
                aria-hidden="true"
              >
                ITDS
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-base text-foreground">Minister for IT &amp; Digital Services</h3>
                <p className="text-xs font-semibold text-primary">Govt of Tamil Nadu</p>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Steering state technology strategy, hardware modernization, and AI innovation initiatives.
                </p>
              </div>
            </Card>

            <Card variant="default" className="p-6 text-center space-y-4 h-full">
              <div
                className="size-24 mx-auto rounded-full bg-secondary border-2 border-border flex items-center justify-center text-muted-foreground font-bold text-xl"
                aria-hidden="true"
              >
                TNeGA
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-base text-foreground">Chief Executive Officer</h3>
                <p className="text-xs font-semibold text-info">Tamil Nadu e-Governance Agency</p>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Overseeing technical architecture, e-Sevai infrastructure, and citizen digital service delivery.
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
