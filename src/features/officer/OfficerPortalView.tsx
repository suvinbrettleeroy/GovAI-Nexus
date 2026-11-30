import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, User, MapPin, Briefcase, Users, Calendar, 
  FileText, Hourglass, RefreshCw, CheckCircle2, XCircle, Clock, 
  Award, TrendingUp, BarChart2, PieChart, ShieldAlert, AlertTriangle, 
  ChevronRight, ChevronDown, ExternalLink, ArrowRight, Bell, Sparkles, 
  MessageSquare, HelpCircle, Check, Filter, Layers, Share2, Megaphone, 
  Gauge, FileSpreadsheet, KeyRound, LogOut, Search, Plus, Download, 
  Send, ShieldCheck, CheckSquare, Eye, Shield, Phone, Mail, RotateCcw, Settings
} from 'lucide-react';
import { OfficerPage, FraudAlertRecord, ApplicationRecord } from '../../types';
import { govApi, ComplaintRecord, TaskRecord, apiService } from '../../services/api';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { OfficerDashboardView } from './OfficerDashboardView';
import officerImg from '../../assets/images/officer_ias_portrait_1793721647657.jpg';

interface OfficerPortalViewProps {
  language: 'en' | 'ta';
  currentPage: OfficerPage;
  onNavigate: (page: OfficerPage) => void;
  onToggleLanguage?: (lang: 'en' | 'ta') => void;
  onAdjustFontSize?: (delta: number) => void;
  fontSize?: number;
  currentUser?: any;
  onLogout?: () => void;
  onOpenAuth?: (portal?: any, mode?: 'login' | 'signup') => void;
  onExitToPublic?: () => void;
  onOpenAIAssistant?: () => void;
}

