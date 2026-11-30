import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Database, TrendingUp, AlertTriangle, Globe, 
  Smile, Server, CheckCircle2, Search, Filter, ChevronRight, Layers,
  Building2, MapPin, Download, RefreshCw, Shield, FileText, Check, Clock,
  ArrowUpRight, BarChart3, Radio, HardDrive, Cpu, Activity, BookOpen,
  Calendar, RotateCcw, ShieldAlert, Users, ArrowRight, ExternalLink,
  Plus, Settings, Megaphone, FileSpreadsheet, Bot, UserCheck, CheckCircle,
  HelpCircle, AlertCircle, Frown, Meh, FileCheck, BrainCircuit, Bell,
  KeyRound, LogOut, X, ChevronDown, Lock, ShieldCheck, Terminal, Upload
} from 'lucide-react';
import { AnalyticsPage } from '../../types';
import { apiService } from '../../services/api';
import { AnalyticsDashboardView } from './AnalyticsDashboardView';
import officerIasPortrait from '../../assets/images/officer_ias_portrait_1793721647657.jpg';
import { ThemeToggle } from '@/components/ui/theme-toggle';

interface AnalyticsPortalViewProps {
  language: 'en' | 'ta';
  currentPage: AnalyticsPage;
  onNavigate: (page: AnalyticsPage) => void;
  onToggleLanguage?: (lang: 'en' | 'ta') => void;
  onAdjustFontSize?: (delta: number) => void;
  fontSize?: number;
  currentUser?: any;
  onLogout?: () => void;
  onOpenAuth?: (portal?: any, mode?: 'login' | 'signup') => void;
  onExitToPublic?: () => void;
  onOpenAIAssistant?: () => void;
}

