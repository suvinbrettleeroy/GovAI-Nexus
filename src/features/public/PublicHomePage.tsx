import React, { useState, useEffect } from 'react';
import {
  Search, ArrowRight, ChevronLeft, ChevronRight, ChevronDown,
  Bot, BarChart3, Shield, Headphones,
  GraduationCap, Sprout, Heart, Users, Briefcase,
  Home, Building2, Landmark, Bus,
  FileText, Download, Megaphone,
  BookOpen, Database, Award,
  CheckCircle2,
  Layers, Smartphone, BarChart2,
  CheckCheck
} from 'lucide-react';
import { PublicPage, GovScheme } from '../../types';
import { govApi } from '../../services/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal, ScrollProgress, BackToTop, Parallax } from '@/components/ui/reveal';
import girlStudentImg from '../../assets/images/girl_student_portrait_1793708230900.jpg';
import kanavuIllamHouseImg from '../../assets/images/tn_kanavu_illam_house_1793710179680.jpg';
import womenBeneficiariesImg from '../../assets/images/women_beneficiaries_1793708227920.jpg';
import farmerBeneficiaryImg from '../../assets/images/farmer_beneficiary_1793708228408.jpg';
import secretariatBannerImg from '../../assets/images/tn_secretariat_banner_1793711221214.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';
import govaiLogoImg from '../../assets/images/govai_nexus_logo.jpg';

interface PublicHomePageProps {
  isTamil: boolean;
  onNavigatePage: (page: PublicPage) => void;
  onSelectSchemeForModal: (scheme: GovScheme) => void;
  onOpenChecklistModal: (serviceName: string) => void;
  onOpenApplyModal: (item: any) => void;
  onOpenAIAssistant: () => void;
  onSelectPortal: (portal: any) => void;
}

/* ── Section heading: a quiet eyebrow + title, the minimalist signature. ── */
const SectionHead: React.FC<{
  eyebrow: string;
  title: string;
  action?: { label: string; onClick: () => void };
  center?: boolean;
}> = ({ eyebrow, title, action, center }) => (
  <div className={cn('mb-10 flex gap-4', center ? 'flex-col items-center text-center' : 'items-end justify-between')}>
    <div className={cn(center && 'flex flex-col items-center')}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground mb-2">{eyebrow}</p>
      <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">{title}</h2>
    </div>
    {action && (
      <button
        onClick={action.onClick}
        className="group hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary shrink-0"
      >
        {action.label}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </button>
    )}
  </div>
);

