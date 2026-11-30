import React, { useState } from 'react';
import { 
  Search, Mic, Calendar, Settings, Download, Bell, 
  Clock, CheckCircle2, ChevronRight, ChevronLeft, ArrowRight,
  Car, FileText, Store, Home as HomeIcon, MoreVertical,
  Home, ExternalLink, ShieldAlert, PlusCircle, Check
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';

interface CitizenRenewalsPageProps {
  isTamil: boolean;
  onNavigate: (page: any) => void;
  onOpenAIAssistant: () => void;
  onStartRenewalWizard?: (title: string) => void;
}

export const CitizenRenewalsPage: React.FC<CitizenRenewalsPageProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onStartRenewalWizard
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'due' | 'due_soon' | 'upcoming' | 'valid'>('all');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [appAlerts, setAppAlerts] = useState(true);
  const [earlyDays, setEarlyDays] = useState('30 Days');
  const [showAddModal, setShowAddModal] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [actionToast, setActionToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 3500); };
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const toggleCheck = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const records = [
    {
      id: 'rec-1',
      title: 'Driving Licence (DL)',
      titleTa: 'ஓட்டுநர் உரிமம் (DL)',
      dept: 'Transport Department',
      deptTa: 'போக்குவரத்துத் துறை',
      number: 'TN25DL5009345',
      validTill: '15 Nov 2026',
      daysLeft: 12,
      status: 'Renewal Due',
      statusType: 'due',
      iconType: 'car_purple'
    },
    {
      id: 'rec-2',
      title: 'Vehicle Registration (RC)',
      titleTa: 'வாகனப் பதிவு (RC)',
      dept: 'Transport Department',
      deptTa: 'போக்குவரத்துத் துறை',
      number: 'TN25RC5087342',
      validTill: '28 Nov 2026',
      daysLeft: 25,
      status: 'Due Soon',
      statusType: 'due_soon',
      iconType: 'car_orange'
    },
    {
      id: 'rec-3',
      title: 'Community Certificate',
      titleTa: 'சமூகச் சான்றிதழ்',
      dept: 'Revenue Department',
      deptTa: 'வருவாய்த் துறை',
      number: 'TNCC25010721',
      validTill: '10 Dec 2026',
      daysLeft: 37,
      status: 'Due Soon',
      statusType: 'due_soon',
      iconType: 'doc_blue'
    },
    {
      id: 'rec-4',
      title: 'Income Certificate',
      titleTa: 'வருமானச் சான்றிதழ்',
      dept: 'Revenue Department',
      deptTa: 'வருவாய்த் துறை',
      number: 'TNIC25011839',
      validTill: '05 Jan 2027',
      daysLeft: 63,
      status: 'Upcoming',
      statusType: 'upcoming',
      iconType: 'id_blue'
    },
    {
      id: 'rec-5',
      title: 'Trade Licence',
      titleTa: 'வணிக உரிமம்',
      dept: 'Municipal Administration',
      deptTa: 'நகராட்சி நிர்வாகம்',
      number: 'TNLB25007621',
      validTill: '20 Feb 2027',
      daysLeft: 109,
      status: 'Upcoming',
      statusType: 'valid',
      iconType: 'store_orange'
    }
  ];

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.dept.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeTab === 'due') return r.statusType === 'due';
    if (activeTab === 'due_soon') return r.statusType === 'due_soon';
    if (activeTab === 'upcoming') return r.statusType === 'upcoming';
    if (activeTab === 'valid') return r.daysLeft > 90;
    return true;
  });

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage) || 1;
  const paginatedRecords = filteredRecords.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getRecordIcon = (iconType: string) => {
    switch (iconType) {
      case 'car_purple':
        return <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center shrink-0"><Car className="w-5 h-5" /></div>;
      case 'car_orange':
        return <div className="w-10 h-10 rounded-xl bg-warning/12 text-warning border border-warning/25 flex items-center justify-center shrink-0"><Car className="w-5 h-5" /></div>;
      case 'doc_blue':
        return <div className="w-10 h-10 rounded-xl bg-primary/12 text-primary border border-info/25 flex items-center justify-center shrink-0"><FileText className="w-5 h-5" /></div>;
      case 'id_blue':
        return <div className="w-10 h-10 rounded-xl bg-info/10 text-info border border-info/25 flex items-center justify-center shrink-0"><FileText className="w-5 h-5" /></div>;
      case 'store_orange':
        return <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-700 border border-orange-200 flex items-center justify-center shrink-0"><Store className="w-5 h-5" /></div>;
      default:
        return <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0"><FileText className="w-5 h-5" /></div>;
    }
  };

  const getDaysLeftBadge = (days: number) => {
    if (days <= 15) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-destructive/10 text-destructive border border-destructive/25 inline-flex items-center gap-1">
          <Calendar className="w-3 h-3 text-destructive" />
          <span>{days} Days</span>
        </span>
      );
    }
    if (days <= 60) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-warning/12 text-warning border border-warning/25 inline-flex items-center gap-1">
          <Calendar className="w-3 h-3 text-warning" />
          <span>{days} Days</span>
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-primary/12 text-primary border border-info/25 inline-flex items-center gap-1">
        <Calendar className="w-3 h-3 text-primary" />
        <span>{days} Days</span>
      </span>
    );
  };

  const STATUS_VARIANT: Record<string, React.ComponentProps<typeof Badge>['variant']> = {
    'Renewal Due': 'destructive',
    'Due Soon': 'warning',
    'Upcoming': 'info',
  };

  const getStatusBadge = (status: string) => (
    <Badge variant={STATUS_VARIANT[status] ?? 'success'} className="px-2.5 py-1 text-xs">
      {status}
    </Badge>
  );

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. HERO BLUE PANORAMA BANNER (Tamil Nadu Landmarks + Mascot)             */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden shadow-sm bg-gradient-to-r from-[oklch(0.22_0.06_282)] via-[color-mix(in_oklab,var(--primary)_62%,oklch(0.2_0.05_280))] to-[var(--primary)] text-white min-h-[145px] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div 
          className="absolute inset-0 opacity-25 mix-blend-luminosity bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${heroBgImg})` }}
        />
        <div className="absolute inset-0 bg-radial from-transparent via-transparent to-black/30 pointer-events-none" />

        {/* Left: Title & Subtitle */}
        <div className="relative z-10 max-w-2xl space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {isTamil ? 'புதுப்பித்தல் & நினைவூட்டல்' : 'Renewal & Reminders'}
            </h1>
            <span className="text-2xl">🗓️</span>
          </div>
          <p className="text-xs sm:text-sm text-white/70 font-medium leading-relaxed">
            {isTamil 
              ? 'உங்கள் அரசு ஆவணங்கள், உரிமங்கள் மற்றும் அனுமதிகளை புதுப்பித்த நிலையில் வைத்திருக்கவும். சரியான நேரத்தில் நினைவூட்டல்கள் மற்றும் ஒரே கிளிக்கில் புதுப்பித்தல்.'
              : 'Keep your government documents, licences and permits up to date. Get timely reminders, renewal alerts and one-click renewal services.'}
          </p>
        </div>

        {/* Right: Floating White "Ask GovAI" Card */}
        <div className="relative z-10 bg-card/95 backdrop-blur-md rounded-2xl p-4 text-foreground shadow-xl border border-white/60 w-full sm:w-80 shrink-0 flex flex-col justify-between">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden bg-primary/10 border-2 border-primary/30 shrink-0">
              <img src={botMascotImg} alt="GovAI Bot Mascot" className="w-full h-full object-cover" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-foreground">Ask GovAI</h4>
              <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">
                Get reminder alerts, renewal steps and required documents instantly.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenAIAssistant}
            className="mt-3 w-full py-1.5 px-3 bg-primary hover:brightness-110 text-primary-foreground rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 shadow-[var(--shadow-sm)] cursor-pointer"
          >
            <span>Ask a Question</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. BREADCRUMB                                                             */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
        <button onClick={() => onNavigate('dashboard')} className="hover:text-primary flex items-center gap-1">
          <Home className="w-3.5 h-3.5 text-primary" />
        </button>
        <span className="text-muted-foreground">|</span>
        <button onClick={() => onNavigate('dashboard')} className="hover:text-primary">Citizen Portal</button>
        <ChevronRight className="w-3 h-3 text-muted-foreground" />
        <span className="font-bold text-foreground">Renewal & Reminders</span>
      </div>

      {/* ========================================================================= */}
      {/* 3. SEARCH & ACTION BUTTONS BAR                                            */}
      {/* ========================================================================= */}
      <div className="bg-card rounded-2xl border border-border p-2.5 shadow-[var(--shadow-xs)] flex flex-wrap lg:flex-nowrap items-center gap-2.5">
        <div className="flex-1 flex items-center gap-2 bg-secondary border border-border rounded-xl px-3 py-1.5 focus-within:border-primary focus-within:bg-card transition-all">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your documents, licences or services (e.g., Driving Licence, RC, Community Certificate...)"
            className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-hidden font-medium"
          />
        </div>

        <button
          onClick={() => showToast(`${filteredRecords.length} records found`)}
          className="px-4 py-2 bg-primary hover:brightness-110 text-primary-foreground rounded-xl text-xs font-bold shadow-[var(--shadow-sm)] shrink-0 cursor-pointer"
        >
          Search
        </button>

        <button
          onClick={onOpenAIAssistant}
          className="w-9 h-9 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/10 text-primary flex items-center justify-center shrink-0 cursor-pointer"
          title="Voice Search"
        >
          <Mic className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-border text-muted-foreground hover:bg-secondary flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-primary" />
            <span>Add Reminder</span>
          </button>

          <button
            onClick={() => showToast('Reminder preferences configured to daily digest')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-border text-muted-foreground hover:bg-secondary flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-primary" />
            <span>Reminder Settings</span>
          </button>

          <button
            onClick={() => {
              const lines = records.map(r => `${r.title} | ${r.number} | Valid Till: ${r.validTill} | ${r.status}`).join('\n');
              const content = `RENEWAL SCHEDULE - Tamil Nadu Government\n${'='.repeat(50)}\n\n${lines}\n\nGenerated by GovAI Nexus`;
              const blob = new Blob([content], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'renewal_schedule.txt';
              a.click();
              URL.revokeObjectURL(url);
              showToast('Renewal schedule downloaded');
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-border text-muted-foreground hover:bg-secondary flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-primary" />
            <span>Download List</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. 5-METRIC RIBBON                                                        */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">12</div>
            <div className="text-[11px] text-muted-foreground font-medium">Total Records</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">3</div>
            <div className="text-[11px] text-muted-foreground font-medium">Renewal Due (≤ 30 Days)</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/12 text-warning flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">4</div>
            <div className="text-[11px] text-muted-foreground font-medium">Due Soon (31 – 60 Days)</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/12 text-primary flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">2</div>
            <div className="text-[11px] text-muted-foreground font-medium">Upcoming (61 – 90 Days)</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">3</div>
            <div className="text-[11px] text-muted-foreground font-medium">Valid (&gt; 90 Days)</div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. FILTER TABS STRIP                                                      */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
        <button
          onClick={() => { setActiveTab('all'); setCurrentPage(1); }}
          className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          All Records (12)
        </button>

        <button
          onClick={() => { setActiveTab('due'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'due'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-destructive" />
          <span>Renewal Due (3)</span>
        </button>

        <button
          onClick={() => { setActiveTab('due_soon'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'due_soon'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-warning" />
          <span>Due Soon (4)</span>
        </button>

        <button
          onClick={() => { setActiveTab('upcoming'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'upcoming'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 text-primary" />
          <span>Upcoming (2)</span>
        </button>

        <button
          onClick={() => { setActiveTab('valid'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'valid'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-success" />
          <span>Valid (3)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 6. MAIN CONTENT SPLIT (Left: Table/List, Right: Calendar & Settings)       */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT / CENTER (lg:col-span-8): Documents & Licences List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-foreground">📄 My Documents & Licences (12)</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Sort by:</span>
              <select className="bg-card border border-border rounded-lg px-2.5 py-1 text-xs font-medium text-foreground">
                <option>Renewal Date (Nearest)</option>
                <option>Days Left (Ascending)</option>
                <option>Document Name</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-[var(--shadow-xs)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-secondary border-b border-border text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3.5 w-8">
                      <input type="checkbox" className="rounded text-primary" />
                    </th>
                    <th className="p-3.5">Document / Service</th>
                    <th className="p-3.5">Number / Reference</th>
                    <th className="p-3.5">Valid Till</th>
                    <th className="p-3.5">Days Left</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-secondary/70 transition-colors">
                      <td className="p-3.5">
                        <input 
                          type="checkbox" 
                          checked={!!checkedItems[r.id]} 
                          onChange={() => toggleCheck(r.id)} 
                          className="rounded text-primary cursor-pointer"
                        />
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          {getRecordIcon(r.iconType)}
                          <div>
                            <div className="font-extrabold text-foreground text-xs">
                              {isTamil ? r.titleTa : r.title}
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              {isTamil ? r.deptTa : r.dept}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 font-mono font-semibold text-muted-foreground whitespace-nowrap">
                        {r.number}
                      </td>
                      <td className="p-3.5 text-muted-foreground whitespace-nowrap">
                        {r.validTill}
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        {getDaysLeftBadge(r.daysLeft)}
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        {getStatusBadge(r.status)}
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {r.status === 'Renewal Due' || r.status === 'Due Soon' ? (
                            <button
                              onClick={() => {
                                if (onStartRenewalWizard) {
                                  onStartRenewalWizard(r.title);
                                } else {
                                  onNavigate('apply');
                                }
                              }}
                              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-primary hover:brightness-110 text-primary-foreground flex items-center gap-1 shadow-[var(--shadow-sm)] cursor-pointer"
                            >
                              <span>Renew Now</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => showToast(`Showing validity and lifecycle records for ${r.number}`)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-border text-primary hover:bg-primary/10 flex items-center gap-1 cursor-pointer"
                            >
                              <span>View Details</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button 
                            onClick={() => showToast(`Custom snooze reminder set for ${r.title}`)}
                            className="w-7 h-7 rounded-lg hover:bg-secondary hover:text-primary flex items-center justify-center transition-colors cursor-pointer text-muted-foreground"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 bg-card p-3.5 rounded-2xl border border-border text-xs text-muted-foreground">
            <span>Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredRecords.length)} – {Math.min(currentPage * itemsPerPage, filteredRecords.length)} of {filteredRecords.length} records</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-7 h-7 rounded-lg border border-border flex items-center justify-center hover:bg-secondary disabled:opacity-40"><ChevronLeft className="w-3.5 h-3.5" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setCurrentPage(p)} className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center ${p === currentPage ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-secondary'}`}>{p}</button>
              ))}
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-7 h-7 rounded-lg border border-border flex items-center justify-center hover:bg-secondary disabled:opacity-40"><ChevronRight className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Show</span>
              <select value={itemsPerPage} onChange={e => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="border border-border rounded-lg px-2 py-0.5 text-xs bg-card">
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
              </select>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR (lg:col-span-4): Upcoming Renewals + Calendar + Settings */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: Upcoming Renewals */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary">
                <Calendar className="w-4 h-4" />
                <h3 className="font-extrabold text-sm text-foreground">Upcoming Renewals</h3>
              </div>
              <button 
                onClick={() => { setActiveTab('due'); setCurrentPage(1); }}
                className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl border border-border bg-secondary flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold text-foreground">Driving Licence (DL)</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-destructive/10 text-destructive">
                  Due in 12 Days
                </span>
              </div>

              <div className="p-2.5 rounded-xl border border-border bg-secondary flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-warning" />
                  <span className="text-xs font-bold text-foreground">Vehicle Registration (RC)</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-warning/12 text-warning">
                  Due in 25 Days
                </span>
              </div>

              <div className="p-2.5 rounded-xl border border-border bg-secondary flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold text-foreground">Community Certificate</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-warning/12 text-warning">
                  Due in 37 Days
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Reminder Calendar */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary">
                <Calendar className="w-4 h-4" />
                <h3 className="font-extrabold text-sm text-foreground">Reminder Calendar</h3>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-foreground px-1">
              <button className="text-muted-foreground hover:text-muted-foreground">&lt;</button>
              <span>November 2026</span>
              <button className="text-muted-foreground hover:text-muted-foreground">&gt;</button>
            </div>

            {/* Calendar Grid */}
            <div className="text-center text-[10px]">
              <div className="grid grid-cols-7 gap-1 font-bold text-muted-foreground pb-1 border-b border-border">
                <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
              </div>
              <div className="grid grid-cols-7 gap-1 pt-2 font-medium text-muted-foreground">
                <span className="text-muted-foreground">1</span>
                <span className="text-muted-foreground">2</span>
                <span className="text-muted-foreground">3</span>
                <span className="text-muted-foreground">4</span>
                <span className="text-muted-foreground">5</span>
                <span className="text-muted-foreground">6</span>
                <span className="text-muted-foreground">7</span>

                <span>8</span><span>9</span><span>10</span><span>11</span><span>12</span><span>13</span><span>14</span>
                <span className="w-6 h-6 mx-auto rounded-full bg-destructive text-destructive-foreground font-bold flex items-center justify-center">15</span>
                <span>16</span><span>17</span><span>18</span><span>19</span><span>20</span><span>21</span>
                <span>22</span><span>23</span><span>24</span>
                <span className="w-6 h-6 mx-auto rounded-full bg-warning text-warning-foreground font-bold flex items-center justify-center">25</span>
                <span>26</span><span>27</span>
                <span className="w-6 h-6 mx-auto rounded-full bg-warning text-warning-foreground font-bold flex items-center justify-center">28</span>
                <span>29</span><span>30</span>
              </div>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border text-[10px] text-muted-foreground font-medium">
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-destructive" /><span>Renewal Due</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-warning" /><span>Due Soon</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary" /><span>Upcoming</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary" /><span>Other Reminder</span></div>
            </div>
          </div>

          {/* Card 3: Reminder Settings */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <Settings className="w-4 h-4" />
              <h3 className="font-extrabold text-sm text-foreground">Reminder Settings</h3>
            </div>
            
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-muted-foreground">Email Reminders</span>
                <button
                  type="button"
                  onClick={() => setEmailAlerts(!emailAlerts)}
                  className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    emailAlerts ? 'bg-primary' : 'bg-muted-foreground/30'
                  }`}
                >
                  <div className={`bg-card w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    emailAlerts ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-bold text-muted-foreground">SMS Reminders</span>
                <button
                  type="button"
                  onClick={() => setSmsAlerts(!smsAlerts)}
                  className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    smsAlerts ? 'bg-primary' : 'bg-muted-foreground/30'
                  }`}
                >
                  <div className={`bg-card w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    smsAlerts ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-bold text-muted-foreground">App Notifications</span>
                <button
                  type="button"
                  onClick={() => setAppAlerts(!appAlerts)}
                  className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    appAlerts ? 'bg-primary' : 'bg-muted-foreground/30'
                  }`}
                >
                  <div className={`bg-card w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    appAlerts ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-bold text-muted-foreground">Early Reminder (Days)</span>
                <select 
                  value={earlyDays}
                  onChange={(e) => setEarlyDays(e.target.value)}
                  className="bg-card border border-border rounded-lg px-2.5 py-1 text-xs font-bold text-foreground"
                >
                  <option>15 Days</option>
                  <option>30 Days</option>
                  <option>60 Days</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {actionToast && (
        <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-[100] glass glass-sheen rounded-xl px-4 py-3 text-xs font-semibold text-foreground shadow-[var(--shadow-lg)] flex items-center gap-2.5 animate-slide-in-right max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
          <span>{actionToast}</span>
          <button onClick={() => setActionToast(null)} aria-label="Dismiss notification" className="ml-1 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground">✕</button>
        </div>
      )}

      {/* Add Custom Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-border">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-base font-bold text-foreground">Add Government Service Reminder</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-secondary hover:bg-muted flex items-center justify-center text-muted-foreground font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-muted-foreground block mb-1">Service / Licence Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Passport, Gun Licence, Property Tax"
                  className="w-full p-2.5 border border-border rounded-xl bg-card"
                />
              </div>
              <div>
                <label className="font-bold text-muted-foreground block mb-1">Expiry / Renewal Deadline</label>
                <input 
                  type="date" 
                  defaultValue="2026-12-31"
                  className="w-full p-2.5 border border-border rounded-xl bg-card"
                />
              </div>
              <div>
                <label className="font-bold text-muted-foreground block mb-1">Department</label>
                <select className="w-full p-2.5 border border-border rounded-xl bg-card">
                  <option>Transport Department</option>
                  <option>Revenue Department</option>
                  <option>Municipal Administration</option>
                  <option>Civil Supplies & Consumer Protection</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-secondary hover:bg-muted rounded-xl text-xs font-bold text-muted-foreground"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  showToast('Custom statutory alert scheduled! Synchronized with SMS gateway.');
                }}
                className="px-4 py-2 bg-primary hover:brightness-110 rounded-xl text-xs font-bold text-primary-foreground"
              >
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