export const AnalyticsPortalView: React.FC<AnalyticsPortalViewProps> = ({
  language,
  currentPage,
  onNavigate,
  onToggleLanguage,
  onAdjustFontSize,
  fontSize = 0,
  currentUser,
  onLogout,
  onOpenAuth,
  onExitToPublic,
  onOpenAIAssistant
}) => {
  const isTamil = language === 'ta';
  const displayName = currentUser?.name || 'Analytics Director';

  // State data caches from API
  const [govSummary, setGovSummary] = useState<any>(null);
  const [deptList, setDeptList] = useState<any[]>([]);
  const [districtList, setDistrictList] = useState<any[]>([]);
  const [projectsData, setProjectsData] = useState<any>(null);
  const [infraData, setInfraData] = useState<any>(null);
  const [complianceOverview, setComplianceOverview] = useState<any>(null);
  const [compliancePolicies, setCompliancePolicies] = useState<any[]>([]);
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [integrationsList, setIntegrationsList] = useState<any[]>([]);

  // Navigation & Dropdown states
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isNotificationsOpen && notifRef.current && !notifRef.current.contains(e.target as Node)) setIsNotificationsOpen(false);
      if (isProfileOpen && profileRef.current && !profileRef.current.contains(e.target as Node)) setIsProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNotificationsOpen, isProfileOpen]);
  const [isKnowledgeMenuOpen, setIsKnowledgeMenuOpen] = useState(true);
  const [isPredictiveMenuOpen, setIsPredictiveMenuOpen] = useState(false);

  // Quick Action Modal states
  const [isUploadDocModalOpen, setIsUploadDocModalOpen] = useState(false);
  const [isSearchKnowledgeModalOpen, setIsSearchKnowledgeModalOpen] = useState(false);
  const [isRunPredictionModalOpen, setIsRunPredictionModalOpen] = useState(false);
  const [isReviewAnomaliesModalOpen, setIsReviewAnomaliesModalOpen] = useState(false);
  const [isGenerateReportModalOpen, setIsGenerateReportModalOpen] = useState(false);
  const [isManageModelsModalOpen, setIsManageModelsModalOpen] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Search & Filter state in Knowledge
  const [knowledgeSearchTerm, setKnowledgeSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDeptIndex, setSelectedDeptIndex] = useState<number>(0);
  const [selectedDistrictIndex, setSelectedDistrictIndex] = useState<number>(1); // Madurai
  const [selectedChunk, setSelectedChunk] = useState<number>(0);

  // Ingestion form state
  const [docName, setDocName] = useState('');
  const [docDept, setDocDept] = useState('Revenue Department');
  const [docCategory, setDocCategory] = useState('Government Orders');
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestionStage, setIngestionStage] = useState('');

  // Prediction run form
  const [predictionModelType, setPredictionModelType] = useState('delay-risk');
  const [isRunningPrediction, setIsRunningPrediction] = useState(false);
  const [predictionSuccessNotice, setPredictionSuccessNotice] = useState<string | null>(null);

  // Report generation form
  const [reportFormat, setReportFormat] = useState('PDF');
  const [reportType, setReportType] = useState('AI Platform & RAG Performance');
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    // Load baseline data on mount
    apiService.getGovernanceSummary().then(setGovSummary).catch(() => {});
    apiService.getDepartmentAnalytics().then(setDeptList).catch(() => {});
    apiService.getDistrictAnalytics().then(setDistrictList).catch(() => {});
    apiService.getPublicProjects().then(setProjectsData).catch(() => {});
    apiService.getInfrastructureAssets().then(setInfraData).catch(() => {});
    apiService.getComplianceOverview().then(setComplianceOverview).catch(() => {});
    apiService.getCompliancePolicies().then(setCompliancePolicies).catch(() => {});
    apiService.listReports().then(setReportsList).catch(() => {});
    apiService.listIntegrations().then(setIntegrationsList).catch(() => {});
  }, []);

  const triggerActionNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleQuickAction = (actionKey: string) => {
    switch (actionKey) {
      case 'upload-document':
        setIsUploadDocModalOpen(true);
        break;
      case 'search-knowledge':
        setIsSearchKnowledgeModalOpen(true);
        break;
      case 'run-prediction':
        setIsRunPredictionModalOpen(true);
        break;
      case 'review-anomalies':
        setIsReviewAnomaliesModalOpen(true);
        break;
      case 'generate-report':
        setIsGenerateReportModalOpen(true);
        break;
      case 'manage-models':
        setIsManageModelsModalOpen(true);
        break;
      default:
        break;
    }
  };

  const handleSimulateIngestion = () => {
    if (!docName) {
      setActionNotice('Please enter document title'); setTimeout(() => setActionNotice(null), 3500);
      return;
    }
    setIsIngesting(true);
    setIngestionStage('Validating & Malware Scanning...');
    setTimeout(() => {
      setIngestionStage('Extracting Text & OCR Normalization...');
      setTimeout(() => {
        setIngestionStage('Semantic Chunking & BGE-M3 Embedding...');
        setTimeout(() => {
          setIngestionStage('Indexing in pgvector & Ready for RAG Retrieval!');
          setTimeout(() => {
            setIsIngesting(false);
            setIsUploadDocModalOpen(false);
            setDocName('');
            triggerActionNotice(`Document "${docName}" successfully ingested and indexed into RAG pipeline.`);
          }, 1000);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  const handleExecutePrediction = () => {
    setIsRunningPrediction(true);
    setTimeout(() => {
      setIsRunningPrediction(false);
      setIsRunPredictionModalOpen(false);
      triggerActionNotice(`Prediction job completed: 1,42,390 records evaluated with 94.2% confidence.`);
    }, 1500);
  };

  const handleExportReport = () => {
    setIsExporting(true);
    setTimeout(() => {
      const content = `GovAI Nexus — ${reportType}\n${'='.repeat(50)}\nGenerated: ${new Date().toLocaleString()}\nFormat: ${reportFormat}\n\nExecutive Summary\n-----------------\nTotal AI Requests (30d): 14,892\nRAG Queries Processed: 8,340\nPrediction Accuracy: 94.2%\nFraud Alerts Flagged: 23\nCitizen Sentiment Score: 4.1/5\n\nDepartment Performance\n----------------------\nRevenue: 96.1% SLA | 4.3 AI Score\nSocial Welfare: 91.8% SLA | 3.9 AI Score\nTransport: 89.4% SLA | 3.7 AI Score\nEducation: 94.2% SLA | 4.1 AI Score\n\nDistrict Highlights\n-------------------\nChennai: 97.1% SLA | 92% satisfaction\nCoimbatore: 95.8% SLA | 89% satisfaction\nMadurai: 93.4% SLA | 87% satisfaction\n`;
      const ext = reportFormat === 'CSV' ? 'csv' : reportFormat === 'JSON' ? 'json' : 'txt';
      const mimeType = reportFormat === 'CSV' ? 'text/csv' : reportFormat === 'JSON' ? 'application/json' : 'text/plain';
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `GovAI_${reportType.replace(/\s+/g, '_')}.${ext}`; a.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
      setIsGenerateReportModalOpen(false);
      triggerActionNotice(`Report "${reportType}" downloaded successfully as ${reportFormat}.`);
    }, 800);
  };

  const ragChunks = [
    {
      id: 'chunk_go_rev_112_01',
      title: 'G.O. (Ms) No. 112 - Revenue Citizen Charter Section 3',
      dept: 'Revenue & Disaster Management',
      text: 'Every citizen belonging to Backward Classes (BC) and Most Backward Classes (MBC) residing continuously in Tamil Nadu for over 5 years shall be entitled to an official Community Certificate issued within 7 business days of online biometric authentication.',
      tokens: 48,
      vectorDim: 1024,
      distance: 0.12,
      model: 'BGE-M3 Multilingual'
    },
    {
      id: 'chunk_go_sw_49_04',
      title: 'G.O. (Ms) No. 49 - Magalir Urimai Thogai Eligibility Criteria',
      dept: 'Social Welfare & Women Empowerment',
      text: 'Direct Benefit Transfer (DBT) of ₹1,000 shall be credited on the 15th of every month into Aadhaar-linked NPCI bank accounts of eligible female heads of families whose annual household income does not exceed ₹2,50,000.',
      tokens: 52,
      vectorDim: 1024,
      distance: 0.08,
      model: 'BGE-M3 Multilingual'
    },
    {
      id: 'chunk_go_he_88_02',
      title: 'Moovalur Ramamirtham Pudhumai Penn Scheme Directives',
      dept: 'Higher Education Department',
      text: 'Girl students who completed their schooling from 6th to 12th standard in Tamil Nadu Government schools are entitled to ₹1,000 monthly educational incentive for degree and diploma courses.',
      tokens: 44,
      vectorDim: 1024,
      distance: 0.15,
      model: 'BGE-M3 Multilingual'
    }
  ];

  return (
    <div className="min-h-screen bg-[color-mix(in_oklab,var(--portal-analytics)_10%,transparent)] flex flex-col font-sans">
      {/* UNIFIED HEADER */}
      <header className="bg-[color-mix(in_oklab,var(--portal-analytics)_16%,oklch(0.15_0.03_280))] text-white h-14 px-4 flex items-center justify-between shrink-0 z-40 border-b border-white/10 shadow-sm">
        {/* Left: TN Seal + GovAI Nexus */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-card/10 p-0.5 border border-white/20 shrink-0 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <img src="/assets/aistudio/image_5b30609e.png" alt="TN Seal" className="w-full h-full object-contain" />
          </div>
          <div className="cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <h1 className="font-bold text-sm text-white leading-tight">GovAI Nexus</h1>
            <p className="text-[10px] text-teal-200/60 font-medium leading-none">Tamil Nadu Government</p>
          </div>
          <span className="text-teal-900/60 text-sm hidden lg:inline mx-1">|</span>
          <p className="text-[10px] text-teal-200/60 hidden lg:inline">Digital Governance Platform</p>
        </div>

        {/* Center: AI & Analytics badge + Search */}
        <div className="flex items-center gap-3 flex-1 max-w-2xl mx-4">
          <button className="bg-[var(--portal-analytics)] text-white px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 shrink-0 hover:bg-teal-700 transition-colors">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>AI & Analytics Portal</span>
          </button>
          <div className="flex-1 flex items-center justify-between gap-2 bg-card/10 border border-white/15 rounded-lg px-3 py-2">
            <div className="flex items-center gap-2 flex-1">
              <Search className="w-3.5 h-3.5 text-teal-200/60 shrink-0" />
              <input type="text" placeholder="Search models, reports, knowledge base, anomalies..." className="w-full bg-transparent text-xs text-white placeholder-teal-200/40 outline-none" />
            </div>
            <span className="text-[10px] text-teal-200/40 font-mono border border-white/20 px-1.5 py-0.5 rounded shrink-0">Ctrl + K</span>
          </div>
        </div>

        {/* Right: Language, Bell, User */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-card/10 rounded-lg overflow-hidden text-xs border border-white/10">
            <button onClick={() => onToggleLanguage?.('ta')} className={`px-2.5 py-1.5 font-semibold transition-colors ${isTamil ? 'bg-[var(--portal-analytics)] text-white' : 'text-teal-200/60 hover:text-white'}`}>தமிழ்</button>
            <button onClick={() => onToggleLanguage?.('en')} className={`px-2.5 py-1.5 font-semibold transition-colors ${!isTamil ? 'bg-[var(--portal-analytics)] text-white' : 'text-teal-200/60 hover:text-white'}`}>English</button>
          </div>

          <ThemeToggle className="border-white/15 bg-white/10 text-white hover:bg-white/20 hover:border-white/30" />

          <div ref={notifRef} className="relative">
            <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative p-2 rounded-lg hover:bg-card/10 text-teal-200/80 hover:text-white transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
              {!notificationsRead && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-white text-[9px] font-extrabold flex items-center justify-center border border-[color-mix(in_oklab,var(--portal-analytics)_30%,transparent)]">12</span>}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-card text-foreground rounded-xl shadow-2xl border border-border z-50 p-4 space-y-3 transition-all duration-200">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="font-bold text-xs text-foreground">{notificationsRead ? 'Intelligence Notifications' : 'Intelligence Notifications (12)'}</span>
                  {!notificationsRead && <span onClick={() => setNotificationsRead(true)} className="text-[10px] text-[color:var(--portal-analytics)] font-semibold cursor-pointer hover:underline">Mark all read</span>}
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-rose-950">Model Inference Failure (Batch-112)</span><span className="text-[10px] text-muted-foreground">5m ago</span></div>
                    <p className="text-[11px] text-muted-foreground">Anomaly engine flagged unusual processing time.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[color-mix(in_oklab,var(--portal-analytics)_12%,transparent)] border border-teal-200 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-teal-950">RAG Vector Index Updated</span><span className="text-[10px] text-muted-foreground">20m ago</span></div>
                    <p className="text-[11px] text-muted-foreground">2,340 new chunks embedded into pgvector.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-warning/10 border border-amber-200 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-amber-950">SLA Delay Risk Threshold Exceeded</span><span className="text-[10px] text-muted-foreground">1h ago</span></div>
                    <p className="text-[11px] text-muted-foreground">1,240 applications forecasted at risk in Kanchipuram.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 hover:bg-card/10 py-1 px-2 rounded-xl transition-colors text-left cursor-pointer">
              <img src={officerIasPortrait} alt={displayName} className="w-7 h-7 rounded-full object-cover ring-1 ring-teal-400/50 shrink-0" />
              <div className="hidden sm:block leading-tight">
                <div className="flex items-center gap-1 font-bold text-xs text-white"><span>{displayName}</span><ChevronDown className="w-3 h-3 text-teal-200/60" /></div>
                <span className="text-[10px] text-teal-200/60 block">{currentUser?.designation || 'Analytics Director'}</span>
              </div>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-card text-foreground rounded-xl shadow-2xl border border-border z-50 p-3 text-xs">
                <div className="flex items-center gap-3 border-b border-border pb-3 mb-2">
                  <img src={officerIasPortrait} alt={displayName} className="w-10 h-10 rounded-full object-cover ring-2 ring-teal-400 shrink-0" />
                  <div>
                    <p className="font-bold text-foreground">{displayName}</p>
                    <p className="text-[10px] text-[color:var(--portal-analytics)] font-medium">{currentUser?.designation || 'State Analytics & Intelligence Lead'}</p>
                    <p className="text-[10px] text-muted-foreground">TNeGA / State Data Centre, Chennai</p>
                  </div>
                </div>
                <button onClick={() => { setIsProfileOpen(false); onOpenAuth?.('analytics', 'login'); }} className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[color-mix(in_oklab,var(--portal-analytics)_12%,transparent)] flex items-center gap-2 text-foreground">
                  <KeyRound className="w-3.5 h-3.5 text-[color:var(--portal-analytics)]" /><span>Switch / Login</span>
                </button>
                <button onClick={() => { setIsProfileOpen(false); onExitToPublic?.(); }} className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-secondary flex items-center gap-2 text-foreground">
                  <Globe className="w-3.5 h-3.5 text-info" /><span>Public Portal View</span>
                </button>
                <button onClick={() => { setIsProfileOpen(false); onLogout?.(); }} className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-destructive/10 text-destructive flex items-center gap-2 border-t border-border mt-1 pt-2">
                  <LogOut className="w-3.5 h-3.5" /><span>Exit & Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE (SIDEBAR + CONTENT CANVAS) */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT NAVIGATION SIDEBAR */}
        <aside className="w-56 bg-[color-mix(in_oklab,var(--portal-analytics)_16%,oklch(0.15_0.03_280))] text-teal-100/70 flex flex-col shrink-0 min-h-[calc(100vh-56px)] border-r border-white/10 overflow-y-auto select-none">
          <div className="py-3 px-2 space-y-0.5 flex-1 text-xs">
            {/* Dashboard */}
            <button onClick={() => onNavigate('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'dashboard' || currentPage === 'governance-overview'
                  ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40'
                  : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <LayoutDashboardIcon className="w-4 h-4 shrink-0" />
              <span>AI Dashboard</span>
            </button>

            {/* AI OPERATIONS */}
            <div className="pt-3 pb-1 px-2"><span className="text-[10px] font-semibold text-teal-200/40 uppercase tracking-widest">AI Operations</span></div>

            <button onClick={() => { setIsKnowledgeMenuOpen(!isKnowledgeMenuOpen); onNavigate('ai-knowledge'); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                ['ai-knowledge','knowledge-repository','document-ingestion','semantic-search'].includes(currentPage)
                  ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40'
                  : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><BookOpen className="w-4 h-4 shrink-0" /><span>AI Knowledge Centre</span></div>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isKnowledgeMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {isKnowledgeMenuOpen && (
              <div className="ml-6 pl-2 border-l border-teal-700/40 my-0.5 space-y-0.5 text-[11px]">
                {[
                  { id: 'knowledge-repository', label: 'Knowledge Repository' },
                  { id: 'document-ingestion', label: 'Document Ingestion' },
                  { id: 'semantic-search', label: 'Semantic Search (RAG)' },
                ].map(sub => (
                  <button key={sub.id} onClick={() => onNavigate(sub.id as any)}
                    className={`w-full text-left py-1.5 px-2 rounded-lg transition-colors flex items-center gap-2 ${
                      currentPage === sub.id ? 'text-teal-300 font-bold bg-card/5' : 'text-teal-200/50 hover:text-teal-100'
                    }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0"></span>
                    <span>{sub.label}</span>
                  </button>
                ))}
              </div>
            )}

            <button onClick={() => onNavigate('predictive-intel')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'predictive-intel' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><TrendingUp className="w-4 h-4 shrink-0" /><span>Predictive Intelligence</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            <button onClick={() => onNavigate('fraud-intel')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'fraud-intel' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><ShieldAlert className="w-4 h-4 shrink-0" /><span>Fraud Intelligence</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            {/* DATA & ANALYTICS */}
            <div className="pt-3 pb-1 px-2"><span className="text-[10px] font-semibold text-teal-200/40 uppercase tracking-widest">Data & Analytics</span></div>

            <button onClick={() => onNavigate('public-transparency')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'public-transparency' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><Layers className="w-4 h-4 shrink-0" /><span>Public Transparency</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            <button onClick={() => onNavigate('citizen-sentiment')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'citizen-sentiment' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><Smile className="w-4 h-4 shrink-0" /><span>Citizen Sentiment</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            <button onClick={() => onNavigate('department-intel')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'department-intel' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><Building2 className="w-4 h-4 shrink-0" /><span>Department Intelligence</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            <button onClick={() => onNavigate('district-intel')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'district-intel' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><MapPin className="w-4 h-4 shrink-0" /><span>District Intelligence</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            <button onClick={() => onNavigate('reports-analytics')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'reports-analytics' || currentPage === 'bi-reporting' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><FileSpreadsheet className="w-4 h-4 shrink-0" /><span>Reports & Analytics</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            {/* PLATFORM INTELLIGENCE */}
            <div className="pt-3 pb-1 px-2"><span className="text-[10px] font-semibold text-teal-200/40 uppercase tracking-widest">Platform Intelligence</span></div>

            <button onClick={() => onNavigate('infrastructure')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'infrastructure' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><Server className="w-4 h-4 shrink-0" /><span>Infrastructure Monitoring</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            <button onClick={() => onNavigate('compliance')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'compliance' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><ShieldCheck className="w-4 h-4 shrink-0" /><span>Compliance & Governance</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            <button onClick={() => onNavigate('integrations-hub')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'integrations-hub' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><Radio className="w-4 h-4 shrink-0" /><span>Integrations Hub</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>

            {/* SUPPORT */}
            <div className="pt-3 pb-1 px-2"><span className="text-[10px] font-semibold text-teal-200/40 uppercase tracking-widest">Support</span></div>

            <button onClick={() => onOpenAIAssistant ? onOpenAIAssistant() : onNavigate('ai-assistant')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'ai-assistant' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <Bot className="w-4 h-4 shrink-0 text-teal-400" /><span>AI Assistant</span>
            </button>

            <button onClick={() => onNavigate('help-documentation')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 font-semibold cursor-pointer ${
                currentPage === 'help-documentation' ? 'bg-[var(--portal-analytics)] text-white shadow-md border-l-2 border-white/40' : 'text-teal-100/70 hover:bg-card/10 hover:text-white'
              }`}>
              <div className="flex items-center gap-2.5"><HelpCircle className="w-4 h-4 shrink-0" /><span>Help & Documentation</span></div>
              <ChevronRight className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>
          </div>

          {/* My Profile & Settings bottom button */}
          <div className="p-3 mt-auto border-t border-white/10">
            <button onClick={() => setIsProfileOpen(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-teal-100/70 hover:text-white hover:bg-card/10 hover:translate-x-1 transition-all duration-150 cursor-pointer">
              <img src={officerIasPortrait} alt={displayName} className="w-7 h-7 rounded-full object-cover ring-1 ring-teal-400/50 shrink-0" />
              <div className="flex-1 text-left">
                <div className="text-xs font-semibold text-white leading-tight">My Profile & Settings</div>
                <div className="text-[10px] text-teal-200/50 leading-none">{displayName}</div>
              </div>
              <Settings className="w-3.5 h-3.5 text-teal-200/30 shrink-0" />
            </button>
          </div>
        </aside>

        {/* ========================================================================= */}
        {/* 3B. MAIN CONTENT VIEW CANVAS                                              */}
        {/* ========================================================================= */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-secondary">
          {/* Action Notice Toast */}
          {actionNotice && (
            <div className="mb-4 bg-success/10 border border-emerald-200 text-success px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in slide-in-from-top-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span>{actionNotice}</span>
              </div>
              <button onClick={() => setActionNotice(null)}>
                <X className="w-3.5 h-3.5 text-emerald-500 hover:text-success" />
              </button>
            </div>
          )}

          {/* VIEW SWITCHER */}
          {(currentPage === 'dashboard' || currentPage === 'governance-overview') && (
            <AnalyticsDashboardView
              isTamil={isTamil}
              onNavigate={onNavigate}
              onOpenAIAssistant={() => onOpenAIAssistant ? onOpenAIAssistant() : onNavigate('ai-assistant')}
              onQuickAction={handleQuickAction}
            />
          )}

          {/* AI KNOWLEDGE CENTRE */}
          {(currentPage === 'ai-knowledge' || currentPage === 'knowledge-repository' || currentPage === 'document-ingestion' || currentPage === 'semantic-search') && (
            <div className="space-y-6">
              {/* Sub-header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div>
                  <div className="text-xs font-bold text-primary uppercase tracking-wider">Module 1: AI Knowledge Management</div>
                  <h1 className="text-xl font-black text-foreground">Tamil Nadu Government AI Knowledge Centre</h1>
                  <p className="text-xs text-muted-foreground">Official repository of G.O.s, citizen charters, and policy vectors for RAG grounding.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsUploadDocModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Document</span>
                  </button>
                </div>
              </div>

              {/* Ingestion & RAG stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Total Verified Documents</span>
                  <span className="text-2xl font-black text-foreground">1,24,860</span>
                  <span className="text-[11px] text-success font-bold block mt-1">100% Provenance Recorded</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Vector Chunks in pgvector</span>
                  <span className="text-2xl font-black text-foreground">3,48,920</span>
                  <span className="text-[11px] text-primary font-bold block mt-1">1024-dim BGE-M3 Embeddings</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Average Retrieval Latency</span>
                  <span className="text-2xl font-black text-foreground">42 ms</span>
                  <span className="text-[11px] text-success font-bold block mt-1">HNSW Index Optimized</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Active Knowledge Sources</span>
                  <span className="text-2xl font-black text-foreground">46 Depts</span>
                  <span className="text-[11px] text-info font-bold block mt-1">Daily Automated Sync</span>
                </div>
              </div>

              {/* Semantic Search Tester */}
              <div className="bg-card p-5 rounded-2xl border border-border shadow-2xs space-y-4">
                <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                  <Search className="w-4 h-4 text-primary" />
                  <span>Semantic Vector Search & Citations Inspector</span>
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={knowledgeSearchTerm}
                    onChange={(e) => setKnowledgeSearchTerm(e.target.value)}
                    placeholder="Search government policy or rules in Tamil or English (e.g. 'Community Certificate timeline' or 'மகளிர் உரிமைத் தொகை')..."
                    className="flex-1 text-xs border border-border rounded-xl px-3 py-2 text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
                  />
                  <button 
                    onClick={() => triggerActionNotice('Semantic search query executed across 3,48,920 vectors.')}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold hover:opacity-95"
                  >
                    Search Vectors
                  </button>
                </div>

                <div className="space-y-3 pt-2">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Top Grounding Chunks with Cosine Distance</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {ragChunks.map((chunk, idx) => (
                      <div 
                        key={chunk.id}
                        onClick={() => setSelectedChunk(idx)}
                        className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                          selectedChunk === idx 
                            ? 'border-primary bg-primary/10 ring-1 ring-ring shadow-xs' 
                            : 'border-border hover:border-border bg-card'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-bold text-foreground line-clamp-1">{chunk.title}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                            d={chunk.distance}
                          </span>
                        </div>
                        <div className="text-[11px] text-primary font-medium mb-1">{chunk.dept}</div>
                        <p className="text-[11px] text-muted-foreground line-clamp-3 leading-relaxed">{chunk.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PREDICTIVE INTELLIGENCE */}
          {currentPage === 'predictive-intel' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div>
                  <div className="text-xs font-bold text-primary uppercase tracking-wider">Module 2: Predictive Intelligence Centre</div>
                  <h1 className="text-xl font-black text-foreground">Application Delay & Demand Forecasting</h1>
                  <p className="text-xs text-muted-foreground">Python XGBoost, Random Forest & Prophet models anticipating SLA breaches.</p>
                </div>
                <button
                  onClick={() => setIsRunPredictionModalOpen(true)}
                  className="px-4 py-2 bg-primary hover:bg-primary text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Run Prediction Job</span>
                </button>
              </div>

              {/* Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-semibold block">Predicted Delay Risk</span>
                  <div className="text-2xl font-black text-warning mt-1">1,240 Applications</div>
                  <p className="text-xs text-muted-foreground mt-1">Flagged with ≥85% probability of statutory SLA breach unless reassigned.</p>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-semibold block">Service Demand Surge</span>
                  <div className="text-2xl font-black text-primary mt-1">+18% Community Cert</div>
                  <p className="text-xs text-muted-foreground mt-1">High school examination registration season anticipated in Dec-Jan.</p>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-semibold block">Model Evaluation (F1 Score)</span>
                  <div className="text-2xl font-black text-success mt-1">0.942 F1</div>
                  <p className="text-xs text-muted-foreground mt-1">XGBoost classifier cross-validated on 1.2M historical applications.</p>
                </div>
              </div>
            </div>
          )}

          {/* FRAUD INTELLIGENCE */}
          {currentPage === 'fraud-intel' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div>
                  <div className="text-xs font-bold text-destructive uppercase tracking-wider">Module 3: Fraud & Anomaly Intelligence</div>
                  <h1 className="text-xl font-black text-foreground">Pattern Irregularity & Investigation Queue</h1>
                  <p className="text-xs text-muted-foreground">Unsupervised Isolation Forest and LOF algorithms supporting human review.</p>
                </div>
                <button
                  onClick={() => setIsReviewAnomaliesModalOpen(true)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Review Active Queue (12)</span>
                </button>
              </div>

              <div className="bg-warning/10 border border-amber-200 text-amber-900 p-4 rounded-2xl text-xs flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold">Responsible AI Safeguard:</strong> Anomaly detection scores indicate statistical deviation, not guilt or fraud. No automated disciplinary or application rejection actions are executed without human administrative review.
                </div>
              </div>
            </div>
          )}

          {/* PUBLIC TRANSPARENCY */}
          {currentPage === 'public-transparency' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div>
                  <div className="text-xs font-bold text-[color:var(--portal-analytics)] uppercase tracking-wider">Module 4: Public Transparency Centre</div>
                  <h1 className="text-xl font-black text-foreground">Open Data & Department Accountability</h1>
                  <p className="text-xs text-muted-foreground">Published aggregated datasets with PII minimization and privacy masking.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Published Open Datasets</span>
                  <span className="text-2xl font-black text-foreground">24 Datasets</span>
                  <span className="text-[11px] text-[color:var(--portal-analytics)] font-bold block mt-1">Open Government Data (OGD) TN</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Average SLA Compliance</span>
                  <span className="text-2xl font-black text-success">94.8%</span>
                  <span className="text-[11px] text-muted-foreground block mt-1">Across all 46 departments</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Public Downloads This Month</span>
                  <span className="text-2xl font-black text-foreground">18,420</span>
                  <span className="text-[11px] text-info font-bold block mt-1">CSV & JSON formats</span>
                </div>
              </div>
            </div>
          )}

          {/* CITIZEN SENTIMENT */}
          {currentPage === 'citizen-sentiment' && (
            <div className="space-y-6">
              <div className="bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div className="text-xs font-bold text-primary uppercase tracking-wider">Module 5: Citizen Sentiment Centre</div>
                <h1 className="text-xl font-black text-foreground">Multilingual Tamil & English Sentiment Intelligence</h1>
                <p className="text-xs text-muted-foreground">NLP topic modeling identifying pain points from grievance feedback.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Total Feedbacks Analyzed</span>
                  <span className="text-2xl font-black text-foreground">87,560</span>
                  <span className="text-[11px] text-success font-bold block mt-1">72.4% Positive Sentiment</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Tamil Unicode NLP</span>
                  <span className="text-2xl font-black text-primary">64,280</span>
                  <span className="text-[11px] text-primary font-bold block mt-1">Processed by IndicBERT / Muril</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Top Citizen Concern</span>
                  <span className="text-xl font-black text-warning mt-1">Document Upload Time</span>
                  <span className="text-[11px] text-muted-foreground block">412 complaints resolved</span>
                </div>
              </div>
            </div>
          )}

          {/* INFRASTRUCTURE MONITORING */}
          {currentPage === 'infrastructure' && (
            <div className="space-y-6">
              <div className="bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div className="text-xs font-bold text-info uppercase tracking-wider">Module 6: Infrastructure Monitoring</div>
                <h1 className="text-xl font-black text-foreground">Real-Time Telemetry & Systems Health</h1>
                <p className="text-xs text-muted-foreground">PostgreSQL, pgvector, Redis, FastAPI, and GPU inference cluster health.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">API Availability</span>
                  <span className="text-2xl font-black text-success">99.8%</span>
                  <span className="text-[11px] text-muted-foreground block mt-1">P95 Latency: 48ms</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">PostgreSQL + pgvector</span>
                  <span className="text-2xl font-black text-success">Healthy</span>
                  <span className="text-[11px] text-muted-foreground block mt-1">Connections: 42 / 200</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Redis Memory Hit Rate</span>
                  <span className="text-2xl font-black text-success">96.4%</span>
                  <span className="text-[11px] text-muted-foreground block mt-1">Used: 2.1 GB / 8 GB</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">AI Workers Queue</span>
                  <span className="text-2xl font-black text-foreground">0 Backlog</span>
                  <span className="text-[11px] text-success font-bold block mt-1">All Workers Active</span>
                </div>
              </div>
            </div>
          )}

          {/* COMPLIANCE & GOVERNANCE */}
          {currentPage === 'compliance' && (
            <div className="space-y-6">
              <div className="bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Module 7: Compliance & Governance</div>
                <h1 className="text-xl font-black text-foreground">DPDP 2023 & Responsible AI Governance</h1>
                <p className="text-xs text-muted-foreground">Security risk registry, data minimization, and audit trail validation.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">DPDP Act Compliance</span>
                  <span className="text-2xl font-black text-success">100% Compliant</span>
                  <span className="text-[11px] text-muted-foreground block mt-1">PII masking active across logs</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">AI Model Registry</span>
                  <span className="text-2xl font-black text-primary">24 Audited</span>
                  <span className="text-[11px] text-primary font-bold block mt-1">Model cards & fairness verified</span>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border">
                  <span className="text-xs text-muted-foreground font-medium block">Open Risk Items</span>
                  <span className="text-2xl font-black text-foreground">0 Critical</span>
                  <span className="text-[11px] text-success font-bold block mt-1">All audit criteria passed</span>
                </div>
              </div>
            </div>
          )}

          {/* REPORTS & ANALYTICS */}
          {(currentPage === 'reports-analytics' || currentPage === 'bi-reporting') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div>
                  <div className="text-xs font-bold text-primary uppercase tracking-wider">Reports & BI Exports</div>
                  <h1 className="text-xl font-black text-foreground">State Analytics Export Centre</h1>
                  <p className="text-xs text-muted-foreground">Generate executive summaries and structured CSV/Excel reports.</p>
                </div>
                <button
                  onClick={() => setIsGenerateReportModalOpen(true)}
                  className="px-4 py-2 bg-primary hover:bg-primary text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Generate New Report</span>
                </button>
              </div>

              <div className="bg-card rounded-2xl border border-border p-4">
                <h3 className="font-bold text-sm text-foreground mb-3">Available Intelligence Reports</h3>
                <div className="space-y-2">
                  {[
                    { title: 'Statewide SLA Compliance Monthly Digest (October 2026)', date: '01 Nov 2026', size: '2.4 MB PDF' },
                    { title: 'AI Model Inference & RAG Performance Audit v2.4', date: '31 Oct 2026', size: '1.8 MB PDF' },
                    { title: 'District-wise Application Backlog & Workload Forecast', date: '28 Oct 2026', size: '4.1 MB XLSX' },
                    { title: 'Citizen Grievance Topic & Sentiment NLP Breakdown', date: '25 Oct 2026', size: '1.2 MB CSV' },
                  ].map((rep, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-border flex items-center justify-between hover:bg-secondary text-xs">
                      <div>
                        <span className="font-bold text-foreground block">{rep.title}</span>
                        <span className="text-[11px] text-muted-foreground">Generated on {rep.date} • {rep.size}</span>
                      </div>
                      <button 
                        onClick={() => triggerActionNotice(`Downloaded ${rep.title}`)}
                        className="p-2 text-primary hover:bg-primary/10 rounded-lg flex items-center gap-1 font-semibold"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI ASSISTANT WORKSPACE */}
          {currentPage === 'ai-assistant' && (
            <div className="space-y-4">
              <div className="bg-card p-4 rounded-2xl border border-border shadow-2xs">
                <div className="text-xs font-bold text-primary uppercase tracking-wider">AI Analytical Assistant</div>
                <h1 className="text-xl font-black text-foreground">GovAI Analytical Intelligence Assistant</h1>
                <p className="text-xs text-muted-foreground">Ask natural language questions on service trends, delay risks, and official state guidelines.</p>
              </div>

              <div className="bg-card p-6 rounded-2xl border border-border text-center space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
                  <Bot className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-foreground text-sm">Need deep insights or cross-department summaries?</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Click below to open the dedicated full-screen bilingual GovAI analytical assistant with source citations.
                </p>
                <button
                  onClick={() => onOpenAIAssistant?.()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Launch Ask GovAI Assistant</span>
                </button>
              </div>
            </div>
          )}

          {/* DEPARTMENT INTELLIGENCE */}
          {currentPage === 'department-intel' && (
            <div className="space-y-5">
              <div className="bg-card p-5 rounded-2xl border border-border">
                <div className="text-xs font-bold text-[color:var(--portal-analytics)] uppercase tracking-wider mb-1">Department Intelligence</div>
                <h1 className="text-xl font-black text-foreground">Department-wise Performance Intelligence</h1>
                <p className="text-xs text-muted-foreground">Cross-department KPI tracking, SLA compliance, and resource utilisation across Tamil Nadu government departments</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Departments Tracked', value: '38', sub: 'State-level', color: 'bg-[color-mix(in_oklab,var(--portal-analytics)_12%,transparent)] text-[color:var(--portal-analytics)] border-teal-200' },
                  { label: 'Avg SLA Compliance', value: '87.4%', sub: '+2.1% QoQ', color: 'bg-success/10 text-success border-emerald-200' },
                  { label: 'Pending Applications', value: '1.42L', sub: 'Across all depts', color: 'bg-warning/10 text-warning border-amber-200' },
                  { label: 'AI Adoption Score', value: '64/100', sub: '12 depts > 70', color: 'bg-primary/10 text-primary border-primary/25' },
                ].map((m, i) => (
                  <div key={i} className={`p-4 rounded-2xl border ${m.color}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider block mb-1">{m.label}</span>
                    <span className="text-2xl font-black block">{m.value}</span>
                    <span className="text-[10px] opacity-70">{m.sub}</span>
                  </div>
                ))}
              </div>

              <div className="bg-card rounded-2xl border border-border overflow-hidden">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[color:var(--portal-analytics)]" />
                    <span>Department Performance Matrix</span>
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-secondary text-muted-foreground font-bold">
                      <tr>
                        <th className="text-left p-3">Department</th>
                        <th className="text-center p-3">Services</th>
                        <th className="text-center p-3">SLA %</th>
                        <th className="text-center p-3">Pending</th>
                        <th className="text-center p-3">AI Score</th>
                        <th className="text-center p-3">Rating</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { dept: 'Revenue Department', services: 24, sla: 91.2, pending: 18420, ai: 78, rating: 'A' },
                        { dept: 'Social Welfare Department', services: 31, sla: 88.7, pending: 24150, ai: 71, rating: 'A' },
                        { dept: 'Transport Department', services: 18, sla: 85.3, pending: 12800, ai: 65, rating: 'B+' },
                        { dept: 'Health & Family Welfare', services: 22, sla: 82.1, pending: 31200, ai: 58, rating: 'B' },
                        { dept: 'Education Department', services: 15, sla: 89.5, pending: 8900, ai: 72, rating: 'A' },
                        { dept: 'Town & Country Planning', services: 12, sla: 76.4, pending: 15600, ai: 45, rating: 'C+' },
                        { dept: 'Labour Department', services: 14, sla: 84.2, pending: 9400, ai: 62, rating: 'B' },
                        { dept: 'Registration Department', services: 8, sla: 93.8, pending: 5200, ai: 82, rating: 'A+' },
                      ].map((d, i) => (
                        <tr key={i} className="hover:bg-secondary">
                          <td className="p-3 font-bold text-foreground">{d.dept}</td>
                          <td className="p-3 text-center">{d.services}</td>
                          <td className="p-3 text-center">
                            <span className={`font-bold ${d.sla >= 90 ? 'text-success' : d.sla >= 80 ? 'text-warning' : 'text-rose-700'}`}>
                              {d.sla}%
                            </span>
                          </td>
                          <td className="p-3 text-center font-mono">{d.pending.toLocaleString()}</td>
                          <td className="p-3 text-center">{d.ai}/100</td>
                          <td className="p-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              d.rating.startsWith('A') ? 'bg-success/15 text-success' :
                              d.rating.startsWith('B') ? 'bg-info/15 text-info' :
                              'bg-warning/15 text-warning'
                            }`}>{d.rating}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* DISTRICT INTELLIGENCE */}
          {currentPage === 'district-intel' && (
            <div className="space-y-5">
              <div className="bg-card p-5 rounded-2xl border border-border">
                <div className="text-xs font-bold text-[color:var(--portal-analytics)] uppercase tracking-wider mb-1">District Intelligence</div>
                <h1 className="text-xl font-black text-foreground">District-wise Governance Analytics</h1>
                <p className="text-xs text-muted-foreground">Service delivery performance, citizen satisfaction, and infrastructure metrics across Tamil Nadu's 38 districts</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Districts Monitored', value: '38', sub: 'All TN districts', color: 'bg-[color-mix(in_oklab,var(--portal-analytics)_12%,transparent)] text-[color:var(--portal-analytics)] border-teal-200' },
                  { label: 'Top Performer', value: 'Coimbatore', sub: '96.1% SLA', color: 'bg-success/10 text-success border-emerald-200' },
                  { label: 'Needs Attention', value: '4 Districts', sub: 'SLA < 75%', color: 'bg-rose-50 text-rose-700 border-rose-200' },
                  { label: 'Citizen Satisfaction', value: '4.1/5', sub: 'State average', color: 'bg-primary/10 text-primary border-primary/25' },
                ].map((m, i) => (
                  <div key={i} className={`p-4 rounded-2xl border ${m.color}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider block mb-1">{m.label}</span>
                    <span className="text-2xl font-black block">{m.value}</span>
                    <span className="text-[10px] opacity-70">{m.sub}</span>
                  </div>
                ))}
              </div>

              <div className="bg-card rounded-2xl border border-border overflow-hidden">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[color:var(--portal-analytics)]" />
                    <span>District Performance League Table</span>
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-secondary text-muted-foreground font-bold">
                      <tr>
                        <th className="text-left p-3">Rank</th>
                        <th className="text-left p-3">District</th>
                        <th className="text-center p-3">SLA %</th>
                        <th className="text-center p-3">Applications</th>
                        <th className="text-center p-3">Satisfaction</th>
                        <th className="text-center p-3">Digital %</th>
                        <th className="text-center p-3">Trend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { rank: 1, name: 'Coimbatore', sla: 96.1, apps: 42800, sat: 4.6, digital: 89 },
                        { rank: 2, name: 'Chennai', sla: 94.8, apps: 128400, sat: 4.4, digital: 92 },
                        { rank: 3, name: 'Madurai', sla: 93.2, apps: 38200, sat: 4.3, digital: 81 },
                        { rank: 4, name: 'Tiruchirappalli', sla: 91.7, apps: 28900, sat: 4.2, digital: 78 },
                        { rank: 5, name: 'Salem', sla: 90.4, apps: 24100, sat: 4.1, digital: 74 },
                        { rank: 6, name: 'Kanchipuram', sla: 89.1, apps: 31500, sat: 4.0, digital: 76 },
                        { rank: 7, name: 'Thanjavur', sla: 87.6, apps: 19800, sat: 3.9, digital: 71 },
                        { rank: 8, name: 'Erode', sla: 86.3, apps: 18200, sat: 3.8, digital: 68 },
                        { rank: 9, name: 'Vellore', sla: 84.9, apps: 22100, sat: 3.7, digital: 65 },
                        { rank: 10, name: 'Tirunelveli', sla: 83.5, apps: 20400, sat: 3.6, digital: 63 },
                      ].map((d, i) => (
                        <tr key={i} className="hover:bg-secondary">
                          <td className="p-3 font-bold text-muted-foreground">#{d.rank}</td>
                          <td className="p-3 font-bold text-foreground">{d.name}</td>
                          <td className="p-3 text-center">
                            <span className={`font-bold ${d.sla >= 90 ? 'text-success' : d.sla >= 80 ? 'text-warning' : 'text-rose-700'}`}>
                              {d.sla}%
                            </span>
                          </td>
                          <td className="p-3 text-center font-mono">{d.apps.toLocaleString()}</td>
                          <td className="p-3 text-center font-bold text-primary">{d.sat}/5</td>
                          <td className="p-3 text-center">{d.digital}%</td>
                          <td className="p-3 text-center">
                            <TrendingUp className={`w-3.5 h-3.5 inline ${d.rank <= 5 ? 'text-success' : 'text-amber-500'}`} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* INTEGRATIONS HUB */}
          {currentPage === 'integrations-hub' && (
            <div className="space-y-5">
              <div className="bg-card p-5 rounded-2xl border border-border">
                <div className="text-xs font-bold text-[color:var(--portal-analytics)] uppercase tracking-wider mb-1">Integrations Hub</div>
                <h1 className="text-xl font-black text-foreground">System Integrations & API Gateway</h1>
                <p className="text-xs text-muted-foreground">Connected external systems, API health, data pipeline status, and third-party integrations feeding the analytics engine</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Configured Integrations', value: String(integrationsList.filter((i: any) => i.is_configured).length), sub: `of ${integrationsList.length} registered`, color: 'bg-[color-mix(in_oklab,var(--portal-analytics)_12%,transparent)] text-[color:var(--portal-analytics)] border-teal-200' },
                  { label: 'Awaiting Credentials', value: String(integrationsList.filter((i: any) => !i.is_configured).length), sub: 'Not configured', color: 'bg-warning/10 text-warning border-amber-200' },
                  { label: 'Departments Tracked', value: deptList.length ? String(deptList.length) : '—', sub: 'Reporting analytics', color: 'bg-success/10 text-success border-emerald-200' },
                  { label: 'Applications Recorded', value: govSummary?.kpi_overview ? String(govSummary.kpi_overview.total_applications) : '—', sub: 'Across all services', color: 'bg-primary/10 text-primary border-primary/25' },
                ].map((m, i) => (
                  <div key={i} className={`p-4 rounded-2xl border ${m.color}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider block mb-1">{m.label}</span>
                    <span className="text-2xl font-black block">{m.value}</span>
                    <span className="text-[10px] opacity-70">{m.sub}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-card rounded-2xl border border-border overflow-hidden">
                  <div className="p-4 border-b border-border">
                    <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                      <Server className="w-4 h-4 text-[color:var(--portal-analytics)]" />
                      <span>Connected Systems</span>
                    </h3>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {integrationsList.length === 0 && (
                      <div className="p-3 text-xs text-muted-foreground">Loading connector status…</div>
                    )}
                    {/* Real adapter state. Latency is not measured, so none is shown. */}
                    {integrationsList.map((s: any, i: number) => (
                      <div key={i} className="p-3 flex items-center justify-between hover:bg-secondary">
                        <div>
                          <span className="text-xs font-bold text-foreground block">{s.name}</span>
                          <span className="text-[10px] text-muted-foreground">{s.category ?? s.purpose}</span>
                        </div>
                        <div className="flex items-center gap-3 text-[10px]">
                          <span className={`px-2 py-0.5 rounded-full font-bold ${
                            s.is_configured ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'
                          }`}>{s.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card rounded-2xl border border-border overflow-hidden">
                  <div className="p-4 border-b border-border">
                    <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[color:var(--portal-analytics)]" />
                      <span>Data Pipelines</span>
                    </h3>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {[
                      { name: 'Application Ingestion Pipeline', freq: 'Real-time', records: '48.2K/day', status: 'RUNNING' },
                      { name: 'Document OCR & Extraction', freq: 'Real-time', records: '12.8K/day', status: 'RUNNING' },
                      { name: 'Citizen Sentiment Aggregator', freq: 'Hourly', records: '2.4K/batch', status: 'RUNNING' },
                      { name: 'Fraud Signal Detector', freq: 'Every 15min', records: '890/batch', status: 'RUNNING' },
                      { name: 'SLA Compliance Calculator', freq: 'Every 30min', records: '38 depts', status: 'RUNNING' },
                      { name: 'Financial Reconciliation', freq: 'Daily 2:00 AM', records: '1.2M records', status: 'DEGRADED' },
                      { name: 'District KPI Aggregator', freq: 'Daily 4:00 AM', records: '38 districts', status: 'RUNNING' },
                      { name: 'AI Model Retraining Pipeline', freq: 'Weekly', records: '6 models', status: 'SCHEDULED' },
                    ].map((p, i) => (
                      <div key={i} className="p-3 flex items-center justify-between hover:bg-secondary">
                        <div>
                          <span className="text-xs font-bold text-foreground block">{p.name}</span>
                          <span className="text-[10px] text-muted-foreground">{p.freq} · {p.records}</span>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          p.status === 'RUNNING' ? 'bg-success/15 text-success' :
                          p.status === 'DEGRADED' ? 'bg-warning/15 text-warning' :
                          'bg-info/15 text-info'
                        }`}>{p.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* HELP & DOCUMENTATION */}
          {currentPage === 'help-documentation' && (
            <div className="bg-card p-6 rounded-2xl border border-border space-y-4">
              <div className="text-xs font-bold text-primary uppercase tracking-wider">Developer & Officer Guide</div>
              <h1 className="text-xl font-black text-foreground">GovAI Nexus AI & Analytics Architecture Documentation</h1>
              <p className="text-xs text-muted-foreground leading-relaxed">
                The AI & Analytics Centre provides centralized state-level intelligence for Tamil Nadu. Built on a Python FastAPI backend with pgvector semantic retrieval, Scikit-learn / XGBoost prediction models, and React 19 frontend dashboards.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 text-xs">
                <div className="p-3 border border-border rounded-xl">
                  <strong className="block text-foreground mb-1">RAG Grounding Pipeline:</strong>
                  Official G.O.s and guidelines are chunked with semantic boundaries, encoded via BGE-M3 1024-dimension embeddings, and stored in pgvector with HNSW indexing.
                </div>
                <div className="p-3 border border-border rounded-xl">
                  <strong className="block text-foreground mb-1">Predictive Delay Models:</strong>
                  Application processing delays are computed using historical office workloads, service complexity, and queue depth, predicting SLA breaches before they occur.
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* 4. INTERACTIVE MODALS                                                     */}
      {/* ========================================================================= */}
      {/* MODAL 1: Upload Document */}
      {isUploadDocModalOpen && (
        <div className="fixed inset-0 bg-[oklch(0.18_0.03_278)]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-border animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-foreground">Ingest Document into AI Knowledge Base</h3>
              </div>
              <button onClick={() => setIsUploadDocModalOpen(false)} className="text-muted-foreground hover:text-muted-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 my-4 text-xs">
              <div>
                <label className="font-semibold text-foreground block mb-1">Document Title / G.O. Number *</label>
                <input 
                  type="text" 
                  value={docName} 
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="e.g. G.O. (Ms) No. 248 - Revenue Department Guidelines"
                  className="w-full border border-border rounded-xl px-3 py-2 text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring" 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1">Department</label>
                  <select 
                    value={docDept} 
                    onChange={(e) => setDocDept(e.target.value)}
                    className="w-full border border-border rounded-xl px-2.5 py-2 text-foreground bg-card"
                  >
                    <option>Revenue Department</option>
                    <option>Social Welfare Department</option>
                    <option>Transport Department</option>
                    <option>Town & Country Planning</option>
                    <option>Health & Family Welfare</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1">Category</label>
                  <select 
                    value={docCategory} 
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="w-full border border-border rounded-xl px-2.5 py-2 text-foreground bg-card"
                  >
                    <option>Government Orders</option>
                    <option>Citizen Charters</option>
                    <option>Eligibility Directives</option>
                    <option>Scheme Guidelines</option>
                  </select>
                </div>
              </div>

              {/* Upload Drag & Drop Box */}
              <div className="border-2 border-dashed border-primary/25 rounded-2xl p-6 text-center bg-primary/10">
                <FileText className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <p className="font-semibold text-foreground">Drag & drop official PDF, DOCX or TXT</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Maximum size 50 MB • Scanned PDFs processed via OCR</p>
              </div>

              {isIngesting && (
                <div className="p-3 bg-primary/10 rounded-xl border border-primary/25 text-primary font-medium flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-primary animate-spin" />
                  <span>{ingestionStage}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
              <button 
                onClick={() => setIsUploadDocModalOpen(false)}
                className="px-4 py-2 rounded-xl text-muted-foreground hover:bg-secondary font-semibold text-xs"
              >
                Cancel
              </button>
              <button 
                onClick={handleSimulateIngestion}
                disabled={isIngesting}
                className="px-5 py-2 rounded-xl bg-primary hover:bg-primary text-white font-bold text-xs shadow-xs"
              >
                {isIngesting ? 'Processing Ingestion...' : 'Start Ingestion & Embedding'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Run Prediction */}
      {isRunPredictionModalOpen && (
        <div className="fixed inset-0 bg-[oklch(0.18_0.03_278)]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-3xl max-w-md w-full p-6 shadow-2xl border border-border animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h3 className="font-bold text-sm text-foreground">Execute ML Predictive Pipeline</h3>
              </div>
              <button onClick={() => setIsRunPredictionModalOpen(false)} className="text-muted-foreground hover:text-muted-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 my-4 text-xs">
              <div>
                <label className="font-semibold text-foreground block mb-1">Select Prediction Model</label>
                <select 
                  value={predictionModelType}
                  onChange={(e) => setPredictionModelType(e.target.value)}
                  className="w-full border border-border rounded-xl px-3 py-2 text-foreground bg-card"
                >
                  <option value="delay-risk">Application Delay Risk (XGBoost v2.3)</option>
                  <option value="demand-surge">Service Demand Forecasting (Prophet-ML)</option>
                  <option value="workload-forecast">Department Workload Capacity (RandomForest)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Target Department Scope</label>
                <select className="w-full border border-border rounded-xl px-3 py-2 text-foreground bg-card">
                  <option>All 46 Departments</option>
                  <option>Revenue Department</option>
                  <option>Transport Department</option>
                  <option>Social Welfare</option>
                </select>
              </div>

              <div className="p-3 bg-info/10 rounded-xl border border-blue-200 text-blue-900 text-[11px]">
                ℹ️ Runs asynchronous background worker job across current operational records. Output will be saved to <code className="font-mono">prediction_results</code> table.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
              <button 
                onClick={() => setIsRunPredictionModalOpen(false)}
                className="px-4 py-2 rounded-xl text-muted-foreground hover:bg-secondary font-semibold text-xs"
              >
                Cancel
              </button>
              <button 
                onClick={handleExecutePrediction}
                disabled={isRunningPrediction}
                className="px-5 py-2 rounded-xl bg-primary hover:bg-primary text-white font-bold text-xs shadow-xs"
              >
                {isRunningPrediction ? 'Executing Pipeline...' : 'Run Pipeline Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Generate Report */}
      {isGenerateReportModalOpen && (
        <div className="fixed inset-0 bg-[oklch(0.18_0.03_278)]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-3xl max-w-md w-full p-6 shadow-2xl border border-border animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-primary" />
                <h3 className="font-bold text-sm text-foreground">Generate Intelligence Report</h3>
              </div>
              <button onClick={() => setIsGenerateReportModalOpen(false)} className="text-muted-foreground hover:text-muted-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 my-4 text-xs">
              <div>
                <label className="font-semibold text-foreground block mb-1">Report Category</label>
                <select 
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full border border-border rounded-xl px-3 py-2 text-foreground bg-card"
                >
                  <option>AI Platform & RAG Performance</option>
                  <option>SLA Delay Risk Digest</option>
                  <option>Service Demand Forecast Report</option>
                  <option>Anomaly Investigation Summary</option>
                  <option>Citizen Sentiment & Grievance NLP</option>
                  <option>DPDP Compliance & Audit Log</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1">Export Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {['PDF', 'Excel (XLSX)', 'CSV'].map(fmt => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setReportFormat(fmt)}
                      className={`py-2 px-3 rounded-xl border text-center font-bold text-xs transition-all ${
                        reportFormat === fmt ? 'border-primary bg-primary/10 text-primary' : 'border-border text-foreground hover:bg-secondary'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
              <button 
                onClick={() => setIsGenerateReportModalOpen(false)}
                className="px-4 py-2 rounded-xl text-muted-foreground hover:bg-secondary font-semibold text-xs"
              >
                Cancel
              </button>
              <button 
                onClick={handleExportReport}
                disabled={isExporting}
                className="px-5 py-2 rounded-xl bg-primary hover:bg-primary text-white font-bold text-xs shadow-xs"
              >
                {isExporting ? 'Generating Report...' : 'Download Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Review Anomalies */}
      {isReviewAnomaliesModalOpen && (
        <div className="fixed inset-0 bg-[oklch(0.18_0.03_278)]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-border animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-destructive" />
                <h3 className="font-bold text-sm text-foreground">Active Anomaly Review Queue (12 Alerts)</h3>
              </div>
              <button onClick={() => setIsReviewAnomaliesModalOpen(false)} className="text-muted-foreground hover:text-muted-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 my-4 max-h-80 overflow-y-auto text-xs">
              {[
                { id: 'ALT-1082', type: 'Unusual Processing Time', desc: '5 Community certificates approved in < 90 seconds from same IP', risk: 'High', method: 'Isolation Forest' },
                { id: 'ALT-1083', type: 'Duplicate Application Pattern', desc: '4 identical Aadhaar hashes submitted across 2 different taluks', risk: 'Critical', method: 'Fuzzy Matching' },
                { id: 'ALT-1084', type: 'Document Inconsistency', desc: 'Mismatched income slip font metadata vs standard revenue format', risk: 'Medium', method: 'OCR Anomaly' },
              ].map(alt => (
                <div key={alt.id} className="p-3 rounded-xl border border-border bg-secondary/50 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">{alt.id}: {alt.type}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        alt.risk === 'Critical' ? 'bg-destructive/15 text-destructive' : alt.risk === 'High' ? 'bg-warning/15 text-warning' : 'bg-info/15 text-info'
                      }`}>
                        {alt.risk}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">{alt.desc}</p>
                    <span className="text-[10px] text-muted-foreground mt-0.5 block">Method: {alt.method}</span>
                  </div>
                  <button 
                    onClick={() => {
                      triggerActionNotice(`Alert ${alt.id} assigned to human officer for evidence verification.`);
                      setIsReviewAnomaliesModalOpen(false);
                    }}
                    className="px-3 py-1 bg-card border border-border rounded-lg text-primary font-semibold hover:bg-primary/10 shrink-0"
                  >
                    Investigate
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-border">
              <button 
                onClick={() => setIsReviewAnomaliesModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-secondary hover:bg-muted font-bold text-xs text-foreground"
              >
                Close Queue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Manage AI Models */}
      {isManageModelsModalOpen && (
        <div className="fixed inset-0 bg-[oklch(0.18_0.03_278)]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-border animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-sm text-foreground">Manage 24 Active AI & ML Models</h3>
              </div>
              <button onClick={() => setIsManageModelsModalOpen(false)} className="text-muted-foreground hover:text-muted-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 my-4 max-h-80 overflow-y-auto text-xs">
              {[
                { name: 'Gemini 2.5 Flash / Interactions', type: 'LLM Orchestrator', status: 'Active', latency: '320ms' },
                { name: 'BGE-M3 Multilingual Vectorizer', type: 'Embedding (1024-d)', status: 'Active', latency: '42ms' },
                { name: 'XGBoost Delay Risk Classifier v2.3', type: 'Tabular ML', status: 'Active', latency: '12ms' },
                { name: 'IndicBERT / Muril Tamil NLP', type: 'Sentiment & Topic', status: 'Active', latency: '68ms' },
                { name: 'IsolationForest Anomaly Detector', type: 'Unsupervised Outlier', status: 'Active', latency: '18ms' },
              ].map((model, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-border flex items-center justify-between">
                  <div>
                    <span className="font-bold text-foreground block">{model.name}</span>
                    <span className="text-[11px] text-muted-foreground">{model.type} • Avg Latency: {model.latency}</span>
                  </div>
                  <span className="font-bold text-[11px] text-success bg-success/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    {model.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-border">
              <button 
                onClick={() => setIsManageModelsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-primary hover:bg-primary font-bold text-xs text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Icon
function LayoutDashboardIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      {...props} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <rect width="7" height="9" x="3" y="3" rx="1" />
      <rect width="7" height="5" x="14" y="3" rx="1" />
      <rect width="7" height="9" x="14" y="12" rx="1" />
      <rect width="7" height="5" x="3" y="16" rx="1" />
    </svg>
  );
}
