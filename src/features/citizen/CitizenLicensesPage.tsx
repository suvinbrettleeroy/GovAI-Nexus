import React, { useState } from 'react';
import { 
  Search, Mic, Sparkles, CheckCircle2, ChevronRight, ChevronLeft,
  Bookmark, ExternalLink, ArrowRight, Filter, Home as HomeIcon,
  CreditCard, FileText, Car, Store, Utensils, Building, Monitor,
  Clock, Users, Star, Plus, RefreshCw, ListOrdered, Download,
  Edit, Calendar, ShieldCheck
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';

interface CitizenLicensesPageProps {
  isTamil: boolean;
  onNavigate: (page: any) => void;
  onOpenAIAssistant: () => void;
  onOpenApplyModal?: (item: any) => void;
  onOpenChecklistModal?: (title: string) => void;
}

export const CitizenLicensesPage: React.FC<CitizenLicensesPageProps> = ({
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
  const totalLicPages = Math.ceil(124 / itemsPerPage);

  const toggleBookmark = (id: string) => {
    setBookmarked(prev => ({ ...prev, [id]: !prev[id] }));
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
            <span>Licences &</span>
            <span className="text-[color-mix(in_oklab,var(--primary)_45%,white)]">Permits</span>
            <span className="text-2xl">🪪</span>
          </h2>
          <p className="text-xs sm:text-sm text-primary-foreground/70 font-medium leading-relaxed">
            {isTamil
              ? 'வணிகம், தொழில், கட்டிடம், போக்குவரத்து உள்ளிட்ட அனைத்து அரசு உரிமங்கள் மற்றும் அனுமதிகளைப் பெறுங்கள்.'
              : 'Apply, renew and manage business, professional, construction, transport and other licences & permits from Tamil Nadu and Central Government.'}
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
                Get help on licence eligibility, required documents, fees and process.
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
        <span className="font-bold text-foreground">Licences & Permits</span>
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
              placeholder="Search licence or permit (e.g., Driving Licence, Trade Licence, FSSAI, Building Permit...)"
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
            <span>Licence Guide</span>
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
            <CreditCard className="w-3.5 h-3.5 text-primary" />
            <span>Document Checklist</span>
          </button>
        </div>
      </div>

      {/* 4. Metric Cards Strip (6 in a row) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">124</div>
            <p className="text-[10px] text-muted-foreground font-medium">Total Licences & Permits</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">86</div>
            <p className="text-[10px] text-muted-foreground font-medium">Online Application</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">18</div>
            <p className="text-[10px] text-muted-foreground font-medium">In-Person / Department</p>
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

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">25,430</div>
            <p className="text-[10px] text-muted-foreground font-medium">Applications (This Month)</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 fill-warning" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">4.6/5</div>
            <p className="text-[10px] text-muted-foreground font-medium">Citizen Rating</p>
          </div>
        </div>
      </div>

      {/* 5. Browse by Category (7 categories) */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <h3 className="font-extrabold text-sm text-foreground">Browse by Category</h3>
          </div>
          <button
            onClick={() => setSelectedCategory(null)}
            className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {[
            { id: 'business', label: 'Business & Professional', icon: <Store className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/5 border-destructive/25 text-destructive' },
            { id: 'construction', label: 'Construction & Building', icon: <Building className="w-4 h-4 text-info" />, bg: 'bg-info/5 border-info/25 text-info' },
            { id: 'transport', label: 'Transport & Vehicle', icon: <Car className="w-4 h-4 text-success" />, bg: 'bg-success/5 border-success/25 text-success' },
            { id: 'health', label: 'Health & Food Safety', icon: <Utensils className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/5 border-destructive/25 text-destructive' },
            { id: 'env', label: 'Environment & Pollution', icon: <ShieldCheck className="w-4 h-4 text-success" />, bg: 'bg-success/5 border-success/25 text-success' },
            { id: 'agri', label: 'Agriculture & Inputs', icon: <Users className="w-4 h-4 text-primary" />, bg: 'bg-primary/5 border-primary/25 text-primary' },
            { id: 'trade', label: 'Trade & Commercial', icon: <Store className="w-4 h-4 text-warning" />, bg: 'bg-warning/5 border-warning/25 text-warning' },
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
        {/* LEFT COLUMN: Filter Licences & Permits (lg:col-span-3) */}
        <div className="lg:col-span-3 bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary" />
              <h4 className="font-extrabold text-sm text-foreground">Filter Licences & Permits</h4>
            </div>
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-xs font-bold text-primary hover:text-primary cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Issuing Authority */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-foreground py-1">
              <span>Issuing Authority</span>
              <span className="text-muted-foreground font-mono">▲</span>
            </div>
            <div className="space-y-1.5 pl-1 text-foreground">
              {[
                { label: 'Tamil Nadu Government (72)' },
                { label: 'Central Government (28)' },
                { label: 'Local Body (12)' },
                { label: 'Other Authorities (12)' }
              ].map((item, idx) => (
                <label key={idx} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                  <input type="checkbox" className="rounded text-primary focus:ring-primary" />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Licence Type */}
          <div className="border-t border-border pt-2.5">
            <button onClick={() => setOpenFilters(prev => ({ ...prev, 'Licence Type': !prev['Licence Type'] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
              <span>Licence Type</span>
              <span className="text-muted-foreground font-mono">{openFilters['Licence Type'] ? '▲' : '▼'}</span>
            </button>
            {openFilters['Licence Type'] && (
              <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                {['Business & Trade (32)', 'Professional (18)', 'Construction & Building (14)', 'Transport & Vehicle (22)', 'Food & Health (16)', 'Environment (8)', 'Other (14)'].map((item, i) => (
                  <label key={i} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                    <input type="checkbox" className="rounded text-primary focus:ring-primary" />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Department */}
          <div className="border-t border-border pt-2.5">
            <button onClick={() => setOpenFilters(prev => ({ ...prev, 'Department': !prev['Department'] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
              <span>Department</span>
              <span className="text-muted-foreground font-mono">{openFilters['Department'] ? '▲' : '▼'}</span>
            </button>
            {openFilters['Department'] && (
              <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                {['Transport Dept. (22)', 'Municipal Admin (18)', 'Commercial Taxes (14)', 'Town & Country Planning (12)', 'Health & Family Welfare (10)', 'FSSAI / Central (8)', 'Other (40)'].map((item, i) => (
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
                <span className="font-semibold text-foreground">Online (86)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>Offline / Department Visit (38)</span>
              </label>
            </div>
          </div>

          {['Validity Period', 'Fee Range'].map((sec, idx) => (
            <div key={idx} className="border-t border-border pt-2.5">
              <button onClick={() => setOpenFilters(prev => ({ ...prev, [sec]: !prev[sec] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
                <span>{sec}</span>
                <span className="text-muted-foreground font-mono">{openFilters[sec] ? '▲' : '▼'}</span>
              </button>
              {openFilters[sec] && (
                <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                  {(sec === 'Validity Period' ? ['1 Year (28)', '2 Years (18)', '5 Years (22)', '10+ Years (14)', 'Lifetime (42)'] : ['Free (12)', '₹100 – ₹500 (34)', '₹500 – ₹2,000 (28)', '₹2,000 – ₹10,000 (22)', '₹10,000+ (28)']).map((item, i) => (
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

        {/* CENTER COLUMN: All Licences & Permits (124) (lg:col-span-6) */}
        <div className="lg:col-span-6 bg-card rounded-2xl border border-border p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-primary" />
              <h3 className="font-extrabold text-base text-foreground">All Licences & Permits (124)</h3>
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
                <option value="Validity">Validity</option>
              </select>
            </div>
          </div>

          {/* 4 Licence Cards */}
          <div className="space-y-3.5">
            {/* 1. Driving Licence (DL) */}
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
                    <p className="text-xs text-muted-foreground mt-1">Apply for a new driving licence, renewal, duplicate or address change.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('lic_dl')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.lic_dl ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Transport Department</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 7 – 15 Days</span>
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

            {/* 2. Trade Licence */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">Trade Licence</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">தொழில் உரிமம்</p>
                    <p className="text-xs text-muted-foreground mt-1">Licence to run a trade, business or commercial establishment.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('lic_trade')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.lic_trade ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Local Body (Corporation / Municipality / Panchayat)</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 7 – 21 Days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: As per local body rules</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('Trade Licence') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'Trade Licence' }) : onNavigate('apply')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 hover:shadow-glow text-primary-foreground text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-[0.97]"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. FSSAI Licence */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">FSSAI Licence</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">உணவு வணிக உரிமம்</p>
                    <p className="text-xs text-muted-foreground mt-1">Food safety licence for food business operators (manufacturing, storage, sale, etc.).</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('lic_fssai')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.lic_fssai ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ FSSAI (Central Govt.)</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 7 – 30 Days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: As per FSSAI norms</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('FSSAI Licence') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'FSSAI Licence' }) : onNavigate('apply')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 hover:shadow-glow text-primary-foreground text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-[0.97]"
                  >
                    <span>Apply Now</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Building Plan Approval */}
            <div className="p-4 rounded-2xl border border-border bg-card glass-sheen elevate hover:border-primary/40 space-y-3 h-full animate-fade-up">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-sm text-foreground leading-tight">Building Plan Approval</h4>
                      <Badge variant="success">Online</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">கட்டிட திட்ட அனுமதி</p>
                    <p className="text-xs text-muted-foreground mt-1">Approval for construction, renovation or extension of buildings.</p>
                  </div>
                </div>

                <button onClick={() => toggleBookmark('lic_bpa')} className="text-muted-foreground hover:text-primary p-1">
                  <Bookmark className={`w-4 h-4 ${bookmarked.lic_bpa ? 'text-primary fill-primary' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground font-medium">
                  <span className="flex items-center gap-1">🏛️ Local Body / Town & Country Planning</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">⏱️ 15 – 30 Days</span>
                  <span>•</span>
                  <span className="font-bold text-foreground">Fee: As per building area</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenChecklistModal ? onOpenChecklistModal('Building Plan Approval') : onNavigate('document-checklist')}
                    className="px-3 py-1.5 rounded-xl border border-primary/25 text-primary hover:bg-primary/10 hover:border-primary/50 text-xs font-bold transition-all cursor-pointer active:scale-[0.97]"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => onOpenApplyModal ? onOpenApplyModal({ titleEn: 'Building Plan Approval' }) : onNavigate('apply')}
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
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} – {Math.min(currentPage * itemsPerPage, 124)} of 124 licences & permits</span>
            <div className="flex items-center gap-1 font-bold">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(5, totalLicPages) }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setCurrentPage(p)} className={`w-7 h-7 rounded-lg cursor-pointer flex items-center justify-center ${currentPage === p ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{p}</button>
              ))}
              {totalLicPages > 5 && <span className="px-1 text-muted-foreground">...</span>}
              {totalLicPages > 5 && <button onClick={() => setCurrentPage(totalLicPages)} className={`px-2 h-7 rounded-lg cursor-pointer ${currentPage === totalLicPages ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{totalLicPages}</button>}
              <button onClick={() => setCurrentPage(p => Math.min(totalLicPages, p + 1))} disabled={currentPage === totalLicPages} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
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

        {/* RIGHT COLUMN: Quick Actions + My Licence Applications + How to Apply */}
        <div className="lg:col-span-3 space-y-4">
          {/* Quick Actions (6 Tiles in 3x2 Grid) */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <h4 className="font-extrabold text-xs text-foreground">Quick Actions</h4>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <button
                onClick={() => onNavigate('apply')}
                className="p-2.5 rounded-xl border border-primary/25 bg-primary/10/50 hover:bg-primary/15 text-primary flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-bold leading-tight">Apply for New Licence</span>
              </button>

              <button
                onClick={() => onNavigate('renewal-reminders')}
                className="p-2.5 rounded-xl border border-info/25 bg-info/10/50 hover:bg-primary/10 text-info flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-bold leading-tight">Renew Licence</span>
              </button>

              <button
                onClick={() => onNavigate('my-applications')}
                className="p-2.5 rounded-xl border border-success/25 bg-success/10/50 hover:bg-success/15 text-success flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <ListOrdered className="w-4 h-4 text-success" />
                <span className="text-[10px] font-bold leading-tight">Check Status</span>
              </button>

              <button
                onClick={() => onNavigate('documents-vault')}
                className="p-2.5 rounded-xl border border-warning/25 bg-warning/10/50 hover:bg-warning/15 text-warning flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-warning" />
                <span className="text-[10px] font-bold leading-tight">Download Licence</span>
              </button>

              <button
                onClick={() => onNavigate('profile')}
                className="p-2.5 rounded-xl border border-destructive/25 bg-destructive/10/50 hover:bg-destructive/15 text-destructive flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Edit className="w-4 h-4 text-destructive" />
                <span className="text-[10px] font-bold leading-tight">Update Details</span>
              </button>

              <button
                onClick={() => onNavigate('renewal-reminders')}
                className="p-2.5 rounded-xl border border-primary/25 bg-primary/10/50 hover:bg-primary/15 text-primary flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-bold leading-tight">Validity & Renewal</span>
              </button>
            </div>
          </div>

          {/* My Licence Applications */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h4 className="font-extrabold text-xs text-foreground">My Licence Applications</h4>
              <button onClick={() => onNavigate('my-applications')} className="text-[11px] font-bold text-primary hover:underline">
                View All →
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-success" />
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Driving Licence (Renewal)</h5>
                    <p className="text-[10px] text-muted-foreground">App No: TNDL25009345</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success">
                  Approved
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-primary" />
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Trade Licence</h5>
                    <p className="text-[10px] text-muted-foreground">App No: TNLB25007621</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                  Under Review
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-warning" />
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">FSSAI Licence</h5>
                    <p className="text-[10px] text-muted-foreground">App No: FSSAI25004192</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-warning/15 text-warning">
                  Documents Required
                </span>
              </div>
            </div>
          </div>

          {/* How to Apply for a Licence / Permit */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <h4 className="font-extrabold text-xs text-foreground">How to Apply for a Licence / Permit</h4>
            </div>

            {/* 4 Step Process */}
            <div className="flex items-center justify-between text-center py-2 px-1">
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  1
                </div>
                <span className="text-[10px] font-bold text-foreground block">Select</span>
                <span className="text-[9px] text-muted-foreground">Licence</span>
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
                <span className="text-[10px] font-bold text-foreground block">Upload</span>
                <span className="text-[9px] text-muted-foreground">Documents</span>
              </div>
              <span className="text-muted-foreground font-mono">→</span>
              <div>
                <div className="w-7 h-7 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center mx-auto mb-1">
                  4
                </div>
                <span className="text-[10px] font-bold text-foreground block">Apply &</span>
                <span className="text-[9px] text-muted-foreground">Track</span>
              </div>
            </div>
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
