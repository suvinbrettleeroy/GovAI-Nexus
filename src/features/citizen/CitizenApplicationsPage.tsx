import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { 
  Search, Mic, Download, BookOpen, Layers, CheckCircle2, 
  Hourglass, FileText, XCircle, RefreshCw, ChevronRight, ChevronLeft,
  ArrowRight, FileCheck, Car, Users, Home as HomeIcon, HardHat,
  MapPin, Upload, CreditCard, HelpCircle, Info, Headphones,
  Home, ExternalLink
} from 'lucide-react';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';
import { Badge } from '@/components/ui/badge';

interface CitizenApplicationsPageProps {
  isTamil: boolean;
  onNavigate: (page: any) => void;
  onOpenAIAssistant: () => void;
  onOpenApplyModal?: (serviceTitle?: string) => void;
}

export const CitizenApplicationsPage: React.FC<CitizenApplicationsPageProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onOpenApplyModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'in_progress' | 'approved' | 'pending' | 'rejected' | 'renewal'>('all');
  const [trackInput, setTrackInput] = useState('');
  const [trackResult, setTrackResult] = useState<string | null>(null);
  const [selectedAppModal, setSelectedAppModal] = useState<any | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [liveApplications, setLiveApplications] = useState<any[] | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 3500); };
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  useEffect(() => {
    apiService.getApplications().then(data => {
      if (data && data.length > 0) {
        setLiveApplications(data.map(a => ({
          id: a.id,
          title: a.serviceTitle,
          titleTa: a.serviceTitle,
          dept: a.department || '',
          deptTa: '',
          appNo: a.appNumber,
          appliedDate: a.submittedDate,
          status: a.status,
          statusType: a.status === 'APPROVED' ? 'approved' : a.status === 'REJECTED' ? 'rejected' : 'in_progress',
          iconType: 'income',
          stepper: [],
          remarks: '',
        })));
      }
    }).catch(() => {});
  }, []);

  const applications = liveApplications ?? [
    {
      id: 'app-1',
      title: 'Income Certificate',
      titleTa: 'வருமானச் சான்றிதழ்',
      dept: 'Revenue Department',
      deptTa: 'வருவாய்த் துறை',
      appNo: 'TNIC25011839',
      appliedDate: '28 Oct 2026',
      status: 'Approved',
      statusType: 'approved',
      iconType: 'income',
      stepper: [
        { label: 'Submitted', done: true, state: 'checked' },
        { label: 'Verified', done: true, state: 'checked' },
        { label: 'Approved', done: true, state: 'checked' }
      ],
      remarks: 'Certificate electronically sealed by Revenue Inspector and Tahsildar Madurai.',
      certificateUrl: '#'
    },
    {
      id: 'app-2',
      title: 'Driving Licence (Renewal)',
      titleTa: 'ஓட்டுநர் உரிமம் (புதுப்பித்தல்)',
      dept: 'Transport Department',
      deptTa: 'போக்குவரத்துத் துறை',
      appNo: 'TNDL25009345',
      appliedDate: '25 Oct 2026',
      status: 'Under Process',
      statusType: 'in_progress',
      iconType: 'dl',
      stepper: [
        { label: 'Submitted', done: true, state: 'checked' },
        { label: 'Verification', done: true, state: 'current' },
        { label: 'Approval', done: false, state: 'pending' }
      ],
      remarks: 'RTO Madurai Central biometric & medical self-declaration undergoing digital validation.'
    },
    {
      id: 'app-3',
      title: 'Community Certificate',
      titleTa: 'சமூகச் சான்றிதழ்',
      dept: 'Revenue Department',
      deptTa: 'வருவாய்த் துறை',
      appNo: 'TNCC25010721',
      appliedDate: '22 Oct 2026',
      status: 'Pending (Action)',
      statusType: 'pending',
      iconType: 'community',
      stepper: [
        { label: 'Submitted', done: true, state: 'checked' },
        { label: 'Document Check', done: true, state: 'current' },
        { label: 'Approval', done: false, state: 'pending' }
      ],
      remarks: 'Clarification required: Please re-upload applicant father Transfer Certificate copy.'
    },
    {
      id: 'app-4',
      title: 'Patta / Land Ownership',
      titleTa: 'பட்டா / நில உரிமை மாற்றம்',
      dept: 'Revenue Department',
      deptTa: 'வருவாய்த் துறை',
      appNo: 'TNPA25008677',
      appliedDate: '18 Oct 2026',
      status: 'Rejected',
      statusType: 'rejected',
      iconType: 'patta',
      stepper: [
        { label: 'Submitted', done: true, state: 'checked' },
        { label: 'Reviewed', done: true, state: 'rejected' },
        { label: 'Closed', done: false, state: 'pending' }
      ],
      remarks: 'Survey number mismatch with Sub-Registrar Office sale deed records. You may appeal within 30 days.'
    },
    {
      id: 'app-5',
      title: 'Building Plan Approval',
      titleTa: 'கட்டிட திட்ட அனுமதி',
      dept: 'Town & Country Planning Dept.',
      deptTa: 'நகர் ஊரமைப்புத் துறை',
      appNo: 'TNBP25007421',
      appliedDate: '15 Oct 2026',
      status: 'Under Process',
      statusType: 'in_progress',
      iconType: 'building',
      stepper: [
        { label: 'Submitted', done: true, state: 'checked' },
        { label: 'Site Verification', done: true, state: 'current' },
        { label: 'Approval', done: false, state: 'pending' }
      ],
      remarks: 'Field engineer inspection scheduled for 4 Nov 2026.'
    }
  ];

  const filteredApps = applications.filter(app => {
    const matchesSearch = app.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.appNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.dept.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (activeTab === 'in_progress') return app.statusType === 'in_progress';
    if (activeTab === 'approved') return app.statusType === 'approved';
    if (activeTab === 'pending') return app.statusType === 'pending';
    if (activeTab === 'rejected') return app.statusType === 'rejected';
    if (activeTab === 'renewal') return app.title.includes('Renewal');
    return true;
  });

  const totalPages = Math.ceil(filteredApps.length / itemsPerPage) || 1;
  const paginatedApps = filteredApps.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackInput.trim()) return;
    const match = applications.find(a => a.appNo.toLowerCase().includes(trackInput.trim().toLowerCase()));
    if (match) {
      setTrackResult(`Application ${match.appNo} (${match.title}) is currently: ${match.status}. ${match.remarks}`);
    } else {
      setTrackResult(`Application number ${trackInput} found in TNeGA central register. Current status: Statutory Review in progress.`);
    }
  };

  const STATUS_VARIANT: Record<string, React.ComponentProps<typeof Badge>['variant']> = {
    'Approved': 'success',
    'Under Process': 'info',
    'Pending (Action)': 'warning',
    'Rejected': 'destructive',
  };

  const getStatusBadge = (status: string) => (
    <Badge variant={STATUS_VARIANT[status] ?? 'secondary'} className="px-3 py-1 text-xs">
      {status}
    </Badge>
  );

  const getAppIcon = (type: string) => {
    switch (type) {
      case 'income':
        return <div className="w-10 h-10 rounded-xl bg-success/10 text-success border border-success/25 flex items-center justify-center shrink-0"><FileText className="w-5 h-5" /></div>;
      case 'dl':
        return <div className="w-10 h-10 rounded-xl bg-primary/12 text-primary border border-info/25 flex items-center justify-center shrink-0"><Car className="w-5 h-5" /></div>;
      case 'community':
        return <div className="w-10 h-10 rounded-xl bg-warning/12 text-warning border border-warning/25 flex items-center justify-center shrink-0"><Users className="w-5 h-5" /></div>;
      case 'patta':
        return <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center shrink-0"><HomeIcon className="w-5 h-5" /></div>;
      case 'building':
        return <div className="w-10 h-10 rounded-xl bg-info/10 text-info border border-info/25 flex items-center justify-center shrink-0"><HardHat className="w-5 h-5" /></div>;
      default:
        return <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary border border-primary/30 flex items-center justify-center shrink-0"><FileText className="w-5 h-5" /></div>;
    }
  };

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
              {isTamil ? 'என் விண்ணப்பங்கள்' : 'My Applications'}
            </h1>
            <span className="text-2xl">📄</span>
          </div>
          <p className="text-xs sm:text-sm text-white/70 font-medium leading-relaxed">
            {isTamil 
              ? 'சான்றிதழ்கள், உரிமங்கள், அனுமதிகள் மற்றும் அரசு சேவைகளுக்கான உங்கள் அனைத்து விண்ணப்பங்களையும் கண்காணிக்கவும், நிர்வகிக்கவும்.'
              : 'Track, manage and get updates on all your applications for certificates, licences, permits and government services.'}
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
                Get instant status, next steps, required documents and support for your applications.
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
        <span className="font-bold text-foreground">My Applications</span>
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
            placeholder="Search by Application Number, Service Name or Department..."
            className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-hidden font-medium"
          />
        </div>

        <button
          onClick={() => showToast(`${filteredApps.length} results found`)}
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
            onClick={() => {
              const content = filteredApps.map(a => `${a.appNo} | ${a.title} | ${a.status} | ${a.appliedDate}`).join('\n');
              const blob = new Blob([`GOVERNMENT OF TAMIL NADU\nApplication Acknowledgement Summary\n${'='.repeat(50)}\n\n${content}`], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'applications_acknowledgement.txt';
              a.click();
              URL.revokeObjectURL(url);
              showToast('Acknowledgement downloaded');
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-border text-muted-foreground hover:bg-secondary flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-primary" />
            <span>Download Acknowledgement</span>
          </button>
          <button
            onClick={onOpenAIAssistant}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-border text-muted-foreground hover:bg-secondary flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-primary" />
            <span>Application Guide</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. 6-METRIC RIBBON                                                        */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">12</div>
            <div className="text-[11px] text-muted-foreground font-medium">Total Applications</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">5</div>
            <div className="text-[11px] text-muted-foreground font-medium">Approved</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/12 text-warning flex items-center justify-center shrink-0">
            <Hourglass className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">3</div>
            <div className="text-[11px] text-muted-foreground font-medium">Under Process</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/12 text-primary flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">2</div>
            <div className="text-[11px] text-muted-foreground font-medium leading-tight">Pending (Action Required)</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">1</div>
            <div className="text-[11px] text-muted-foreground font-medium">Rejected</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">1</div>
            <div className="text-[11px] text-muted-foreground font-medium">Renewal Due</div>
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
          All Applications (12)
        </button>

        <button
          onClick={() => { setActiveTab('in_progress'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'in_progress'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <Hourglass className="w-3.5 h-3.5 text-warning" />
          <span>In Progress (3)</span>
        </button>

        <button
          onClick={() => { setActiveTab('approved'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'approved'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-success" />
          <span>Approved (5)</span>
        </button>

        <button
          onClick={() => { setActiveTab('pending'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'pending'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-primary" />
          <span>Pending Action (2)</span>
        </button>

        <button
          onClick={() => { setActiveTab('rejected'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'rejected'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <XCircle className="w-3.5 h-3.5 text-destructive" />
          <span>Rejected (1)</span>
        </button>

        <button
          onClick={() => { setActiveTab('renewal'); setCurrentPage(1); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'renewal'
              ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
              : 'bg-card border border-border text-muted-foreground hover:bg-secondary'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5 text-primary" />
          <span>Renewal Due (1)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 6. MAIN CONTENT SPLIT (Left: Application List, Right: Sidebar)             */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT / CENTER (lg:col-span-8): Applications List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-foreground">📋 My Applications</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Sort by:</span>
              <select className="bg-card border border-border rounded-lg px-2.5 py-1 text-xs font-medium text-foreground">
                <option>Latest Application</option>
                <option>Status</option>
                <option>Department</option>
              </select>
            </div>
          </div>

          {/* Application Cards */}
          <div className="space-y-3.5">
            {paginatedApps.map((app) => (
              <div 
                key={app.id}
                className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-[var(--shadow-xs)] hover:shadow-[var(--shadow-sm)] transition-all space-y-4"
              >
                {/* Top Row: Icon + Title + Meta + Status Pill */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {getAppIcon(app.iconType)}
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-foreground">
                        {isTamil ? app.titleTa : app.title}
                      </h3>
                      <p className="text-xs text-muted-foreground font-medium">
                        {isTamil ? app.deptTa : app.dept}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                        App No: <span className="font-semibold text-muted-foreground">{app.appNo}</span> | Applied on: {app.appliedDate}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {getStatusBadge(app.status)}
                  </div>
                </div>

                {/* Middle: Horizontal Stepper Progression */}
                <div className="pt-1 pb-1">
                  <div className="flex items-center justify-between max-w-md mx-auto sm:mx-0">
                    {app.stepper.map((step: { state: string; label: string }, idx: number) => {
                      const isLast = idx === app.stepper.length - 1;
                      return (
                        <React.Fragment key={idx}>
                          <div className="flex flex-col items-center">
                            {step.state === 'checked' && (
                              <div className="w-5 h-5 rounded-full bg-success text-success-foreground flex items-center justify-center">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </div>
                            )}
                            {step.state === 'current' && (
                              <div className="w-5 h-5 rounded-full bg-primary border-2 border-info/25 flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-card" />
                              </div>
                            )}
                            {step.state === 'rejected' && (
                              <div className="w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center">
                                <XCircle className="w-3.5 h-3.5" />
                              </div>
                            )}
                            {step.state === 'pending' && (
                              <div className="w-5 h-5 rounded-full border-2 border-border bg-card" />
                            )}
                            <span className="text-[11px] font-medium text-muted-foreground mt-1">{step.label}</span>
                          </div>

                          {!isLast && (
                            <div className={`flex-1 h-0.5 mx-2 -mt-4 ${
                              app.status === 'Rejected' 
                                ? 'bg-destructive' 
                                : app.status === 'Approved' 
                                  ? 'bg-success' 
                                  : 'bg-primary'
                            }`} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Row: Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                  <button
                    onClick={() => setSelectedAppModal(app)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-border text-primary hover:bg-primary/10 flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {app.status === 'Approved' && (
                    <button
                      onClick={() => {
                        const content = `GOVERNMENT OF TAMIL NADU\nDigitally Signed Certificate\n\nApplication: ${app.appNo}\nService: ${app.title}\nStatus: ${app.status}\nDate: ${app.appliedDate}\n\nThis certificate has been electronically verified and digitally sealed.`;
                        const blob = new Blob([content], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${app.appNo}_certificate.txt`;
                        a.click();
                        URL.revokeObjectURL(url);
                        showToast(`Certificate for ${app.appNo} downloaded`);
                      }}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-primary hover:brightness-110 text-primary-foreground flex items-center gap-1.5 shadow-[var(--shadow-sm)] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  )}

                  {app.status === 'Under Process' && (
                    <button
                      onClick={() => setSelectedAppModal(app)}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-primary hover:brightness-110 text-primary-foreground flex items-center gap-1.5 shadow-[var(--shadow-sm)] cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Track Status</span>
                    </button>
                  )}

                  {app.status === 'Pending (Action)' && (
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-primary hover:brightness-110 text-primary-foreground flex items-center gap-1.5 shadow-[var(--shadow-sm)] cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Documents</span>
                    </button>
                  )}

                  {app.status === 'Rejected' && (
                    <button
                      onClick={() => setSelectedAppModal(app)}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-primary hover:brightness-110 text-primary-foreground flex items-center gap-1.5 shadow-[var(--shadow-sm)] cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Remarks</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 bg-card p-3.5 rounded-2xl border border-border text-xs text-muted-foreground">
            <span>Showing {((currentPage - 1) * itemsPerPage) + 1} – {Math.min(currentPage * itemsPerPage, filteredApps.length)} of {filteredApps.length} applications</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-7 h-7 rounded-lg border border-border flex items-center justify-center hover:bg-secondary disabled:opacity-40"><ChevronLeft className="w-3.5 h-3.5" /></button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setCurrentPage(p)} className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center ${currentPage === p ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-secondary'}`}>{p}</button>
              ))}
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-7 h-7 rounded-lg border border-border flex items-center justify-center hover:bg-secondary disabled:opacity-40"><ChevronRight className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Show</span>
              <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="border border-border rounded-lg px-2 py-0.5 text-xs bg-card">
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
              </select>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR (lg:col-span-4): Track + Quick Actions + Need Help */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: Track Application */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <MapPin className="w-4 h-4" />
              <h3 className="font-extrabold text-sm text-foreground">Track Application</h3>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Enter your Application Number to get real-time status and updates.
            </p>
            <form onSubmit={handleTrackSubmit} className="space-y-2.5">
              <div className="relative">
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Enter Application Number"
                  className="w-full bg-secondary border border-border rounded-xl px-3.5 py-2.5 pr-8 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary focus:bg-card"
                />
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-3" />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-primary hover:brightness-110 text-primary-foreground rounded-xl text-xs font-bold transition-all shadow-[var(--shadow-sm)] flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Track Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            {trackResult && (
              <div className="p-3 bg-primary/10 rounded-xl border border-primary/30 text-xs text-primary">
                {trackResult}
              </div>
            )}
          </div>

          {/* Card 2: Quick Actions (4-grid) */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <span className="text-base">⚡</span>
              <h3 className="font-extrabold text-sm text-foreground">Quick Actions</h3>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button 
                onClick={() => setShowUploadModal(true)}
                className="p-3 rounded-xl border border-border bg-secondary hover:bg-primary/10 hover:border-primary/30 text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <Upload className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold text-muted-foreground">Upload Documents</span>
              </button>

              <button 
                onClick={() => showToast('Redirecting to TNeGA unified payment gateway for statutory fee clearance')}
                className="p-3 rounded-xl border border-border bg-secondary hover:bg-primary/10 hover:border-primary/30 text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold text-muted-foreground">Pay Fees</span>
              </button>

              <button 
                onClick={() => showToast('Downloading official statutory receipt pack')}
                className="p-3 rounded-xl border border-border bg-secondary hover:bg-primary/10 hover:border-primary/30 text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold text-muted-foreground">Download Receipts</span>
              </button>

              <button 
                onClick={() => onNavigate('renewals')}
                className="p-3 rounded-xl border border-border bg-secondary hover:bg-primary/10 hover:border-primary/30 text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold text-muted-foreground">Renew / Reapply</span>
              </button>
            </div>
          </div>

          {/* Card 3: Need Help? */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <HelpCircle className="w-4 h-4" />
              <h3 className="font-extrabold text-sm text-foreground">Need Help?</h3>
            </div>
            <div className="space-y-1 text-xs">
              <button 
                onClick={onOpenAIAssistant}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary text-muted-foreground font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <span>Application Process Guide</span>
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => onNavigate('help-support')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary text-muted-foreground font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-primary" />
                  <span>Common Issues & Solutions</span>
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => onNavigate('help-support')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary text-muted-foreground font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-primary" />
                  <span>Contact Support</span>
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedAppModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-border">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/30">
                  {selectedAppModal.appNo}
                </span>
                <h3 className="text-lg font-bold text-foreground mt-1">{selectedAppModal.title}</h3>
                <p className="text-xs text-muted-foreground">{selectedAppModal.dept}</p>
              </div>
              <button 
                onClick={() => setSelectedAppModal(null)}
                className="w-8 h-8 rounded-full bg-secondary hover:bg-muted flex items-center justify-center text-muted-foreground font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs text-muted-foreground">
              <div className="p-3 bg-secondary rounded-xl space-y-1">
                <span className="font-bold text-foreground">Current Status:</span>
                <div className="mt-1">{getStatusBadge(selectedAppModal.status)}</div>
                <p className="text-muted-foreground mt-2">{selectedAppModal.remarks}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                <div><span className="text-muted-foreground">Applied On:</span> {selectedAppModal.appliedDate}</div>
                <div><span className="text-muted-foreground">Jurisdiction:</span> Madurai District</div>
                <div><span className="text-muted-foreground">Verification Officer:</span> Tahsildar / RTO</div>
                <div><span className="text-muted-foreground">Expected SLA:</span> 7 - 15 Days</div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                onClick={() => setSelectedAppModal(null)}
                className="px-4 py-2 bg-secondary hover:bg-muted rounded-xl text-xs font-bold text-muted-foreground"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedAppModal(null);
                  showToast(`Connecting to live support for application ${selectedAppModal.appNo}`);
                }}
                className="px-4 py-2 bg-primary hover:brightness-110 rounded-xl text-xs font-bold text-primary-foreground"
              >
                Get Officer Support
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-border">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-base font-bold text-foreground">Upload Additional Documents</h3>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="w-8 h-8 rounded-full bg-secondary hover:bg-muted flex items-center justify-center text-muted-foreground font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <p className="text-muted-foreground">
                Select document category and file (PDF/JPEG up to 5MB):
              </p>
              <div className="p-4 border-2 border-dashed border-primary/30 rounded-2xl text-center space-y-2 bg-primary/10/30">
                <Upload className="w-8 h-8 text-primary mx-auto" />
                <span className="font-bold text-foreground block">Drag & Drop or Browse file</span>
                <span className="text-[11px] text-muted-foreground">Aadhaar, Transfer Certificate, or Ration Card</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 bg-secondary hover:bg-muted rounded-xl text-xs font-bold text-muted-foreground"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  showToast('Document uploaded successfully! Application marked as In Review.');
                }}
                className="px-4 py-2 bg-primary hover:brightness-110 rounded-xl text-xs font-bold text-primary-foreground"
              >
                Upload & Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {actionToast && (
        <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-[100] glass glass-sheen rounded-xl px-4 py-3 text-xs font-semibold text-foreground shadow-[var(--shadow-lg)] flex items-center gap-2.5 animate-slide-in-right max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
          <span>{actionToast}</span>
          <button onClick={() => setActionToast(null)} aria-label="Dismiss notification" className="ml-1 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground">✕</button>
        </div>
      )}
    </div>
  );
};