export const OfficerPortalView: React.FC<OfficerPortalViewProps> = ({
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
  const displayName = currentUser?.name || 'District Officer';

  // Live notifications
  const [liveNotifications, setLiveNotifications] = useState<any[] | null>(null);

  useEffect(() => {
    apiService.getEmployeeNotifications().then(data => setLiveNotifications(data)).catch(() => {});
  }, []);

  // Navigation & Dropdown states
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isNotificationsOpen && !isProfileOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (isNotificationsOpen && notifRef.current && !notifRef.current.contains(e.target as Node)) setIsNotificationsOpen(false);
      if (isProfileOpen && profileRef.current && !profileRef.current.contains(e.target as Node)) setIsProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNotificationsOpen, isProfileOpen]);

  // Data Store
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlertRecord[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [talukFilter, setTalukFilter] = useState('ALL');

  // Selected Application for Supervisory Review
  const [selectedAppForReview, setSelectedAppForReview] = useState<ApplicationRecord | null>(null);
  const [supervisoryNote, setSupervisoryNote] = useState('');

  // Selected Anomaly Alert for Investigation
  const [selectedAlert, setSelectedAlert] = useState<FraudAlertRecord | null>(null);

  // New Department Announcement state
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    const apps = await govApi.getApplications();
    const alerts = await govApi.getFraudAlerts();
    const cmps = await govApi.getComplaints();
    setApplications(apps);
    setFraudAlerts(alerts);
    setComplaints(cmps);
  };

  const handleAlertAction = async (id: string, action: 'SHOW_CAUSE' | 'CLEAR') => {
    const newStatus = action === 'SHOW_CAUSE' ? 'ESCALATED' : 'CLEARED';
    await govApi.updateFraudAlertStatus(id, newStatus);
    setActionNotice(action === 'SHOW_CAUSE' 
      ? `Statutory Show-Cause Notice issued for Anomaly Alert ${id}. Freezing pending clearance.`
      : `Anomaly Alert ${id} reviewed and closed as verified legitimate case.`
    );
    await loadAllData();
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleSupervisoryDecision = async (appId: string, decision: 'APPROVED' | 'REJECTED' | 'REASSIGNED') => {
    if (decision === 'REASSIGNED') {
      setActionNotice(`Application ${appId} reassigned to Sriperumbudur Taluk Revenue Inspector.`);
    } else {
      await govApi.updateApplicationStatus(appId, decision);
      setActionNotice(`Executive Supervisory Order filed: Application ${appId} marked as ${decision}.`);
    }
    setSelectedAppForReview(null);
    await loadAllData();
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle) return;
    setIsAnnouncementModalOpen(false);
    setActionNotice(`Department Circular published and broadcasted to all 12 Taluk & Block offices.`);
    setAnnouncementTitle('');
    setAnnouncementBody('');
    setTimeout(() => setActionNotice(null), 3500);
  };

  // Navigation sidebar items
  const navItems: Array<{ type?: 'section'; label?: string; id?: OfficerPage; labelTa?: string; icon?: React.ReactNode }> = [
    { id: 'dashboard' as OfficerPage, label: 'Dashboard', labelTa: 'முகப்பு பலகை', icon: <Layers className="w-4 h-4" /> },
    { type: 'section', label: 'Case & Approvals' },
    { id: 'departments' as OfficerPage, label: 'Department Management', labelTa: 'துறை நிர்வாகம்', icon: <Building2 className="w-4 h-4" /> },
    { id: 'applications' as OfficerPage, label: 'Application Monitoring', labelTa: 'விண்ணப்ப கண்காணிப்பு', icon: <FileText className="w-4 h-4" /> },
    { id: 'employees' as OfficerPage, label: 'Employee Management', labelTa: 'ஊழியர் மேலாண்மை', icon: <Users className="w-4 h-4" /> },
    { id: 'workload' as OfficerPage, label: 'Workload Monitoring', labelTa: 'பணிச்சுமை கண்காணிப்பு', icon: <Gauge className="w-4 h-4" /> },
    { id: 'predictive' as OfficerPage, label: 'Predictive Analytics', labelTa: 'முன்னறிவிப்பு பகுப்பாய்வு', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'fraud-alerts' as OfficerPage, label: 'Fraud & Anomaly Alerts', labelTa: 'மோசடி & ஒழுங்கின்மை எச்சரிக்கைகள்', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'grievances' as OfficerPage, label: 'Citizen Grievances', labelTa: 'குடிமக்கள் குறைதீர்ப்பு', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'feedback' as OfficerPage, label: 'Citizen Feedback', labelTa: 'குடிமக்கள் கருத்துகள்', icon: <MessageSquare className="w-4 h-4" /> },
    { type: 'section', label: 'Department Operations' },
    { id: 'reports' as OfficerPage, label: 'Department Reports', labelTa: 'துறை அறிக்கைகள்', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'announcements' as OfficerPage, label: 'Announcements', labelTa: 'துறை அறிவிப்புகள்', icon: <Megaphone className="w-4 h-4" /> },
    { type: 'section', label: 'Officer Services' },
    { id: 'notifications' as OfficerPage, label: 'Notifications', labelTa: 'அறிவிப்புகள்', icon: <Bell className="w-4 h-4" /> },
    { id: 'help' as OfficerPage, label: 'Help & Resources', labelTa: 'உதவி & வழிகாட்டிகள்', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  // Quick Action routing
  const handleQuickAction = (actionKey: string) => {
    if (actionKey === 'applications') onNavigate('applications');
    else if (actionKey === 'workload') onNavigate('workload');
    else if (actionKey === 'employees') onNavigate('employees');
    else if (actionKey === 'reports') onNavigate('reports');
    else if (actionKey === 'predictive') onNavigate('predictive');
    else if (actionKey === 'fraud-alerts') onNavigate('fraud-alerts');
    else if (actionKey === 'announcements') setIsAnnouncementModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans antialiased">
      {/* ========================================================================= */}
      {/* UNIFIED HEADER (#1E0A00)                                                   */}
      {/* ========================================================================= */}
      <header
        className="sticky top-0 text-white h-14 px-4 flex items-center justify-between shrink-0 z-40 border-b border-white/10 backdrop-blur-xl"
        style={{
          background:
            'linear-gradient(100deg, oklch(0.19 0.04 42) 0%, color-mix(in oklab, var(--portal-officer) 30%, oklch(0.18 0.04 40)) 100%)',
        }}
      >
        {/* Left: TN Seal + GovAI Nexus */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-card/10 p-0.5 border border-background/20 shrink-0 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <img src="/assets/aistudio/image_5b30609e.png" alt="TN Seal" className="w-full h-full object-contain" />
          </div>
          <div className="cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <h1 className="font-bold text-sm text-white leading-tight">GovAI Nexus</h1>
            <p className="text-[10px] text-primary-foreground/60 font-medium leading-none">Tamil Nadu Government</p>
          </div>
          <span className="text-orange-900/60 text-sm hidden lg:inline mx-1">|</span>
          <p className="text-[10px] text-primary-foreground/60 hidden lg:inline">Digital Governance Platform</p>
        </div>

        {/* Center: Officer Portal badge + Search */}
        <div className="flex items-center gap-3 flex-1 max-w-2xl mx-4">
          <button className="bg-[var(--portal-officer)] text-white px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 shrink-0 hover:brightness-110 transition-colors">
            <Building2 className="w-3.5 h-3.5" />
            <span>{isTamil ? 'அதிகாரி போர்டல்' : 'Officer Portal'}</span>
          </button>
          <div className="flex-1 flex items-center justify-between gap-2 bg-card/10 border border-background/15 rounded-lg px-3 py-2">
            <div className="flex items-center gap-2 flex-1">
              <Search className="w-3.5 h-3.5 text-primary-foreground/60 shrink-0" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search applications, departments, employees, reports..." className="w-full bg-transparent text-xs text-white placeholder-orange-200/40 outline-none" />
            </div>
            <span className="text-[10px] text-primary-foreground/40 font-mono border border-background/20 px-1.5 py-0.5 rounded shrink-0">Ctrl + K</span>
          </div>
        </div>

        {/* Right: Language, Bell, User */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-card/10 rounded-lg overflow-hidden text-xs border border-background/10">
            <button onClick={() => onToggleLanguage && onToggleLanguage('ta')} className={`px-2.5 py-1.5 font-semibold transition-colors ${isTamil ? 'bg-[var(--portal-officer)] text-white' : 'text-primary-foreground/60 hover:text-white'}`}>தமிழ்</button>
            <button onClick={() => onToggleLanguage && onToggleLanguage('en')} className={`px-2.5 py-1.5 font-semibold transition-colors ${!isTamil ? 'bg-[var(--portal-officer)] text-white' : 'text-primary-foreground/60 hover:text-white'}`}>English</button>
          </div>

          <ThemeToggle className="border-background/15 bg-card/10 text-white hover:bg-card/20" />

          {/* Notification Bell */}
          <div ref={notifRef} className="relative">
            <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative p-2 rounded-lg hover:bg-card/10 text-primary-foreground/80 hover:text-white transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
              {!notificationsRead && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-white text-[9px] font-extrabold flex items-center justify-center border border-[#1E0A00]">
                {liveNotifications === null ? 12 : liveNotifications.filter((n: any) => !n.is_read).length}
              </span>}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-card text-foreground rounded-xl shadow-2xl border border-border z-50 p-4 space-y-3 transition-all duration-200">
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <h4 className="font-extrabold text-xs text-foreground">{notificationsRead ? 'Department Alerts' : `Department Alerts (${liveNotifications === null ? 12 : liveNotifications.filter((n: any) => !n.is_read).length} New)`}</h4>
                  {!notificationsRead && <span onClick={() => setNotificationsRead(true)} className="text-[10px] text-[var(--portal-officer)] font-bold cursor-pointer hover:underline">Mark all read</span>}
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-destructive/10 border border-destructive/25 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-rose-950">42 applications breached SLA</span><span className="text-[10px] text-muted-foreground/70">5 min ago</span></div>
                    <p className="text-[11px] text-muted-foreground">Income Certificate & Patta Services in Uthiramerur Taluk.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-warning/10 border border-warning/25 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-amber-950">Workload surge warning</span><span className="text-[10px] text-muted-foreground/70">12 min ago</span></div>
                    <p className="text-[11px] text-muted-foreground">Uthiramerur Taluk intake surged +38% this week.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-info/10 border border-info/25 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-blue-950">Anomaly Alert: Multiple submissions</span><span className="text-[10px] text-muted-foreground/70">40 min ago</span></div>
                    <p className="text-[11px] text-muted-foreground">Duplicate patta transfer applications from single IP block.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Officer Profile */}
          <div ref={profileRef} className="relative">
            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 hover:bg-card/10 py-1 px-2 rounded-xl transition-colors text-left cursor-pointer">
              <div className="w-7 h-7 rounded-full overflow-hidden border border-[color-mix(in_oklab,var(--portal-officer)_55%,transparent)]/50 shrink-0 bg-[color-mix(in_oklab,var(--portal-officer)_35%,transparent)]/40">
                <img src={officerImg} alt={displayName} className="w-full h-full object-cover" />
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="flex items-center gap-1 font-bold text-xs text-white"><span>{displayName}</span><ChevronDown className="w-3 h-3 text-primary-foreground/60" /></div>
                <span className="text-[10px] text-primary-foreground/60 block">{currentUser?.designation || 'District Officer'}</span>
              </div>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-card text-foreground rounded-xl shadow-2xl border border-border z-50 p-4 space-y-3">
                <div className="flex items-center gap-3 border-b border-border/60 pb-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-[color-mix(in_oklab,var(--portal-officer)_55%,transparent)] shrink-0">
                    <img src={officerImg} alt={displayName} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-foreground">{displayName}</h5>
                    <p className="text-[10px] text-muted-foreground">{currentUser?.designation || 'District Officer'}</p>
                    <p className="text-[9px] text-[var(--portal-officer)] font-medium">{currentUser?.department || 'Revenue Dept'}{currentUser?.district ? ` · ${currentUser.district}` : ''}</p>
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <button
                    onClick={() => { setIsProfileOpen(false); onNavigate('profile'); }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-primary/8 text-foreground/90 font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-primary" />
                    <span>{isTamil ? 'அதிகாரி விவரங்கள்' : 'Officer Credentials & Posting'}</span>
                  </button>
                  <button
                    onClick={() => { setIsProfileOpen(false); onOpenAuth && onOpenAuth('officer', 'login'); }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-secondary text-foreground/90 font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{isTamil ? 'கணக்கை மாற்று' : 'Switch / Login Account'}</span>
                  </button>
                  <button
                    onClick={() => { setIsProfileOpen(false); onExitToPublic ? onExitToPublic() : (onLogout && onLogout()); }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-destructive/10 text-destructive font-medium flex items-center gap-2 border-t border-border/60 mt-1 pt-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-destructive" />
                    <span>{isTamil ? 'வெளியேறு (Public Portal)' : 'Exit to Public Portal'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Action Notification Banner */}
      {actionNotice && (
        <div className="bg-success text-white px-6 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md transition-all">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-white hover:text-emerald-100 font-bold ml-4">✕</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. MAIN BODY CONTAINER: Left Sidebar + Right Content Canvas                */}
      {/* ========================================================================= */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT NAVIGATION SIDEBAR */}
        <aside
          className="w-56 relative text-white flex flex-col shrink-0 min-h-[calc(100vh-56px)] border-r border-white/10 overflow-y-auto scrollbar-none"
          style={{
            background:
              'linear-gradient(170deg, oklch(0.2 0.04 42) 0%, color-mix(in oklab, var(--portal-officer) 30%, oklch(0.17 0.04 40)) 60%, oklch(0.15 0.03 40) 100%)',
          }}
        >
          <div className="py-3 px-2 space-y-0.5">
            {navItems.map((item, idx) => {
              if (item.type === 'section') {
                return (
                  <div key={`section-${idx}`} className="pt-3 pb-1 px-2">
                    <span className="text-[10px] font-semibold text-primary-foreground/40 uppercase tracking-widest">{item.label}</span>
                  </div>
                );
              }
              const isActive = (currentPage === item.id) ||
                (item.id === 'departments' && currentPage === 'department-management') ||
                (item.id === 'applications' && currentPage === 'application-monitoring') ||
                (item.id === 'employees' && currentPage === 'employee-management') ||
                (item.id === 'workload' && currentPage === 'workload-monitoring') ||
                (item.id === 'predictive' && currentPage === 'predictive-analytics') ||
                (item.id === 'grievances' && currentPage === 'citizen-grievances') ||
                (item.id === 'feedback' && currentPage === 'citizen-feedback') ||
                (item.id === 'reports' && currentPage === 'department-reports');

              return (
                <button
                  key={item.id}
                  onClick={() => item.id && onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[var(--portal-officer)] text-white shadow-md border-l-2 border-background/40'
                      : 'text-primary-foreground/70 hover:text-white hover:bg-card/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={isActive ? 'text-white' : 'text-primary-foreground/50 shrink-0'}>{item.icon}</span>
                    <span className="truncate">{isTamil ? item.labelTa : item.label}</span>
                  </div>
                  {item.id !== 'dashboard' && (
                    <ChevronRight className="w-3.5 h-3.5 text-primary-foreground/30 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* My Profile & Settings bottom button */}
          <div className="p-3 mt-auto border-t border-background/10">
            <button
              onClick={() => onNavigate('profile')}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-primary-foreground/70 hover:text-white hover:bg-card/10 hover:translate-x-1 transition-all duration-150 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden border border-[color-mix(in_oklab,var(--portal-officer)_55%,transparent)]/50 shrink-0 bg-[color-mix(in_oklab,var(--portal-officer)_35%,transparent)]/40">
                <img src={officerImg} alt={displayName} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-xs font-semibold text-white leading-tight">My Profile & Settings</div>
                <div className="text-[10px] text-primary-foreground/50 leading-none">{displayName}</div>
              </div>
              <Settings className="w-3.5 h-3.5 text-primary-foreground/30 shrink-0" />
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT CANVAS */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* ================================================================= */}
          {/* VIEW 1: OFFICER DASHBOARD (1-to-1 match to image_12cc6b00.png)     */}
          {/* ================================================================= */}
          {currentPage === 'dashboard' && (
            <OfficerDashboardView
              isTamil={isTamil}
              onNavigate={onNavigate}
              onOpenAIAssistant={onOpenAIAssistant || (() => {})}
              onQuickAction={handleQuickAction}
            />
          )}

          {/* ================================================================= */}
          {/* VIEW 2: DEPARTMENT MANAGEMENT                                     */}
          {/* ================================================================= */}
          {(currentPage === 'departments' || currentPage === 'department-management') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Officer Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Department Management</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Revenue Department Administration & Jurisdiction Overview
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    District Headquarters: Kanchipuram Collectorate · 12 Offices · 328 Active Personnel
                  </p>
                </div>
                <button
                  onClick={() => setIsAnnouncementModalOpen(true)}
                  className="px-4 py-2 bg-[var(--primary)] hover:bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Megaphone className="w-4 h-4" />
                  <span>Issue Department Circular</span>
                </button>
              </div>

              {/* 12 Offices Directory Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { name: 'Kanchipuram District Collectorate', type: 'District Headquarters', officer: 'Dr. R. Vijayakumar, IAS', staff: 58, status: 'Active' },
                  { name: 'Uthiramerur Taluk Office', type: 'Taluk Office', officer: 'S. Meenakshi (Tahsildar)', staff: 34, status: 'Active' },
                  { name: 'Walajabad Taluk Office', type: 'Taluk Office', officer: 'P. Balakrishnan (Tahsildar)', staff: 32, status: 'Active' },
                  { name: 'Sriperumbudur Taluk Office', type: 'Taluk Office', officer: 'M. Anand (Tahsildar)', staff: 42, status: 'Active' },
                  { name: 'Kundrathur Taluk Office', type: 'Taluk Office', officer: 'K. Geetha (Tahsildar)', staff: 36, status: 'Active' },
                  { name: 'Sub-Collector Office, Chengalpattu Border', type: 'Sub-Divisional Office', officer: 'V. Rajesh, DRO', staff: 24, status: 'Active' }
                ].map((off, idx) => (
                  <div key={idx} className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-primary bg-primary/8 px-2 py-0.5 rounded-full border border-primary/25">
                        {off.type}
                      </span>
                      <span className="text-[10px] font-bold text-success">● {off.status}</span>
                    </div>
                    <h4 className="font-extrabold text-sm text-foreground">{off.name}</h4>
                    <p className="text-xs text-muted-foreground">Officer In-Charge: <strong>{off.officer}</strong></p>
                    <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Active Staff: {off.staff}</span>
                      <button 
                        onClick={() => onNavigate('workload')}
                        className="text-primary hover:text-primary font-bold"
                      >
                        Monitor Load →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 3: APPLICATION MONITORING                                    */}
          {/* ================================================================= */}
          {(currentPage === 'applications' || currentPage === 'application-monitoring') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Officer Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Application Monitoring</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    District-Wide Supervisory Application Queue (6,842 Total)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Supervise caseworker throughput, review SLA escalations, and issue final digital approvals
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onNavigate('reports')}
                    className="px-3.5 py-2 border border-border hover:bg-secondary/50 text-foreground/90 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Queue</span>
                  </button>
                </div>
              </div>

              {/* Status Tabs */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {[
                  { id: 'ALL', label: 'All Applications (6,842)' },
                  { id: 'PENDING', label: 'Pending (1,428)' },
                  { id: 'UNDER_REVIEW', label: 'Under Review (2,096)' },
                  { id: 'APPROVED', label: 'Approved (3,064)' },
                  { id: 'REJECTED', label: 'Rejected (254)' },
                  { id: 'DELAYED', label: 'Delayed SLA (186)' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-[#102A43] text-white shadow-xs'
                        : 'bg-card text-foreground/90 border border-border hover:bg-secondary/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Applications Supervisory Table */}
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <div className="p-4 border-b border-border/60 flex flex-col sm:flex-row gap-3 justify-between items-center">
                  <div className="w-full sm:w-96 relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/70" />
                    <input
                      type="text"
                      placeholder="Search Application ID, Citizen, Service..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-border rounded-xl text-xs bg-secondary/50 focus:outline-hidden focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <span className="text-xs text-muted-foreground font-mono">Showing district records</span>
                </div>

                <table className="w-full text-left text-xs">
                  <thead className="bg-secondary/50 border-b border-border text-muted-foreground font-bold text-[11px] uppercase">
                    <tr>
                      <th className="py-3 px-4">Application ID</th>
                      <th className="py-3 px-4">Citizen Name</th>
                      <th className="py-3 px-4">Service</th>
                      <th className="py-3 px-4">Taluk Office</th>
                      <th className="py-3 px-4">Assigned To</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Supervisory Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {applications.slice(0, 8).map((app) => (
                      <tr key={app.id} className="hover:bg-primary/30 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-primary">{app.appNumber || app.id}</td>
                        <td className="py-3 px-4 font-semibold text-foreground">{app.applicantName}</td>
                        <td className="py-3 px-4 text-foreground/90">{app.serviceTitle}</td>
                        <td className="py-3 px-4 text-muted-foreground">{app.taluk || 'Uthiramerur'}</td>
                        <td className="py-3 px-4 text-muted-foreground font-medium">Suvin Brettlee (JA)</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            app.status === 'APPROVED' ? 'bg-success/12 text-success' :
                            app.status === 'REJECTED' ? 'bg-destructive/12 text-destructive' :
                            app.status === 'UNDER_REVIEW' ? 'bg-info/12 text-info' :
                            'bg-primary/12 text-primary'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedAppForReview(app)}
                            className="px-3 py-1 bg-primary/8 hover:bg-primary/12 text-primary font-bold rounded-lg cursor-pointer"
                          >
                            Supervise →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 4: EMPLOYEE & WORKLOAD MANAGEMENT                            */}
          {/* ================================================================= */}
          {(currentPage === 'employees' || currentPage === 'employee-management' || currentPage === 'workload' || currentPage === 'workload-monitoring') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Officer Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Employee & Workload Management</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    District Caseworker Workload & Capacity Rebalancing
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Monitoring 328 staff across 12 Revenue Offices · Balanced SLA load enforcement
                  </p>
                </div>
              </div>

              {/* Workload Roster */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { name: 'Suvin Brettlee Roy B.', role: 'Junior Assistant', office: 'Uthiramerur Taluk', assigned: 142, cleared: 24, sla: '96%', load: 'Balanced' },
                  { name: 'K. Ramanathan', role: 'VAO (Ward 4)', office: 'Uthiramerur Taluk', assigned: 89, cleared: 18, sla: '94%', load: 'Normal' },
                  { name: 'M. Selvakumar', role: 'Revenue Inspector', office: 'Walajabad Taluk', assigned: 215, cleared: 15, sla: '89%', load: 'High (Overloaded)' },
                  { name: 'P. Vignesh', role: 'Junior Assistant', office: 'Sriperumbudur Taluk', assigned: 198, cleared: 21, sla: '91%', load: 'High' },
                  { name: 'A. Subha', role: 'Junior Assistant', office: 'Kundrathur Taluk', assigned: 110, cleared: 28, sla: '97%', load: 'Normal' },
                  { name: 'S. Meenakshi', role: 'Tahsildar', office: 'Uthiramerur Taluk', assigned: 45, cleared: 32, sla: '99%', load: 'Normal' }
                ].map((emp, i) => (
                  <div key={i} className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        emp.load.includes('High') ? 'bg-destructive/12 text-destructive' : 'bg-success/12 text-success'
                      }`}>
                        {emp.load}
                      </span>
                      <span className="text-xs font-mono font-bold text-primary">{emp.sla} SLA</span>
                    </div>
                    <h4 className="font-extrabold text-sm text-foreground">{emp.name}</h4>
                    <p className="text-xs text-muted-foreground">{emp.role} · {emp.office}</p>
                    <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground font-bold">{emp.assigned} Active Queue</span>
                      <button
                        onClick={() => {
                          setActionNotice(`Initiated automated workload rebalancing for ${emp.name}.`);
                          setTimeout(() => setActionNotice(null), 3000);
                        }}
                        className="text-primary hover:text-primary font-bold cursor-pointer"
                      >
                        Rebalance →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 5: PREDICTIVE ANALYTICS CENTRE                               */}
          {/* ================================================================= */}
          {(currentPage === 'predictive' || currentPage === 'predictive-analytics') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                  <span>Officer Portal</span>
                  <span>›</span>
                  <span className="text-primary font-bold">Predictive Analytics</span>
                </div>
                <h2 className="text-xl font-extrabold text-foreground">
                  AI Demand Forecasting & SLA Delay Risk Engine
                </h2>
                <p className="text-xs text-muted-foreground">
                  Machine learning projections trained on 2.4M historic Tamil Nadu citizen service applications
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground">Forecasted Surge (30 Days)</span>
                    <TrendingUp className="w-4 h-4 text-success" />
                  </div>
                  <h3 className="text-2xl font-black text-foreground">+18.4% Demand</h3>
                  <p className="text-xs text-muted-foreground">
                    Anticipated spike in Income and Community certificates ahead of academic admissions cycle.
                  </p>
                </div>

                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground">SLA Breach Risk Alert</span>
                    <Clock className="w-4 h-4 text-warning" />
                  </div>
                  <h3 className="text-2xl font-black text-warning">142 at Risk</h3>
                  <p className="text-xs text-muted-foreground">
                    Applications at stage 'Document Verification' pending for &gt; 48 hours without caseworker note.
                  </p>
                </div>

                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground">Model Freshness</span>
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="text-2xl font-black text-primary">98.4% Accuracy</h3>
                  <p className="text-xs text-muted-foreground">
                    XGBoost v3.2 model recalibrated on 01 Nov 2026. Zero drift detected.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 6: FRAUD & ANOMALY ALERTS                                    */}
          {/* ================================================================= */}
          {currentPage === 'fraud-alerts' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Officer Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Fraud & Anomaly Intelligence</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Active Integrity & Irregularity Investigations
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    AI Isolation Forest detections for human verification. No automatic adverse action without review.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {fraudAlerts.map((alert) => (
                  <div key={alert.id} className="bg-card p-5 rounded-2xl border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary text-xs">{alert.alertNumber || alert.id}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          alert.riskScore > 80 ? 'bg-destructive/12 text-destructive' : 'bg-warning/12 text-warning'
                        }`}>
                          Risk Score: {alert.riskScore}%
                        </span>
                        <span className="text-xs text-muted-foreground">Category: {alert.category}</span>
                      </div>
                      <h4 className="font-extrabold text-sm text-foreground">{alert.entityType}: {alert.entityId}</h4>
                      <p className="text-xs text-muted-foreground">Unusual application submission frequency detected across multiple taluks in Kanchipuram.</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleAlertAction(alert.id, 'CLEAR')}
                        className="px-3 py-1.5 border border-border hover:bg-secondary/50 text-foreground/90 text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Clear as False Positive
                      </button>
                      <button
                        onClick={() => handleAlertAction(alert.id, 'SHOW_CAUSE')}
                        className="px-3.5 py-1.5 bg-destructive hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Issue Show-Cause</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 7: CITIZEN GRIEVANCES & FEEDBACK                             */}
          {/* ================================================================= */}
          {(currentPage === 'grievances' || currentPage === 'citizen-grievances' || currentPage === 'feedback' || currentPage === 'citizen-feedback') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                  <span>Officer Portal</span>
                  <span>›</span>
                  <span className="text-primary font-bold">Grievances & Citizen Feedback</span>
                </div>
                <h2 className="text-xl font-extrabold text-foreground">
                  Citizen Feedback Analysis & Escalated Grievance Desk
                </h2>
                <p className="text-xs text-muted-foreground">
                  268 Total Complaints filed across Kanchipuram Revenue Division · 46 Pending Resolution
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs text-center">
                  <span className="text-2xl font-black text-foreground">268</span>
                  <span className="text-xs text-muted-foreground block mt-1">Total Grievances</span>
                </div>
                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs text-center">
                  <span className="text-2xl font-black text-warning">46</span>
                  <span className="text-xs text-muted-foreground block mt-1">Pending Resolution</span>
                </div>
                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs text-center">
                  <span className="text-2xl font-black text-destructive">28</span>
                  <span className="text-xs text-muted-foreground block mt-1">Overdue (&gt; SLA)</span>
                </div>
                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs text-center">
                  <span className="text-2xl font-black text-success">194</span>
                  <span className="text-xs text-muted-foreground block mt-1">Resolved (ATR Filed)</span>
                </div>
              </div>

              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <div className="p-4 border-b border-border/60 flex items-center justify-between">
                  <h4 className="font-extrabold text-xs text-foreground">Escalated Grievances Awaiting District Action</h4>
                </div>
                <div className="divide-y divide-border/60 text-xs">
                  {complaints.slice(0, 5).map((cmp) => (
                    <div key={cmp.id} className="p-4 flex items-center justify-between hover:bg-secondary/50">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-primary">{cmp.complaintNumber}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-warning/12 text-warning">
                            {cmp.status}
                          </span>
                        </div>
                        <h5 className="font-bold text-foreground mt-1">{cmp.subject}</h5>
                        <p className="text-muted-foreground text-[11px]">{cmp.description}</p>
                      </div>
                      <button
                        onClick={() => {
                          setActionNotice(`Statutory Direction issued for grievance ${cmp.complaintNumber}.`);
                          setTimeout(() => setActionNotice(null), 3000);
                        }}
                        className="px-3 py-1.5 bg-primary/8 hover:bg-primary/12 text-primary font-bold rounded-xl cursor-pointer"
                      >
                        Issue Order →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 8: DEPARTMENT REPORTS                                        */}
          {/* ================================================================= */}
          {(currentPage === 'reports' || currentPage === 'department-reports') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Officer Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Department Reports</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    District Administrative Reports & Statistical Digests
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Signed and certified statistical digests for Tamil Nadu Secretariat reviews
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: 'Monthly District Revenue Clearance Report (PDF)', desc: 'Official certified breakdown of 6,842 applications across 12 Taluk & Sub-Divisional offices.', date: 'Oct 31, 2026' },
                  { title: 'Taluk-wise SLA Pendency & Breach Audit (Excel)', desc: 'Detailed log of all 186 applications delayed past statutory service limits with caseworker notes.', date: 'Daily 06:00 PM' },
                  { title: 'Executive Fraud & Anomaly Audit Summary', desc: 'Summary of 14 anomaly triggers reviewed and disposed under statutory inquiry.', date: 'Bi-Weekly' },
                  { title: 'Citizen Grievance Disposal & ATR Index', desc: '194 resolved petitions with Action Taken Reports (ATR) filed before District Collectorate.', date: 'Monthly' }
                ].map((rep, idx) => (
                  <div key={idx} className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                    <h4 className="font-extrabold text-sm text-foreground">{rep.title}</h4>
                    <p className="text-xs text-muted-foreground">{rep.desc}</p>
                    <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground/70 font-mono text-[11px]">{rep.date}</span>
                      <button
                        onClick={() => {
                          setActionNotice(`Report "${rep.title}" exported successfully.`);
                          setTimeout(() => setActionNotice(null), 3000);
                        }}
                        className="px-3 py-1 bg-primary/8 hover:bg-primary/12 text-primary font-bold rounded-lg cursor-pointer"
                      >
                        Download Report →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 9: ANNOUNCEMENTS, NOTIFICATIONS, HELP, PROFILE                */}
          {/* ================================================================= */}
          {currentPage === 'announcements' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-extrabold text-foreground">Official Department Announcements</h2>
                  <p className="text-xs text-muted-foreground">Broadcast administrative directions to all Taluk Tahsildars</p>
                </div>
                <button
                  onClick={() => setIsAnnouncementModalOpen(true)}
                  className="px-4 py-2 bg-[var(--primary)] text-white rounded-xl text-xs font-bold"
                >
                  Create Circular
                </button>
              </div>

              <div className="bg-card p-5 rounded-2xl border border-border space-y-3">
                <span className="text-xs font-mono font-bold text-primary">G.O. Ms. No. 214 – Revenue & Disaster Management</span>
                <h4 className="font-extrabold text-sm text-foreground">Implementation of Expedited Patta Sub-Division Timelines</h4>
                <p className="text-xs text-muted-foreground">All Taluk Tahsildars are directed to prioritize rural land survey applications under Special Scheme.</p>
              </div>
            </div>
          )}

          {currentPage === 'notifications' && (
            <div className="bg-card rounded-2xl p-6 border border-border shadow-xs space-y-4">
              <h2 className="text-xl font-extrabold text-foreground">Department Alerts & Escalations (12)</h2>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/25">
                  <span className="font-bold text-rose-950">42 applications breached SLA in Uthiramerur Taluk</span>
                </div>
                <div className="p-3 rounded-xl bg-warning/10 border border-warning/25">
                  <span className="font-bold text-amber-950">Workload surge +38% in Patta subdivision applications</span>
                </div>
              </div>
            </div>
          )}

          {currentPage === 'help' && (
            <div className="bg-card rounded-2xl p-6 border border-border shadow-xs space-y-4">
              <h2 className="text-xl font-extrabold text-foreground">Officer User Manual & Secretariat Guidelines</h2>
              <p className="text-xs text-muted-foreground">Standard operating guidelines for District Officers, HODs, and Tahsildars.</p>
              <div className="p-4 rounded-xl bg-primary/8 text-xs text-primary space-y-1">
                <span className="font-bold">Technical Secretariat Support Helpline:</span>
                <p className="font-mono text-primary font-bold">044-2567-0000 · state-officer-helpdesk@tn.gov.in</p>
              </div>
            </div>
          )}

          {(currentPage === 'profile' || currentPage === 'profile-settings') && (
            <div className="bg-card rounded-2xl p-6 border border-border shadow-xs flex flex-col md:flex-row gap-6 items-start">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-primary/45 shrink-0 shadow-md">
                <img src={officerImg} alt={displayName} className="w-full h-full object-cover" />
              </div>
              <div className="space-y-3 flex-1 text-xs">
                <div>
                  <h3 className="text-lg font-extrabold text-foreground">{displayName}</h3>
                  <p className="text-xs text-primary font-bold">{currentUser?.designation || 'District Officer (Revenue)'}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border/60">
                  <div>
                    <span className="text-muted-foreground/70 block text-[10px]">Office Posting</span>
                    <span className="font-bold text-foreground">Kanchipuram District Collectorate</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground/70 block text-[10px]">Administrative Jurisdiction</span>
                    <span className="font-bold text-foreground">Kanchipuram Revenue Division</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground/70 block text-[10px]">Digital Signature Certificate (DSC)</span>
                    <span className="text-success font-bold">✓ Active (Hardware USB Token Verified)</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* 4. SUPERVISORY REVIEW MODAL                                                */}
      {/* ========================================================================= */}
      {selectedAppForReview && (
        <div className="fixed inset-0 z-50 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl shadow-2xl max-w-xl w-full border border-border p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="font-extrabold text-sm text-foreground">Supervisory Review: {selectedAppForReview.appNumber || selectedAppForReview.id}</h3>
              <button onClick={() => setSelectedAppForReview(null)} className="text-muted-foreground/70 hover:text-foreground/90">✕</button>
            </div>

            <div className="space-y-2 bg-secondary/50 p-4 rounded-xl border border-border/60">
              <div><span className="text-muted-foreground/70">Applicant:</span> <strong className="text-foreground">{selectedAppForReview.applicantName}</strong></div>
              <div><span className="text-muted-foreground/70">Service:</span> <strong className="text-foreground">{selectedAppForReview.serviceTitle}</strong></div>
              <div><span className="text-muted-foreground/70">Assigned Caseworker:</span> <strong className="text-foreground">Suvin Brettlee Roy B. (Junior Assistant)</strong></div>
              <div><span className="text-muted-foreground/70">Current Status:</span> <strong className="text-primary">{selectedAppForReview.status}</strong></div>
            </div>

            <div>
              <label className="font-bold text-foreground/90 block mb-1">Supervisory Direction / Order Note</label>
              <textarea
                rows={3}
                placeholder="Enter executive instruction or clearance direction..."
                value={supervisoryNote}
                onChange={(e) => setSupervisoryNote(e.target.value)}
                className="w-full p-2.5 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
              ></textarea>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
              <button
                onClick={() => handleSupervisoryDecision(selectedAppForReview.id, 'REASSIGNED')}
                className="px-3.5 py-2 bg-warning/10 hover:bg-warning/12 text-warning font-bold rounded-xl border border-warning/25"
              >
                Reassign Officer
              </button>
              <button
                onClick={() => handleSupervisoryDecision(selectedAppForReview.id, 'REJECTED')}
                className="px-3.5 py-2 bg-destructive/10 hover:bg-destructive/12 text-destructive font-bold rounded-xl border border-destructive/25"
              >
                Reject
              </button>
              <button
                onClick={() => handleSupervisoryDecision(selectedAppForReview.id, 'APPROVED')}
                className="px-4 py-2 bg-success hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-xs"
              >
                Approve & e-Sign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. PUBLISH CIRCULAR / ANNOUNCEMENT MODAL                                   */}
      {/* ========================================================================= */}
      {isAnnouncementModalOpen && (
        <div className="fixed inset-0 z-50 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl shadow-2xl max-w-lg w-full border border-border p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-primary" />
                <span>Issue Department Circular</span>
              </h3>
              <button onClick={() => setIsAnnouncementModalOpen(false)} className="text-muted-foreground/70 hover:text-foreground/90">✕</button>
            </div>

            <form onSubmit={handlePublishAnnouncement} className="space-y-3">
              <div>
                <label className="font-bold text-foreground/90 block mb-1">Circular Title / Subject *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Special Revenue Camp for Patta Transfers"
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-bold text-foreground/90 block mb-1">Administrative Instructions</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter details and statutory timelines..."
                  value={announcementBody}
                  onChange={(e) => setAnnouncementBody(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setIsAnnouncementModalOpen(false)}
                  className="px-4 py-2 border border-border hover:bg-secondary text-foreground/90 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[var(--primary)] hover:bg-primary text-white font-extrabold rounded-xl shadow-xs"
                >
                  Broadcast Circular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
