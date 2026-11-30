import React, { useState } from 'react';
import { 
  Search, Mic, Sparkles, CheckCircle2, ChevronRight, ChevronLeft,
  Bookmark, ExternalLink, ArrowRight, Filter, Home as HomeIcon,
  FileText, Users, Car, MapPin, Monitor, Award, Zap, Star,
  Shield, Building2, Check, Clock, Layers, FileCheck, Phone
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import secretariatBgImg from '../../assets/images/tn_secretariat_banner_1793711221214.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';

interface CitizenServicesPageProps {
  isTamil: boolean;
  onNavigate: (page: any) => void;
  onOpenAIAssistant: () => void;
  onOpenApplyModal?: (item: any) => void;
  onOpenChecklistModal?: (title: string) => void;
}

export const CitizenServicesPage: React.FC<CitizenServicesPageProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onOpenApplyModal,
  onOpenChecklistModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('Popularity');
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(4);
  const totalSvcPages = Math.ceil(356 / itemsPerPage);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 3500); };

  const toggleBookmark = (id: string) => {
    setBookmarked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* 1. Master Hero Banner with Secretariat Building */}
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
            <span className="text-[color-mix(in_oklab,var(--primary)_45%,white)]">Services</span>
            <span className="text-2xl">⚙️</span>
          </h2>
          <p className="text-xs sm:text-sm text-primary-foreground/70 font-medium leading-relaxed">
            {isTamil
              ? 'தமிழ்நாடு மற்றும் மத்திய அரசிடமிருந்து சான்றிதழ்கள், உரிமங்கள், அனுமதிகள் மற்றும் பிற அரசு சேவைகளுக்கு விண்ணப்பிக்கவும்.'
              : 'Apply for certificates, licences, permits and other government services from Tamil Nadu Government and Central Government.'}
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
                Get help on service procedure, required documents and apply steps.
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
        <span className="font-bold text-foreground">Government Services</span>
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
              placeholder="Search for a service (e.g., Income Certificate, Community Certificate, Driving Licence, Patta, etc.)"
              className="w-full pl-9 pr-3 py-2 bg-secondary border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary focus:bg-card"
            />
          </div>
          <button
            onClick={() => showToast(`Showing results for "${searchQuery || 'all services'}"`) }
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
            onClick={() => onNavigate('services')}
            className="px-3 py-1.5 rounded-xl border border-primary/25 hover:border-primary/50 bg-primary/10 text-primary text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Service Directory</span>
          </button>
          <button
            onClick={() => onNavigate('my-applications')}
            className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 bg-card text-foreground text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
            <span>Check Status</span>
          </button>
          <button
            onClick={() => onNavigate('document-checklist')}
            className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 bg-card text-foreground text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-primary" />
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
            <div className="text-lg font-extrabold text-foreground leading-tight">356</div>
            <p className="text-[10px] text-muted-foreground font-medium">Total Services</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">278</div>
            <p className="text-[10px] text-muted-foreground font-medium">Online Services</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">42</div>
            <p className="text-[10px] text-muted-foreground font-medium">In-Person Services</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">22</div>
            <p className="text-[10px] text-muted-foreground font-medium">Integrated Services</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">128</div>
            <p className="text-[10px] text-muted-foreground font-medium">Frequently Used</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-warning" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">4.8/5</div>
            <p className="text-[10px] text-muted-foreground font-medium">Citizen Satisfaction</p>
          </div>
        </div>
      </div>

      {/* 5. Explore Government Services by Category (10 categories in 5x2 grid) */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <h3 className="font-extrabold text-sm text-foreground">Explore Government Services by Category</h3>
          </div>
          <button
            onClick={() => setSelectedCategory(null)}
            className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { id: 'revenue', label: 'Revenue & Certificates', icon: <FileText className="w-4 h-4 text-primary" />, bg: 'bg-primary/5 border-primary/25 text-primary' },
            { id: 'identity', label: 'Identity & Civil Services', icon: <Users className="w-4 h-4 text-primary" />, bg: 'bg-info/5 border-info/25 text-info' },
            { id: 'transport', label: 'Transport & Vehicle Services', icon: <Car className="w-4 h-4 text-success" />, bg: 'bg-success/5 border-success/25 text-success' },
            { id: 'land', label: 'Land & Property Services', icon: <MapPin className="w-4 h-4 text-warning" />, bg: 'bg-warning/5 border-warning/25 text-warning' },
            { id: 'business', label: 'Business & Licences', icon: <Building2 className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/5 border-destructive/25 text-destructive' },
            { id: 'education', label: 'Education Services', icon: <Award className="w-4 h-4 text-info" />, bg: 'bg-info/5 border-info/25 text-info' },
            { id: 'health', label: 'Health & Medical Services', icon: <Zap className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/5 border-destructive/25 text-destructive' },
            { id: 'agriculture', label: 'Agriculture & Farmer Services', icon: <FileCheck className="w-4 h-4 text-success" />, bg: 'bg-success/5 border-success/25 text-success' },
            { id: 'welfare', label: 'Social Welfare Services', icon: <Users className="w-4 h-4 text-primary" />, bg: 'bg-primary/5 border-primary/25 text-primary' },
            { id: 'utility', label: 'Utility & Civic Services', icon: <Clock className="w-4 h-4 text-info" />, bg: 'bg-info/5 border-info/25 text-info' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
              className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                selectedCategory === cat.id ? 'ring-2 ring-primary shadow-xs' : 'hover:shadow-2xs'
              } ${cat.bg}`}
            >
              <div className="w-8 h-8 rounded-lg bg-card shadow-2xs flex items-center justify-center shrink-0">
                {cat.icon}
              </div>
              <span className="text-xs font-bold leading-tight text-left">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 6. 3-Column Split: Filter on Left, Center Services List, Right Apply Guide & Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Filter Services (lg:col-span-3) */}
        <div className="lg:col-span-3 bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary" />
              <h4 className="font-extrabold text-sm text-foreground">Filter Services</h4>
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
                { label: 'Revenue Department (68)' },
                { label: 'Transport Department (26)' },
                { label: 'Rural Development (18)' },
                { label: 'Social Welfare (22)' },
                { label: 'Agriculture (16)' }
              ].map((item, idx) => (
                <label key={idx} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                  <input type="checkbox" className="rounded text-primary focus:ring-primary" />
                  <span>{item.label}</span>
                </label>
              ))}
              <button className="text-primary font-bold hover:underline pt-1 text-[11px] block">
                + Show More
              </button>
            </div>
          </div>

          {['Service Type', 'Mode of Application', 'Service Fee', 'Processing Time'].map((sec, idx) => (
            <div key={idx} className="border-t border-border pt-2.5">
              <button onClick={() => setOpenFilters(prev => ({ ...prev, [sec]: !prev[sec] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
                <span>{sec}</span>
                <span className="text-muted-foreground font-mono">{openFilters[sec] ? '▲' : '▼'}</span>
              </button>
              {openFilters[sec] && (
                <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                  {(sec === 'Service Type' ? ['Certificates (68)', 'Licences & Permits (42)', 'Subsidies & Schemes (36)', 'Utility Services (22)', 'Other (12)']
                    : sec === 'Mode of Application' ? ['Online Only (218)', 'Online + Offline (60)', 'Offline Only (42)', 'e-Sevai Centre (36)']
                    : sec === 'Service Fee' ? ['Free (196)', '₹0 – ₹100 (62)', '₹100 – ₹500 (58)', '₹500+ (40)']
                    : ['1 – 3 Days (56)', '3 – 7 Days (118)', '7 – 15 Days (142)', '15+ Days (40)']
                  ).map((item, i) => (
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

        {/* CENTER COLUMN: All Government Services (356) (lg:col-span-6) */}
        <div className="lg:col-span-6 bg-card rounded-2xl border border-border p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              <h3 className="font-extrabold text-base text-foreground">All Government Services (356)</h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-secondary border border-border text-foreground font-bold px-2.5 py-1 rounded-xl text-xs outline-hidden"
              >
                <option value="Popularity">Popularity</option>
                <option value="Processing Time">Processing Time</option>
                <option value="Department">Department</option>
              </select>
            </div>
          </div>

          {/* 4 Cards */}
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
                    <p className="text-xs text-muted-foreground mt-1">To certify the annual income of an individual / family.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('income')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.income ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Revenue Department</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ Usually 7 – 15 days</span>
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
                    <p className="text-[11px] text-muted-foreground font-medium">சமூகச் சான்றிதழ்</p>
                    <p className="text-xs text-muted-foreground mt-1">To certify the community (caste) of an individual.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('community')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.community ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Revenue Department</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ Usually 7 – 15 days</span>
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

            {/* 3. Driving Licence (DL) */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">Driving Licence (DL)</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">ஓட்டுநர் உரிமம்</p>
                    <p className="text-xs text-muted-foreground mt-1">Issue / Renew / Duplicate of Driving Licence.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('dl')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.dl ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Transport Department</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ Usually 3 – 7 days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: As per rules</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('Driving Licence') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'Driving Licence' }) : onNavigate('apply')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 hover:shadow-glow text-primary-foreground text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-[0.97]"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Patta (Land Ownership) */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">Patta (Land Ownership)</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">பட்டா (நில உரிமைச் சான்று)</p>
                    <p className="text-xs text-muted-foreground mt-1">To obtain Patta / update land ownership records.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('patta')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.patta ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Revenue Department</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ Usually 15 – 30 days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: As per rules</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('Patta Transfer') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'Patta Transfer' }) : onNavigate('apply')}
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
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} – {Math.min(currentPage * itemsPerPage, 356)} of 356 services</span>
            <div className="flex items-center gap-1 font-bold">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(5, totalSvcPages) }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setCurrentPage(p)} className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center ${currentPage === p ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{p}</button>
              ))}
              {totalSvcPages > 5 && <span className="px-1 text-muted-foreground">...</span>}
              {totalSvcPages > 5 && <button onClick={() => setCurrentPage(totalSvcPages)} className={`px-2 h-7 rounded-lg font-bold ${currentPage === totalSvcPages ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{totalSvcPages}</button>}
              <button onClick={() => setCurrentPage(p => Math.min(totalSvcPages, p + 1))} disabled={currentPage === totalSvcPages} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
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

        {/* RIGHT COLUMN: Apply & Track Easily + My Recent Services + Service Statistics */}
        <div className="lg:col-span-3 space-y-4">
          {/* Apply & Track Easily */}
          <div className="bg-card rounded-2xl border border-primary/25 p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <h4 className="font-extrabold text-sm text-foreground">Apply & Track Easily</h4>
            </div>

            <div className="space-y-2 text-xs">
              {[
                'Choose a service',
                'Check eligibility & documents',
                'Apply online or at e-Sevai',
                'Track application status',
                'Get updates & download certificate'
              ].map((step, idx) => (
                <div key={idx} className="flex items-center gap-2 text-foreground">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                  <span className="font-medium">{step}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigate('apply')}
              className="w-full py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
            >
              <span>Apply for a Service</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* My Recent Services */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h4 className="font-extrabold text-xs text-foreground">My Recent Services</h4>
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
                  <Car className="w-4 h-4 text-primary" />
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Driving Licence (Renewal)</h5>
                    <p className="text-[10px] text-muted-foreground">App No: TNDL25009345</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                  Under Review
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-warning" />
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Community Certificate</h5>
                    <p className="text-[10px] text-muted-foreground">App No: TNCC25010721</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-warning/15 text-warning">
                  Documents Required
                </span>
              </div>
            </div>
          </div>

          {/* Service Statistics Mini Card */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-2">
            <h4 className="font-extrabold text-xs text-foreground">Service Statistics</h4>
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="p-2 rounded-xl bg-primary/10">
                <div className="font-extrabold text-sm text-primary">356</div>
                <p className="text-[10px] text-muted-foreground font-medium">Total Services</p>
              </div>
              <div className="p-2 rounded-xl bg-success/10">
                <div className="font-extrabold text-sm text-success">278</div>
                <p className="text-[10px] text-muted-foreground font-medium">Online</p>
              </div>
              <div className="p-2 rounded-xl bg-warning/10">
                <div className="font-extrabold text-sm text-warning">4.8/5</div>
                <p className="text-[10px] text-muted-foreground font-medium">Rating</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {actionToast && (
        <div className="fixed bottom-6 right-6 z-50 glass glass-sheen text-foreground px-5 py-3 rounded-xl shadow-[var(--shadow-lg)] text-xs font-semibold flex items-center gap-2 animate-scale-in">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
          <span>{actionToast}</span>
          <button onClick={() => setActionToast(null)} className="ml-2 text-white/60 hover:text-white">✕</button>
        </div>
      )}
    </div>
  );
};
