import React, { useState } from 'react';
import { 
  Search, Mic, Sparkles, CheckCircle2, ChevronRight, ChevronLeft,
  Bookmark, ExternalLink, ArrowRight, Filter, Home as HomeIcon,
  FileText, Users, GraduationCap, MapPin, Monitor, Clock,
  Star, Award, PlayCircle, Layers, FileCheck
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import secretariatBgImg from '../../assets/images/tn_secretariat_banner_1793711221214.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';

interface CitizenCertificatesPageProps {
  isTamil: boolean;
  onNavigate: (page: any) => void;
  onOpenAIAssistant: () => void;
  onOpenApplyModal?: (item: any) => void;
  onOpenChecklistModal?: (title: string) => void;
}

export const CitizenCertificatesPage: React.FC<CitizenCertificatesPageProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onOpenApplyModal,
  onOpenChecklistModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('Most Popular');
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(4);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 3500); };
  const totalCertPages = Math.ceil(28 / itemsPerPage);

  const toggleBookmark = (id: string) => {
    setBookmarked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* 1. Master Hero Banner with Secretariat */}
      <div className="bg-[linear-gradient(125deg,oklch(0.22_0.06_282)_0%,color-mix(in_oklab,var(--portal-citizen)_55%,oklch(0.2_0.05_280))_58%,var(--portal-citizen)_100%)] rounded-3xl p-5 sm:p-7 relative overflow-hidden text-white shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
          <img
            src={secretariatBgImg}
            alt="Tamil Nadu Secretariat Fort St George"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.22_0.06_282)]/90 to-transparent w-full lg:w-3/5"></div>
        </div>

        {/* Heading */}
        <div className="relative z-10 space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <span>Government</span>
            <span className="text-[color-mix(in_oklab,var(--primary)_45%,white)]">Certificates</span>
            <span className="text-2xl">🏵️</span>
          </h2>
          <p className="text-xs sm:text-sm text-primary-foreground/70 font-medium leading-relaxed">
            {isTamil
              ? 'வருமானம், சாதி, இருப்பிடம், முதல் பட்டதாரி உள்ளிட்ட அதிகாரப்பூர்வ அரசு சான்றிதழ்களுக்கு விண்ணப்பிக்கவும்.'
              : 'Apply for revenue, community, income, nativity and other certificates issued by Tamil Nadu Government.'}
          </p>
        </div>

        {/* Floating Ask GovAI Card */}
        <div className="relative z-10 bg-white/95 backdrop-blur-md rounded-2xl p-4 text-foreground shadow-xl border border-white/60 w-full sm:w-80 shrink-0 flex flex-col justify-between">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-primary/10 border-2 border-primary/25 shrink-0">
              <img src={botMascotImg} alt="GovAI Mascot" className="w-full h-full object-cover" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-foreground">Ask GovAI</h4>
              <p className="text-[11px] text-muted-foreground font-medium mt-0.5 leading-tight">
                Know certificate eligibility, required documents and apply steps.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenAIAssistant}
            className="mt-3 w-full py-2 px-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 shadow-xs active:scale-95 cursor-pointer"
          >
            <span>Ask a Question</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Breadcrumb Row */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium px-1">
        <HomeIcon className="w-3.5 h-3.5 text-muted-foreground cursor-pointer hover:text-primary" onClick={() => onNavigate('dashboard')} />
        <span>|</span>
        <button onClick={() => onNavigate('dashboard')} className="hover:text-primary cursor-pointer">Citizen Portal</button>
        <span>&gt;</span>
        <span className="font-bold text-foreground">Certificates</span>
      </div>

      {/* 3. Search Bar + Quick Action Buttons */}
      <div className="bg-card p-2.5 sm:p-3 rounded-2xl border border-border shadow-2xs flex flex-col lg:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full lg:max-w-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search certificates (e.g., Income Certificate, Community Certificate, Nativity Certificate....)"
              className="w-full pl-9 pr-3 py-2 bg-secondary border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary focus:bg-card"
            />
          </div>
          <button
            onClick={() => showToast(`Showing results for "${searchQuery}"`)}
            className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-2xs"
          >
            Search
          </button>
          <button
            onClick={onOpenAIAssistant}
            className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-xl transition-colors cursor-pointer shrink-0"
            title="Voice Search"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Action Buttons on Right */}
        <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
          <button
            onClick={() => onNavigate('document-checklist')}
            className="px-3 py-1.5 rounded-xl border border-primary/25 hover:border-primary/50 bg-primary/10 text-primary text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-primary" />
            <span>Certificate Guide</span>
          </button>
          <button
            onClick={() => onNavigate('scheme-finder')}
            className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 bg-card text-foreground text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
            <span>Eligibility Check</span>
          </button>
          <button
            onClick={() => onNavigate('document-checklist')}
            className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 bg-card text-foreground text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-primary" />
            <span>Document Checklist</span>
          </button>
        </div>
      </div>

      {/* 4. Metric Cards Strip (6 in a row) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">28</div>
            <p className="text-[10px] text-muted-foreground font-medium">Total Certificates</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">24</div>
            <p className="text-[10px] text-muted-foreground font-medium">Online Available</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">4</div>
            <p className="text-[10px] text-muted-foreground font-medium">Department Visit</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">7 – 15 <span className="text-xs font-bold text-muted-foreground">Days</span></div>
            <p className="text-[10px] text-muted-foreground font-medium">Avg. Processing Time</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">12,468</div>
            <p className="text-[10px] text-muted-foreground font-medium">Applications (This Month)</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-warning" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">4.7/5</div>
            <p className="text-[10px] text-muted-foreground font-medium">Citizen Rating</p>
          </div>
        </div>
      </div>

      {/* 5. Browse Certificates by Category (8 cards) */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <h3 className="font-extrabold text-sm text-foreground">Browse Certificates by Category</h3>
          </div>
          <button
            onClick={() => setSelectedCategory(null)}
            className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {[
            { id: 'rev', label: 'Revenue Certificates', icon: <FileText className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/5 border-destructive/25 text-destructive' },
            { id: 'comm', label: 'Community & Caste Certificates', icon: <Users className="w-4 h-4 text-primary" />, bg: 'bg-info/5 border-info/25 text-info' },
            { id: 'inc', label: 'Income & Economic Certificates', icon: <Award className="w-4 h-4 text-success" />, bg: 'bg-success/5 border-success/25 text-success' },
            { id: 'nat', label: 'Residence & Nativity Certificates', icon: <HomeIcon className="w-4 h-4 text-warning" />, bg: 'bg-warning/5 border-warning/25 text-warning' },
            { id: 'fam', label: 'Family & Relationship Certificates', icon: <Users className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/5 border-destructive/25 text-destructive' },
            { id: 'edu', label: 'Education Related Certificates', icon: <GraduationCap className="w-4 h-4 text-info" />, bg: 'bg-info/5 border-info/25 text-info' },
            { id: 'spec', label: 'Special Purpose Certificates', icon: <FileCheck className="w-4 h-4 text-primary" />, bg: 'bg-primary/5 border-primary/25 text-primary' },
            { id: 'oth', label: 'Other Certificates', icon: <Layers className="w-4 h-4 text-foreground" />, bg: 'bg-secondary border-border text-foreground' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
              className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                selectedCategory === cat.id ? 'ring-2 ring-primary shadow-xs' : 'hover:shadow-2xs'
              } ${cat.bg}`}
            >
              <div className="w-7 h-7 rounded-lg bg-card shadow-2xs flex items-center justify-center shrink-0">
                {cat.icon}
              </div>
              <span className="text-[10px] font-bold leading-tight line-clamp-2">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 6. 3-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Filter Certificates (lg:col-span-3) */}
        <div className="lg:col-span-3 bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary" />
              <h4 className="font-extrabold text-sm text-foreground">Filter Certificates</h4>
            </div>
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-xs font-bold text-primary hover:text-primary cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Department */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-foreground py-1">
              <span>Department</span>
              <span className="text-muted-foreground font-mono">▲</span>
            </div>
            <div className="space-y-1.5 pl-1 text-foreground">
              {[
                { label: 'Revenue Department (14)' },
                { label: 'Social Welfare Dept. (5)' },
                { label: 'Backward Classes Dept. (3)' },
                { label: 'Education Department (2)' },
                { label: 'Other Departments (4)' }
              ].map((item, idx) => (
                <label key={idx} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                  <input type="checkbox" className="rounded text-primary focus:ring-primary" />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Certificate Type */}
          <div className="border-t border-border pt-2.5">
            <button onClick={() => setOpenFilters(prev => ({ ...prev, 'Certificate Type': !prev['Certificate Type'] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
              <span>Certificate Type</span>
              <span className="text-muted-foreground font-mono">{openFilters['Certificate Type'] ? '▲' : '▼'}</span>
            </button>
            {openFilters['Certificate Type'] && (
              <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                {['Income / Economic (5)', 'Community / Caste (4)', 'Residence / Nativity (3)', 'Education (2)', 'Family & Relationship (3)', 'Special Purpose (4)', 'Other (7)'].map((item, i) => (
                  <label key={i} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                    <input type="checkbox" className="rounded text-primary focus:ring-primary" />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Application Mode */}
          <div className="border-t border-border pt-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-foreground py-1">
              <span>Application Mode</span>
              <span className="text-muted-foreground font-mono">▲</span>
            </div>
            <div className="space-y-1.5 pl-1 text-foreground">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-primary" />
                <span className="font-semibold text-foreground">Online (24)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>Offline / Department Visit (4)</span>
              </label>
            </div>
          </div>

          {['Processing Time', 'Availability'].map((sec, idx) => (
            <div key={idx} className="border-t border-border pt-2.5">
              <button onClick={() => setOpenFilters(prev => ({ ...prev, [sec]: !prev[sec] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
                <span>{sec}</span>
                <span className="text-muted-foreground font-mono">{openFilters[sec] ? '▲' : '▼'}</span>
              </button>
              {openFilters[sec] && (
                <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                  {(sec === 'Processing Time' ? ['1 – 7 Days (8)', '7 – 15 Days (14)', '15 – 30 Days (4)', '30+ Days (2)'] : ['24/7 Online (24)', 'Office Hours Only (4)']).map((item, i) => (
                    <label key={i} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                      <input type="checkbox" className="rounded text-primary focus:ring-primary" />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CENTER COLUMN: All Certificates (28) (lg:col-span-6) */}
        <div className="lg:col-span-6 bg-card rounded-2xl border border-border p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-primary" />
              <h3 className="font-extrabold text-base text-foreground">All Certificates (28)</h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-secondary border border-border text-foreground font-bold px-2.5 py-1 rounded-xl text-xs outline-hidden"
              >
                <option value="Most Popular">Most Popular</option>
                <option value="Processing Time">Processing Time</option>
                <option value="Department">Department</option>
              </select>
            </div>
          </div>

          {/* 4 Certificate Cards */}
          <div className="space-y-3.5">
            {/* 1. Income Certificate */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">Income Certificate</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">வருமானச் சான்றிதழ்</p>
                    <p className="text-xs text-muted-foreground mt-1">To certify the annual income of an individual or family.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('cert_income')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.cert_income ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Revenue Department</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 7 – 15 Days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: ₹0</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('Income Certificate') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'Income Certificate' }) : onNavigate('apply')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 hover:shadow-glow text-primary-foreground text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-[0.97]"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Community Certificate */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">Community Certificate</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">சாதிச் சான்றிதழ்</p>
                    <p className="text-xs text-muted-foreground mt-1">To certify the community (caste) of an individual.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('cert_comm')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.cert_comm ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Revenue Department</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 7 – 15 Days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: ₹0</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('Community Certificate') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'Community Certificate' }) : onNavigate('apply')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 hover:shadow-glow text-primary-foreground text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-[0.97]"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Nativity Certificate */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">Nativity Certificate</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">இருப்பிடச் சான்றிதழ்</p>
                    <p className="text-xs text-muted-foreground mt-1">To certify that the applicant is a native of Tamil Nadu.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('cert_nativity')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.cert_nativity ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Revenue Department</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 7 – 15 Days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: ₹0</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('Nativity Certificate') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'Nativity Certificate' }) : onNavigate('apply')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 hover:shadow-glow text-primary-foreground text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-[0.97]"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4. First Graduate Certificate */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">First Graduate Certificate</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">முதல் பட்டதாரி சான்றிதழ்</p>
                    <p className="text-xs text-muted-foreground mt-1">To certify that the applicant is the first graduate in the family.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('cert_fg')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.cert_fg ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Higher Education Dept.</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 7 – 15 Days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: ₹0</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('First Graduate Certificate') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'First Graduate Certificate' }) : onNavigate('apply')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 hover:shadow-glow text-primary-foreground text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-[0.97]"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Pagination Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-border text-xs text-muted-foreground">
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} – {Math.min(currentPage * itemsPerPage, 28)} of 28 certificates</span>
            <div className="flex items-center gap-1 font-bold">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(5, totalCertPages) }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setCurrentPage(p)} className={`w-7 h-7 rounded-lg cursor-pointer flex items-center justify-center ${currentPage === p ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{p}</button>
              ))}
              {totalCertPages > 5 && <span className="px-1 text-muted-foreground">...</span>}
              {totalCertPages > 5 && <button onClick={() => setCurrentPage(totalCertPages)} className={`px-2 h-7 rounded-lg cursor-pointer ${currentPage === totalCertPages ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{totalCertPages}</button>}
              <button onClick={() => setCurrentPage(p => Math.min(totalCertPages, p + 1))} disabled={currentPage === totalCertPages} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Show</span>
              <select value={itemsPerPage} onChange={e => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="bg-secondary border border-border rounded-lg px-2 py-1 font-bold text-xs">
                <option value={4}>4 per page</option>
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
              </select>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: My Certificate Applications + How to Apply */}
        <div className="lg:col-span-3 space-y-4">
          {/* My Certificate Applications */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h4 className="font-extrabold text-xs text-foreground">My Certificate Applications</h4>
              <button onClick={() => onNavigate('my-applications')} className="text-[11px] font-bold text-primary hover:underline">
                View All →
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-success" />
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Income Certificate</h5>
                    <p className="text-[10px] text-muted-foreground">App No: TNIC25011839</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success">
                  Approved
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Community Certificate</h5>
                    <p className="text-[10px] text-muted-foreground">App No: TNCC25010721</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                  Under Review
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-warning" />
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Nativity Certificate</h5>
                    <p className="text-[10px] text-muted-foreground">App No: TNNC25009956</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-warning/15 text-warning">
                  Documents Required
                </span>
              </div>
            </div>
          </div>

          {/* How to Apply for a Certificate */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <h4 className="font-extrabold text-xs text-foreground">How to Apply for a Certificate</h4>
            </div>

            {/* 4 Step Process */}
            <div className="flex items-center justify-between text-center py-2 px-1">
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  1
                </div>
                <span className="text-[10px] font-bold text-foreground block">Check</span>
                <span className="text-[9px] text-muted-foreground">Eligibility</span>
              </div>
              <span className="text-muted-foreground font-mono">→</span>
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  2
                </div>
                <span className="text-[10px] font-bold text-foreground block">Prepare</span>
                <span className="text-[9px] text-muted-foreground">Documents</span>
              </div>
              <span className="text-muted-foreground font-mono">→</span>
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  3
                </div>
                <span className="text-[10px] font-bold text-foreground block">Apply</span>
                <span className="text-[9px] text-muted-foreground">Online</span>
              </div>
              <span className="text-muted-foreground font-mono">→</span>
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  4
                </div>
                <span className="text-[10px] font-bold text-foreground block">Track</span>
                <span className="text-[9px] text-muted-foreground">Status</span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('document-checklist')}
              className="w-full py-2 bg-primary/10 hover:bg-primary/15 text-primary font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5 text-primary" />
              <span>View Detailed Guide</span>
            </button>
          </div>
        </div>
      </div>

      {actionToast && (
        <div className="fixed bottom-6 right-6 z-[100] bg-green-600 text-white px-5 py-3 rounded-xl shadow-lg text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {actionToast}
          <button onClick={() => setActionToast(null)} className="ml-2 hover:text-green-200 font-bold">✕</button>
        </div>
      )}
    </div>
  );
};