/* ─────────────────── minimalist inline SVG line chart ─────────────────── */
const ServiceUsageChart: React.FC = () => {
  const vals = [8, 10, 11, 12.5, 14, 16];
  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const W = 480, H = 170, PX = 36, PY = 14;
  const cW = W - PX * 2, cH = H - PY * 2 - 18;
  const maxV = 20;
  const gx = (i: number) => PX + (i / (vals.length - 1)) * cW;
  const gy = (v: number) => PY + cH - (v / maxV) * cH;
  const lineD = vals.map((v, i) => `${i === 0 ? 'M' : 'L'}${gx(i)},${gy(v)}`).join(' ');
  const areaD = `${lineD} L${gx(vals.length - 1)},${gy(0)} L${gx(0)},${gy(0)} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" role="img" aria-label="Service usage over the last six months">
      <defs>
        <linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 5, 10, 15, 20].map(v => (
        <g key={v}>
          <line x1={PX} y1={gy(v)} x2={W - PX} y2={gy(v)} stroke="var(--border)" strokeWidth="1" />
          <text x={PX - 4} y={gy(v) + 4} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">{v}M</text>
        </g>
      ))}
      <path d={areaD} fill="url(#cGrad)" />
      <path d={lineD} fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {vals.map((v, i) => (
        <g key={i}>
          <circle cx={gx(i)} cy={gy(v)} r="3.5" fill="var(--card)" stroke="var(--primary)" strokeWidth="2" />
          <text x={gx(i)} y={H - 4} textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">{months[i]}</text>
        </g>
      ))}
    </svg>
  );
};

/* ─────────────────────────── QR code placeholder ─────────────────────── */
const QRCodePlaceholder: React.FC = () => (
  <svg viewBox="0 0 80 80" className="w-full h-full" role="img" aria-label="QR code to download the GovAI Nexus mobile app">
    <rect width="80" height="80" fill="#FFFFFF" rx="4" />
    {[0, 50].map(ox => [0, 50].map(oy => (
      <g key={`${ox}-${oy}`} transform={`translate(${ox + 5},${oy + 5})`}>
        <rect width="20" height="20" fill="#1E293B" rx="2" />
        <rect x="2" y="2" width="16" height="16" fill="#FFFFFF" rx="1" />
        <rect x="4" y="4" width="12" height="12" fill="#1E293B" rx="1" />
      </g>
    )))}
    {Array.from({ length: 8 }).map((_, r) =>
      Array.from({ length: 8 }).map((_, c) =>
        ((r + c) % 2 === 0 && !(r < 3 && c < 3) && !(r < 3 && c > 4) && !(r > 4 && c < 3)) ? (
          <rect key={`${r}-${c}`} x={28 + c * 6} y={8 + r * 6} width="4" height="4" fill="#1E293B" rx="0.5" />
        ) : null
      )
    )}
  </svg>
);

export const PublicHomePage: React.FC<PublicHomePageProps> = ({
  onNavigatePage,
  onOpenApplyModal,
  onOpenAIAssistant,
  onSelectPortal,
}) => {
  const [heroSearch, setHeroSearch] = useState('');
  const [schemeSlide, setSchemeSlide] = useState(0);
  const [countNums, setCountNums] = useState([0, 0, 0, 0]);
  const [statTargets, setStatTargets] = useState<number[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stats = await govApi.getCatalogueStats().catch(() => null);
      if (cancelled || !stats) return;
      setStatTargets([
        stats.schemes?.total ?? 0,
        stats.services?.total ?? 0,
        stats.departments?.total ?? 0,
        stats.applications?.approved ?? 0,
      ]);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!statTargets) return;
    const targets = statTargets;
    const duration = 1100;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setCountNums(targets.map(t => Math.round(t * ease)));
      if (p < 1) requestAnimationFrame(tick);
    };
    const frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [statTargets]);

  const formatStat = (i: number) => {
    if (!statTargets) return '—';
    const v = countNums[i];
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M+`;
    return i === 2 ? v.toLocaleString() : `${v.toLocaleString()}+`;
  };

  const schemes = [
    {
      id: 'pudhumai',
      title: 'Pudhumai Penn Scheme',
      dept: 'Higher Education Department',
      description: 'Financial support for higher education of girl students.',
      image: girlStudentImg,
      catBadge: 'Education',
      applyItem: { id: 'pudhumai', title: 'Moovalur Ramamirtham Pudhumai Penn Scheme', department: 'Higher Education Department', fee: 'Free of Cost', processingDays: '10 Days' }
    },
    {
      id: 'kanavu',
      title: 'Kalaignar Housing Scheme',
      dept: 'Rural Development & Panchayat Raj',
      description: 'Housing assistance for eligible families.',
      image: kanavuIllamHouseImg,
      catBadge: 'Housing',
      applyItem: { id: 'kanavu', title: 'Kalaignar Kanavu Illam Scheme', department: 'Rural Development & Panchayat Raj', fee: 'Free of Cost', processingDays: '30 Days' }
    },
    {
      id: 'magalir',
      title: 'Magalir Urimai Thogai',
      dept: 'Social Welfare & Women Empowerment',
      description: 'Monthly financial assistance for eligible women heads of family.',
      image: womenBeneficiariesImg,
      catBadge: 'Social Welfare',
      applyItem: { id: 'magalir', title: 'Kalaignar Magalir Urimai Thogai', department: 'Social Welfare & Women Empowerment', fee: 'Free of Cost', processingDays: '15 Days' }
    },
    {
      id: 'uzhavar',
      title: 'CM Uzhavar Padhukappu',
      dept: 'Revenue & Disaster Management',
      description: 'Comprehensive social security for marginal farmers and agricultural laborers.',
      image: farmerBeneficiaryImg,
      catBadge: 'Agriculture',
      applyItem: { id: 'uzhavar', title: 'Chief Minister Uzhavar Padhukappu Thittam', department: 'Revenue & Disaster Management', fee: 'Free of Cost', processingDays: '14 Days' }
    }
  ];
  const totalPairs = Math.ceil(schemes.length / 2);
  const visibleSchemes = schemes.slice(schemeSlide * 2, schemeSlide * 2 + 2);

  const categories = [
    { label: 'Education', icon: GraduationCap, page: 'schemes' as PublicPage },
    { label: 'Agriculture', icon: Sprout, page: 'schemes' as PublicPage },
    { label: 'Healthcare', icon: Heart, page: 'services' as PublicPage },
    { label: 'Women & Child Welfare', icon: Users, page: 'schemes' as PublicPage },
    { label: 'Employment', icon: Briefcase, page: 'services' as PublicPage },
    { label: 'Social Welfare', icon: Award, page: 'schemes' as PublicPage },
    { label: 'Housing', icon: Home, page: 'schemes' as PublicPage },
    { label: 'Business & MSME', icon: Building2, page: 'services' as PublicPage },
    { label: 'Revenue & Administration', icon: Landmark, page: 'services' as PublicPage },
    { label: 'Transport', icon: Bus, page: 'services' as PublicPage },
  ];

  const kpiStats = [
    { icon: Layers, label: 'Government Schemes' },
    { icon: Building2, label: 'Government Services' },
    { icon: Landmark, label: 'Departments' },
    { icon: Users, label: 'Approved Applications' },
  ];

  const announcements = [
    { icon: FileText, title: 'New scholarship disbursement guidelines released', date: '14 Nov 2026' },
    { icon: Home, title: 'State housing scheme – new phase applications open', date: '11 Nov 2026' },
    { icon: Smartphone, title: 'E-Services portal upgrade – new features live', date: '09 Nov 2026' },
  ];

  const transparencyCards = [
    { icon: FileText, label: 'Government Orders (GOs)', page: 'public-info' as PublicPage },
    { icon: BookOpen, label: 'Policy Documents', page: 'public-info' as PublicPage },
    { icon: Database, label: 'Public Datasets', page: 'transparency' as PublicPage },
    { icon: BarChart2, label: 'Performance Reports', page: 'transparency' as PublicPage },
  ];

  const howItWorks = [
    { num: '01', icon: Search, label: 'Discover', desc: 'Search thousands of schemes and services tailored to your needs' },
    { num: '02', icon: FileText, label: 'Apply', desc: 'Complete your application online in minutes with document uploads' },
    { num: '03', icon: BarChart3, label: 'Track', desc: 'Follow your application in real time with status notifications' },
    { num: '04', icon: CheckCheck, label: 'Receive', desc: 'Get your certificate, benefit or approval delivered digitally' },
  ];

  const quickAccess = [
    { icon: Layers, label: 'Find Schemes', page: 'schemes' as PublicPage },
    { icon: Building2, label: 'Browse Services', page: 'services' as PublicPage },
    { icon: FileText, label: 'Apply for Certificates', page: 'documents' as PublicPage },
    { icon: BarChart3, label: 'Track Application', page: null, portal: 'citizen' },
    { icon: Megaphone, label: 'Submit Grievance', page: null, portal: 'citizen' },
    { icon: BookOpen, label: 'Access Documents', page: 'documents' as PublicPage },
  ];

  return (
    <div className="bg-background scroll-smooth">
      <ScrollProgress />
      <BackToTop />

      {/* ================================================================== */}
      {/* SECTION 1 — HERO (centered, minimalist)                            */}
      {/* ================================================================== */}
      <section className="relative overflow-hidden min-h-[90vh] flex flex-col items-center justify-center">
        {/* Parallax backdrop: the Secretariat held faint and desaturated,
            drifting slower than the page so the hero gains depth without noise. */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <Parallax speed={0.14} className="absolute inset-0">
            <img
              src={secretariatBannerImg}
              alt=""
              className="absolute left-1/2 top-0 h-[120%] w-[min(1100px,100%)] -translate-x-1/2 object-cover object-top opacity-[0.06] grayscale"
            />
          </Parallax>
          {/* one soft, single-colour wash — restraint over the old aurora field */}
          <div className="absolute left-1/2 top-[-10%] size-168 -translate-x-1/2 rounded-full bg-primary/[0.07] blur-3xl" />
          {/* hairline grid, barely there, fading to nothing at the edges */}
          <div className="absolute inset-0 bg-grid opacity-[0.35] mask-[radial-gradient(ellipse_60%_55%_at_50%_42%,#000,transparent)]" />
          {/* fade into the page below */}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-background" />
        </div>

        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center py-24">

          {/* Logo seal — circular, slow-tilt ambient animation, ripple pulse ring */}
          <div className="animate-fade-up flex justify-center mb-8" style={{ animationDelay: '0ms' }}>
            <div className="relative inline-flex items-center justify-center">
              {/* outer pulse ring */}
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-primary/30 animate-pulse-ring"
              />
              {/* second slower ring */}
              <span
                aria-hidden="true"
                className="absolute -inset-2 rounded-full border border-primary/15 animate-pulse-ring"
                style={{ animationDelay: '0.9s' }}
              />
              {/* logo circle */}
              <div className="relative size-24 sm:size-28 rounded-full overflow-hidden border-2 border-primary/25 shadow-[0_0_32px_-6px_var(--primary)/0.35] animate-tilt">
                <img
                  src={govaiLogoImg}
                  alt="GovAI Nexus — AI-Powered Digital Governance Platform"
                  className="size-full object-cover object-center"
                  draggable={false}
                />
              </div>
            </div>
          </div>

          <p className="animate-fade-up text-[11px] sm:text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase mb-6">
            Government of Tamil Nadu
          </p>

          <h1
            className="animate-fade-up font-heading text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.2rem] font-bold tracking-[-0.03em] text-foreground"
            style={{ animationDelay: '60ms' }}
          >
            Smarter government.<br />
            Faster services.<br />
            <span className="text-primary">Transparent governance.</span>
          </h1>

          <p
            className="animate-fade-up mx-auto mt-7 max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed"
            style={{ animationDelay: '140ms' }}
          >
            A unified, AI-powered platform connecting citizens with schemes, services,
            certificates and public information across Tamil Nadu.
          </p>

          {/* Search */}
          <form
            onSubmit={e => { e.preventDefault(); onNavigatePage('services'); }}
            className="animate-fade-up mx-auto mt-9 flex max-w-xl items-center rounded-full border border-border bg-card p-1.5 pl-5 shadow-(--shadow-sm) transition-all focus-within:border-primary/50 focus-within:shadow-(--shadow-md)"
            style={{ animationDelay: '220ms' }}
            role="search"
          >
            <Search className="size-5 text-muted-foreground shrink-0" />
            <input
              type="text"
              value={heroSearch}
              onChange={e => setHeroSearch(e.target.value)}
              placeholder="Search schemes, services, departments, government orders…"
              aria-label="Search schemes, services, departments and government orders"
              className="flex-1 min-w-0 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground bg-transparent outline-none"
            />
            <Button type="submit" className="rounded-full shrink-0">Search</Button>
          </form>

          {/* CTAs */}
          <div
            className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: '300ms' }}
          >
            <Button size="lg" onClick={() => onNavigatePage('services')} className="rounded-full">
              Explore Services <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => onNavigatePage('schemes')} className="rounded-full">
              <Layers className="size-4" /> Find Schemes
            </Button>
          </div>

          {/* Trust strip — live figures, quietly presented */}
          <div
            className="animate-fade-up mx-auto mt-14 grid max-w-2xl grid-cols-4 divide-x divide-border"
            style={{ animationDelay: '380ms' }}
          >
            {kpiStats.map((s, i) => (
              <div key={s.label} className="px-2">
                <p className="font-heading text-xl sm:text-2xl font-bold tabular-nums text-foreground">{formatStat(i)}</p>
                <p className="mt-1 text-[10px] sm:text-[11px] text-muted-foreground leading-tight">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* scroll cue */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-muted-foreground">
          <span className="text-[10px] font-medium uppercase tracking-[0.2em]">Scroll</span>
          <ChevronDown className="size-4 animate-nudge-down" aria-hidden="true" />
        </div>
      </section>

      {/* ================================================================== */}
      {/* SECTION 2 — QUICK ACCESS                                            */}
      {/* ================================================================== */}
      <section className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
        <SectionHead eyebrow="Get started" title="Quick access" center />
        <Reveal className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px rounded-2xl overflow-hidden border border-border bg-border">
          {quickAccess.map(item => (
            <button
              key={item.label}
              onClick={() => item.page ? onNavigatePage(item.page) : onSelectPortal(item.portal)}
              className={cn(
                'group flex flex-col items-center justify-center gap-3 bg-card p-6 text-center',
                'transition-colors duration-300 hover:bg-secondary',
                'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
              )}
            >
              <item.icon className="size-6 text-muted-foreground transition-colors duration-300 group-hover:text-primary" strokeWidth={1.6} />
              <span className="text-xs font-medium text-foreground leading-tight">{item.label}</span>
            </button>
          ))}
        </Reveal>
      </section>

      {/* ================================================================== */}
      {/* SECTION 3 — EXPLORE BY CATEGORY                                     */}
      {/* ================================================================== */}
      <section className="border-y border-border bg-secondary/30">
        <div className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
          <SectionHead
            eyebrow="Browse"
            title="Explore by category"
            action={{ label: 'View all categories', onClick: () => onNavigatePage('services') }}
          />
          <Reveal className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
            {categories.map(cat => (
              <button
                key={cat.label}
                onClick={() => onNavigatePage(cat.page)}
                className={cn(
                  'group flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-5 text-center h-full',
                  'transition-all duration-300 hover:border-primary/40 hover:-translate-y-1',
                  'outline-none focus-visible:ring-2 focus-visible:ring-ring'
                )}
              >
                <cat.icon className="size-6 text-muted-foreground transition-colors duration-300 group-hover:text-primary" strokeWidth={1.6} />
                <span className="text-[11px] font-medium text-foreground leading-tight">{cat.label}</span>
              </button>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ================================================================== */}
      {/* SECTION 4 — FEATURED GOVERNMENT SCHEMES                             */}
      {/* ================================================================== */}
      <section className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
        <SectionHead
          eyebrow="Featured"
          title="Government schemes"
          action={{ label: 'View all schemes', onClick: () => onNavigatePage('schemes') }}
        />

        <div className="relative">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous schemes"
            onClick={() => setSchemeSlide(p => (p - 1 + totalPairs) % totalPairs)}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 rounded-full bg-card shadow-(--shadow-sm) hidden sm:inline-flex"
          >
            <ChevronLeft className="size-4" />
          </Button>

          <Reveal className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {visibleSchemes.map(s => (
              <Card
                key={s.id}
                variant="default"
                interactive
                className="group overflow-hidden flex flex-row h-full p-0 border-border"
              >
                <div className="w-36 shrink-0 overflow-hidden">
                  <img
                    src={s.image}
                    alt={s.title}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
                  <div>
                    <h3 className="font-heading font-bold text-base text-foreground leading-tight mb-1.5">{s.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-3">{s.description}</p>
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      <Badge variant="secondary">{s.catBadge}</Badge>
                      <Badge variant="outline">TN Govt</Badge>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenApplyModal(s.applyItem)}
                      className="rounded-full group/btn"
                    >
                      View Details <ArrowRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </Reveal>

          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next schemes"
            onClick={() => setSchemeSlide(p => (p + 1) % totalPairs)}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 rounded-full bg-card shadow-(--shadow-sm) hidden sm:inline-flex"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalPairs }).map((_, i) => (
            <button
              key={i}
              onClick={() => setSchemeSlide(i)}
              aria-label={`Go to scheme slide ${i + 1}`}
              aria-current={i === schemeSlide}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring',
                i === schemeSlide ? 'bg-primary w-8' : 'bg-border hover:bg-muted-foreground/50 w-1.5'
              )}
            />
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* SECTION 5 — PLATFORM STATISTICS                                     */}
      {/* ================================================================== */}
      <section className="border-y border-border bg-secondary/30">
        <div className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
          <SectionHead
            eyebrow="At a glance"
            title="Platform statistics"
            action={{ label: 'View detailed statistics', onClick: () => onNavigatePage('transparency') }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-stretch">
            <div className="lg:col-span-2 grid grid-cols-2 gap-4">
              {kpiStats.map((stat, i) => (
                <Reveal key={stat.label} delay={i * 70} direction="scale" className="h-full">
                  <Card variant="default" interactive className="h-full items-start justify-between p-5 border-border">
                    <stat.icon className="size-5 text-primary" strokeWidth={1.6} />
                    <div className="mt-6">
                      <p className="font-heading text-2xl sm:text-3xl font-bold text-foreground tabular-nums">{formatStat(i)}</p>
                      <p className="text-xs text-muted-foreground mt-1 leading-tight">{stat.label}</p>
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>

            <Card variant="default" className="lg:col-span-3 h-full p-6 border-border">
              <p className="text-sm font-semibold text-foreground mb-1">Service Usage <span className="text-muted-foreground font-normal">(Last 6 Months)</span></p>
              <div className="h-44">
                <ServiceUsageChart />
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* SECTION 6 — CHAT WITH GOVAI                                         */}
      {/* ================================================================== */}
      <section className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
        <Reveal direction="scale">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-8 py-12 sm:px-14 sm:py-16">
            {/* a single, quiet concentric motif */}
            <svg className="absolute -right-16 top-1/2 -translate-y-1/2 w-80 h-80 text-primary/[0.07] pointer-events-none" viewBox="0 0 200 200" fill="none" aria-hidden="true">
              <circle cx="100" cy="100" r="96" stroke="currentColor" strokeWidth="1" />
              <circle cx="100" cy="100" r="66" stroke="currentColor" strokeWidth="1" />
              <circle cx="100" cy="100" r="36" stroke="currentColor" strokeWidth="1" />
            </svg>
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-8">
              <div className="size-20 rounded-full overflow-hidden border border-border shrink-0">
                <img src={botMascotImg} alt="GovAI Assistant" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2.5 mb-2">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">Chat with GovAI</h2>
                  <Badge variant="secondary">Beta</Badge>
                </div>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-lg">
                  Get instant answers on government schemes, services, eligibility and procedures — in Tamil and English.
                </p>
              </div>
              <Button size="lg" onClick={onOpenAIAssistant} className="rounded-full shrink-0 group">
                Ask GovAI Now
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================================================================== */}
      {/* SECTION 7 — ANNOUNCEMENTS + PUBLIC TRANSPARENCY                     */}
      {/* ================================================================== */}
      <section className="border-y border-border bg-secondary/30">
        <div className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
          <Reveal className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

            {/* Latest Announcements */}
            <Card className="h-full p-7 border-border">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <Megaphone className="size-5 text-primary" strokeWidth={1.6} />
                  <h3 className="font-heading font-bold text-lg text-foreground">Latest Announcements</h3>
                </div>
                <button
                  onClick={() => onNavigatePage('public-info')}
                  className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                >
                  View all <ArrowRight className="size-3.5" />
                </button>
              </div>
              <div className="divide-y divide-border">
                {announcements.map((ann, i) => (
                  <button
                    key={i}
                    onClick={() => onNavigatePage('public-info')}
                    className="w-full flex items-center gap-4 py-4 text-left group"
                  >
                    <ann.icon className="size-4 text-muted-foreground shrink-0 transition-colors group-hover:text-primary" strokeWidth={1.6} />
                    <p className="flex-1 min-w-0 text-sm font-medium text-foreground group-hover:text-primary transition-colors leading-snug truncate">{ann.title}</p>
                    <span className="text-xs text-muted-foreground shrink-0">{ann.date}</span>
                  </button>
                ))}
              </div>
            </Card>

            {/* Public Transparency */}
            <Card className="h-full p-7 border-border">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <Layers className="size-5 text-primary" strokeWidth={1.6} />
                  <h3 className="font-heading font-bold text-lg text-foreground">Public Transparency</h3>
                </div>
                <button
                  onClick={() => onNavigatePage('transparency')}
                  className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                >
                  View all <ArrowRight className="size-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {transparencyCards.map(card => (
                  <button
                    key={card.label}
                    onClick={() => onNavigatePage(card.page)}
                    className="group flex flex-col items-start gap-4 p-5 rounded-xl border border-border transition-all duration-300 hover:border-primary/40 hover:-translate-y-0.5 text-left"
                  >
                    <card.icon className="size-5 text-muted-foreground transition-colors group-hover:text-primary" strokeWidth={1.6} />
                    <span className="text-xs font-medium text-foreground leading-tight">{card.label}</span>
                  </button>
                ))}
              </div>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* ================================================================== */}
      {/* SECTION 8 — HOW IT WORKS                                            */}
      {/* ================================================================== */}
      <section className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
        <SectionHead eyebrow="How it works" title="Four simple steps" center />
        <p className="-mt-6 mb-12 text-center text-sm text-muted-foreground max-w-md mx-auto">
          A seamless, transparent and paperless experience for every citizen.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {howItWorks.map((step, i) => (
            <Reveal key={step.num} delay={i * 90} className="relative flex flex-col items-center text-center gap-4">
              {i < howItWorks.length - 1 && (
                <div className="hidden md:block absolute right-0 top-7 translate-x-1/2 h-px w-full bg-linear-to-r from-border to-transparent" aria-hidden="true" />
              )}
              <div className="relative grid size-14 place-items-center rounded-full border border-border bg-card">
                <step.icon className="size-6 text-primary" strokeWidth={1.6} />
                <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">{step.num}</span>
              </div>
              <div>
                <p className="font-heading text-base font-bold text-foreground leading-tight">{step.label}</p>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1.5">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* SECTION 9 — MOBILE APP                                              */}
      {/* ================================================================== */}
      <section className="border-t border-border bg-secondary/30">
        <div className="max-w-6xl mx-auto px-6 py-20 sm:py-24">
          <div className="flex flex-col md:flex-row items-center gap-12">

            {/* Phone mockup */}
            <Parallax speed={0.06} className="md:w-48 shrink-0">
              <div className="relative w-32 mx-auto">
                <div className="rounded-4xl p-1.5 border border-border bg-card shadow-(--shadow-lg)">
                  <div className="rounded-3xl overflow-hidden aspect-9/19">
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-3 bg-foreground">
                      <div className="size-8 rounded-full bg-background/15 flex items-center justify-center">
                        <Bot className="size-4 text-background" />
                      </div>
                      <p className="text-[9px] font-bold text-background text-center">GovAI Nexus</p>
                      <p className="text-[7px] text-background/60 text-center">Tamil Nadu Government</p>
                      <div className="w-full mt-2 space-y-1">
                        {['Apply Services', 'Track Apps', 'Get Alerts'].map(t => (
                          <div key={t} className="bg-background/10 rounded-md px-2 py-1 flex items-center gap-1">
                            <div className="size-1.5 rounded-full bg-primary" />
                            <span className="text-[7px] text-background">{t}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Parallax>

            {/* Text + benefits */}
            <div className="flex-1 text-center md:text-left">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground mb-3">Mobile app</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-5 leading-tight">
                Government services at your fingertips
              </h2>
              <ul className="space-y-2.5 mb-2 inline-block text-left">
                {[
                  'Apply for government services on the go',
                  'Track your applications in real time',
                  'Get instant notifications and updates',
                  'Chat with GovAI in Tamil or English',
                  'Download and store your e-certificates',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="size-4 text-primary shrink-0" strokeWidth={1.8} />
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Store buttons + QR */}
            <div className="flex flex-col items-center gap-3 shrink-0">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-2.5 w-44">
                <Download className="size-6 shrink-0 text-foreground" strokeWidth={1.6} />
                <div className="text-left">
                  <p className="text-[9px] text-muted-foreground">GET IT ON</p>
                  <p className="text-sm font-bold text-foreground">Google Play</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-2.5 w-44">
                <Smartphone className="size-6 shrink-0 text-foreground" strokeWidth={1.6} />
                <div className="text-left">
                  <p className="text-[9px] text-muted-foreground">Download on the</p>
                  <p className="text-sm font-bold text-foreground">App Store</p>
                </div>
              </div>
              <div className="text-center mt-1">
                <div className="size-16 mx-auto bg-white rounded-lg p-1 border border-border">
                  <QRCodePlaceholder />
                </div>
                <p className="text-[11px] text-muted-foreground mt-1.5">Scan to Download</p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
