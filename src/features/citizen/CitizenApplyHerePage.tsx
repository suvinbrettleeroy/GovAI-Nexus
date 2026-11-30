import React, { useState } from 'react';
import { 
  Search, Mic, Sparkles, CheckCircle2, ChevronRight, ChevronLeft,
  Bookmark, ExternalLink, ArrowRight, Filter, Home as HomeIcon,
  FileText, Users, Car, Home, Monitor, Clock, Star,
  Award, FileCheck, Building2, Store, HeartPulse, GraduationCap,
  Sprout, Briefcase, Layers, MapPin
} from 'lucide-react';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';

interface CitizenApplyHerePageProps {
  isTamil: boolean;
  onNavigate: (page: any) => void;
  onOpenAIAssistant: () => void;
  onStartWizard: (serviceTitle?: string) => void;
  onOpenChecklistModal?: (title: string) => void;
  onTrackApp?: (appNo: string) => void;
}

export const CitizenApplyHerePage: React.FC<CitizenApplyHerePageProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onStartWizard,
  onOpenChecklistModal,
  onTrackApp
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('Most Popular');
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [trackInput, setTrackInput] = useState('');
  const [trackResult, setTrackResult] = useState<string | null>(null);
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(4);
  const totalApplyPages = Math.ceil(356 / itemsPerPage);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 3500); };

  const toggleBookmark = (id: string) => {
    setBookmarked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackInput.trim()) return;
    setTrackResult(`Application ${trackInput.toUpperCase()} is CURRENTLY UNDER FIELD VERIFICATION with Tahsildar Office. Expected resolution: 2 days.`);
  };

  return (
    <div className="space-y-4">
      {/* 1. Master Hero Banner with Landmarks Panorama */}
      <div className="bg-[linear-gradient(125deg,oklch(0.22_0.06_282)_0%,color-mix(in_oklab,var(--portal-citizen)_55%,oklch(0.2_0.05_280))_58%,var(--portal-citizen)_100%)] rounded-3xl p-5 sm:p-7 relative overflow-hidden text-white shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
          <img
            src={heroBgImg}
            alt="Tamil Nadu Landmarks"
            className="w-full h-full object-cover object-right lg:object-center opacity-35 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.22_0.06_282)]/90 to-transparent w-full lg:w-3/5"></div>
        </div>

        {/* Heading */}
        <div className="relative z-10 space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <span>Apply</span>
            <span className="text-[color-mix(in_oklab,var(--primary)_45%,white)]">Here</span>
            <span className="text-2xl">📝</span>
          </h2>
          <p className="text-xs sm:text-sm text-primary-foreground/70 font-medium leading-relaxed">
            {isTamil
              ? 'அரசு நலத்திட்டங்கள், சேவைகள், சான்றிதழ்கள் மற்றும் உரிமங்களுக்கு ஆன்லைனில் நேரடியாக விண்ணப்பிக்கவும்.'
              : 'Apply online for government schemes, services, certificates, licences and permits from Tamil Nadu and Central Government.'}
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
                Get help to choose the right service, check eligibility and apply online.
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
        <span className="font-bold text-foreground">Apply Here</span>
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
              placeholder="Search service to apply (e.g., Income Certificate, Driving Licence, PM-KISAN...)"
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
            onClick={() => onNavigate('document-checklist')}
            className="px-3 py-1.5 rounded-xl border border-primary/25 hover:border-primary/50 bg-primary/10 text-primary text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-primary" />
            <span>Application Guide</span>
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
            <span>Required Documents</span>
          </button>
        </div>
      </div>

      {/* 4. Metric Cards Strip (5 in a row) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">356</div>
            <p className="text-[10px] text-muted-foreground font-medium">Services Available</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">278</div>
            <p className="text-[10px] text-muted-foreground font-medium">Online Apply</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">42</div>
            <p className="text-[10px] text-muted-foreground font-medium">In-Person Apply</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">7 – 30 <span className="text-xs font-bold text-muted-foreground">Days</span></div>
            <p className="text-[10px] text-muted-foreground font-medium">Avg. Processing Time</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-warning" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">4.8/5</div>
            <p className="text-[10px] text-muted-foreground font-medium">Citizen Rating</p>
          </div>
        </div>
      </div>

      {/* 5. Apply by Category (9 Categories in a Row) */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <h3 className="font-extrabold text-sm text-foreground">Apply by Category</h3>
          </div>
          <button
            onClick={() => setSelectedCategory(null)}
            className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
          {[
            { id: 'certs', label: 'Certificates', icon: <FileText className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/5 border-destructive/25 text-destructive' },
            { id: 'lics', label: 'Licences & Permits', icon: <Car className="w-4 h-4 text-info" />, bg: 'bg-info/5 border-info/25 text-info' },
            { id: 'land', label: 'Land & Property Services', icon: <Home className="w-4 h-4 text-warning" />, bg: 'bg-warning/5 border-warning/25 text-warning' },
            { id: 'welfare', label: 'Social Welfare Services', icon: <Users className="w-4 h-4 text-primary" />, bg: 'bg-primary/5 border-primary/25 text-primary' },
            { id: 'edu', label: 'Education Services', icon: <GraduationCap className="w-4 h-4 text-primary" />, bg: 'bg-info/5 border-info/25 text-info' },
            { id: 'health', label: 'Health & Medical', icon: <HeartPulse className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/5 border-destructive/25 text-destructive' },
            { id: 'agri', label: 'Agriculture & Farmer Services', icon: <Sprout className="w-4 h-4 text-success" />, bg: 'bg-success/5 border-success/25 text-success' },
            { id: 'biz', label: 'Business & Trade', icon: <Store className="w-4 h-4 text-warning" />, bg: 'bg-warning/5 border-warning/25 text-warning' },
            { id: 'other', label: 'Other Services', icon: <Layers className="w-4 h-4 text-foreground" />, bg: 'bg-secondary border-border text-foreground' },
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

          {/* Application Mode */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-foreground py-1">
              <span>Application Mode</span>
              <span className="text-muted-foreground font-mono">▲</span>
            </div>
            <div className="space-y-1.5 pl-1 text-foreground">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-primary" />
                <span className="font-semibold text-foreground">Online (278)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>In-Person / Offline (42)</span>
              </label>
            </div>
          </div>

          {['Department', 'Service Type'].map((sec, idx) => (
            <div key={idx} className="border-t border-border pt-2.5">
              <button onClick={() => setOpenFilters(prev => ({ ...prev, [sec]: !prev[sec] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
                <span>{sec}</span>
                <span className="text-muted-foreground font-mono">{openFilters[sec] ? '▲' : '▼'}</span>
              </button>
              {openFilters[sec] && (
                <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                  {(sec === 'Department' ? ['Revenue Department (68)', 'Transport Department (26)', 'Rural Development (18)', 'Social Welfare (22)', 'Agriculture (16)', 'Other (206)']
                    : ['Certificates (68)', 'Licences & Permits (42)', 'Subsidies & Schemes (36)', 'Utility Services (22)', 'Other (188)']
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

          {/* Processing Time */}
          <div className="border-t border-border pt-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-foreground py-1">
              <span>Processing Time</span>
              <span className="text-muted-foreground font-mono">▲</span>
            </div>
            <div className="space-y-1.5 pl-1 text-foreground">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>Within 3 Days (56)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>3 – 7 Days (118)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>7 – 15 Days (142)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>More than 15 Days (40)</span>
              </label>
            </div>
          </div>

          {/* Fee */}
          <div className="border-t border-border pt-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-foreground py-1">
              <span>Fee</span>
              <span className="text-muted-foreground font-mono">▲</span>
            </div>
            <div className="space-y-1.5 pl-1 text-foreground">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>Free (196)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>Paid (160)</span>
              </label>
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: Available Services to Apply (356) (lg:col-span-6) */}
        <div className="lg:col-span-6 bg-card rounded-2xl border border-border p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <h3 className="font-extrabold text-base text-foreground">Available Services to Apply (356)</h3>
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
                    <h4 className="font-extrabold text-sm text-foreground leading-tight">Income Certificate</h4>
                    <p className="text-[11px] text-muted-foreground font-medium">Revenue Department</p>
                    <p className="text-xs text-muted-foreground mt-1">To obtain an income certificate for an individual or family.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('app_income')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.app_income ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1 text-success font-bold">
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Online</span>
                  </span>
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
                    onClick={() => onStartWizard('Income Certificate')}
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
                  <div className="w-11 h-11 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-foreground leading-tight">Community Certificate</h4>
                    <p className="text-[11px] text-muted-foreground font-medium">Revenue Department</p>
                    <p className="text-xs text-muted-foreground mt-1">To obtain a community (caste) certificate.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('app_comm')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.app_comm ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1 text-success font-bold">
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Online</span>
                  </span>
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
                    onClick={() => onStartWizard('Community Certificate')}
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
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-foreground leading-tight">Driving Licence (DL)</h4>
                    <p className="text-[11px] text-muted-foreground font-medium">Transport Department</p>
                    <p className="text-xs text-muted-foreground mt-1">Apply for a new driving licence or renewal.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('app_dl')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.app_dl ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1 text-success font-bold">
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Online</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 7 – 30 Days</span>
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
                    onClick={() => onStartWizard('Driving Licence')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 hover:shadow-glow text-primary-foreground text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-[0.97]"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Patta / Land Ownership */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
                    <Home className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-foreground leading-tight">Patta / Land Ownership</h4>
                    <p className="text-[11px] text-muted-foreground font-medium">Revenue Department</p>
                    <p className="text-xs text-muted-foreground mt-1">To obtain Patta (land ownership) or update records.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('app_patta')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.app_patta ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1 text-success font-bold">
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Online</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 15 – 30 Days</span>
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
                    onClick={() => onStartWizard('Patta Transfer')}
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
              {Array.from({ length: Math.min(5, totalApplyPages) }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setCurrentPage(p)} className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center ${currentPage === p ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{p}</button>
              ))}
              {totalApplyPages > 5 && <span className="px-1 text-muted-foreground">...</span>}
              {totalApplyPages > 5 && <button onClick={() => setCurrentPage(totalApplyPages)} className={`px-2 h-7 rounded-lg font-bold ${currentPage === totalApplyPages ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{totalApplyPages}</button>}
              <button onClick={() => setCurrentPage(p => Math.min(totalApplyPages, p + 1))} disabled={currentPage === totalApplyPages} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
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

        {/* RIGHT COLUMN: Track Application + Application Process + Your Recent Applications */}
        <div className="lg:col-span-3 space-y-4">
          {/* Track Application */}
          <div className="bg-card rounded-2xl border border-primary/25 p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <h4 className="font-extrabold text-sm text-foreground">Track Application</h4>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Enter your Application Number to check status, download certificate and view updates.
            </p>

            <form onSubmit={handleTrackSubmit} className="space-y-2.5">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter Application Number"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  className="w-full pr-8 pl-3 py-2 bg-secondary border border-border rounded-xl text-xs font-semibold text-foreground focus:outline-hidden focus:border-primary"
                />
                <Search className="w-4 h-4 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
              >
                <span>Track Application</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {trackResult && (
              <div className="p-3 bg-primary/10 border border-primary/25 rounded-xl text-[11px] text-primary animate-in fade-in">
                {trackResult}
              </div>
            )}
          </div>

          {/* Application Process */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <h4 className="font-extrabold text-xs text-foreground">Application Process</h4>
            </div>

            {/* 4 Step Process */}
            <div className="flex items-center justify-between text-center py-2 px-1">
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  1
                </div>
                <span className="text-[10px] font-bold text-foreground block">Select</span>
                <span className="text-[9px] text-muted-foreground">Service</span>
              </div>
              <span className="text-muted-foreground font-mono">→</span>
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  2
                </div>
                <span className="text-[10px] font-bold text-foreground block">Check</span>
                <span className="text-[9px] text-muted-foreground">Eligibility</span>
              </div>
              <span className="text-muted-foreground font-mono">→</span>
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  3
                </div>
                <span className="text-[10px] font-bold text-foreground block">Fill</span>
                <span className="text-[9px] text-muted-foreground">Application</span>
              </div>
              <span className="text-muted-foreground font-mono">→</span>
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  4
                </div>
                <span className="text-[10px] font-bold text-foreground block">Submit &</span>
                <span className="text-[9px] text-muted-foreground">Track</span>
              </div>
            </div>
          </div>

          {/* Your Recent Applications */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h4 className="font-extrabold text-xs text-foreground">Your Recent Applications</h4>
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
