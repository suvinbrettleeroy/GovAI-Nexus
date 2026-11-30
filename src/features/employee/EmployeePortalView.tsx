import React, { useState, useEffect, useRef } from 'react';
import { 
  User, Award, Briefcase, MapPin, Calendar, ArrowRight, 
  Layers, CheckCircle2, Hourglass, XCircle, Clock, ChevronRight, 
  ChevronDown, ChevronUp, TrendingUp, BarChart2, PieChart, ShieldAlert, 
  Bell, FileText, FileCheck, Car, Home, Users, Store, BookOpen, 
  AlertCircle, Download, Send, Search, Check, RefreshCw, Upload, 
  Eye, Filter, MessageSquare, Shield, CheckSquare, Plus, Trash2, 
  ExternalLink, Printer, KeyRound, LogOut, Phone, Mail, Building2, 
  HelpCircle, AlertTriangle, FileSpreadsheet, Sparkles, ShieldCheck, Settings
} from 'lucide-react';
import { EmployeePage, ApplicationRecord } from '../../types';
import { govApi, TaskRecord, ComplaintRecord, apiService } from '../../services/api';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { EmployeeDashboardView } from './EmployeeDashboardView';
import { DocumentVerificationView } from '../../components/DocumentVerificationView';
import karthikAvatarImg from '../../assets/images/karthik_avatar_1793708208375.jpg';

interface EmployeePortalViewProps {
  language: 'en' | 'ta';
  currentPage: EmployeePage;
  onNavigate: (page: EmployeePage) => void;
  onToggleLanguage?: (lang: 'en' | 'ta') => void;
  onAdjustFontSize?: (delta: number) => void;
  fontSize?: number;
  currentUser?: any;
  onLogout?: () => void;
  onOpenAuth?: (portal?: any, mode?: 'login' | 'signup') => void;
  onExitToPublic?: () => void;
  onOpenAIAssistant?: () => void;
}

export const EmployeePortalView: React.FC<EmployeePortalViewProps> = ({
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
  const displayName = currentUser?.name || 'Employee';
  const userInitials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase() || 'E';

  // Navigation state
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
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [serviceFilter, setServiceFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [liveNotifications, setLiveNotifications] = useState<any[] | null>(null);

  useEffect(() => {
    apiService.getEmployeeNotifications().then(data => setLiveNotifications(data)).catch(() => {});
  }, []);

  // Application Details Modal State
  const [selectedApp, setSelectedApp] = useState<ApplicationRecord | null>(null);
  const [modalActiveTab, setModalActiveTab] = useState<'details' | 'documents' | 'workflow' | 'notes' | 'communication'>('details');
  const [newInternalNote, setNewInternalNote] = useState('');
  const [officerNotes, setOfficerNotes] = useState<string[]>([
    'Applicant submitted valid family card copy. VAO physical inspection verified.',
    'Aadhaar name matches revenue register. Pending digital e-sign.'
  ]);

  // Citizen Communication Modal State
  const [isCommModalOpen, setIsCommModalOpen] = useState(false);
  const [commTargetApp, setCommTargetApp] = useState<ApplicationRecord | null>(null);
  const [commChannel, setCommChannel] = useState<'SMS' | 'WHATSAPP' | 'EMAIL' | 'PORTAL'>('SMS');
  const [commTemplate, setCommTemplate] = useState('doc_clarification');
  const [commMessage, setCommMessage] = useState(
    'GovAI TN: Discrepancy detected in your submitted Income Certificate. Please upload the self-declaration signed copy within 3 days.'
  );

  // Task creation state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskRecord['priority']>('HIGH');
  const [newTaskAssignee, setNewTaskAssignee] = useState('Suvin Brettlee Roy B. (Junior Assistant)');

  // Quick Action feedback modal
  const [quickActionModal, setQuickActionModal] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const apps = await govApi.getApplications();
    const tsks = await govApi.getTasks();
    const cmps = await govApi.getComplaints();
    setApplications(apps);
    setTasks(tsks);
    setComplaints(cmps);
  };

  const handleDecision = async (id: string, newStatus: ApplicationRecord['status']) => {
    await govApi.updateApplicationStatus(id, newStatus);
    setActionSuccessMsg(`Application ${id} status updated to ${newStatus}. Notification dispatched to citizen.`);
    await loadData();
    if (selectedApp && selectedApp.id === id) {
      setSelectedApp({ ...selectedApp, status: newStatus });
    }
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  const handleAddNote = () => {
    if (!newInternalNote.trim()) return;
    setOfficerNotes([newInternalNote, ...officerNotes]);
    setNewInternalNote('');
    setActionSuccessMsg('Internal caseworker note added to application audit trail.');
    setTimeout(() => setActionSuccessMsg(null), 3000);
  };

  const handleSendCommunication = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCommModalOpen(false);
    setActionSuccessMsg(`Official communication transmitted via ${commChannel} to citizen.`);
    setTimeout(() => setActionSuccessMsg(null), 3500);
  };

  const handleAdvanceTask = async (taskId: string, currentStatus: TaskRecord['status']) => {
    const nextStatusMap: Record<TaskRecord['status'], TaskRecord['status']> = {
      'TODO': 'IN_PROGRESS',
      'IN_PROGRESS': 'REVIEW',
      'REVIEW': 'COMPLETED',
      'COMPLETED': 'COMPLETED'
    };
    const nextStatus = nextStatusMap[currentStatus];
    await govApi.updateTaskStatus(taskId, nextStatus);
    await loadData();
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    await govApi.createTask({
      title: newTaskTitle,
      description: newTaskDesc,
      assignedTo: newTaskAssignee,
      status: 'TODO',
      priority: newTaskPriority,
      dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0]
    });
    setNewTaskTitle('');
    setNewTaskDesc('');
    setIsTaskModalOpen(false);
    await loadData();
    setActionSuccessMsg('Workflow task successfully dispatched to taluk team.');
    setTimeout(() => setActionSuccessMsg(null), 3000);
  };

  const handleQuickAction = (actionKey: string) => {
    if (actionKey === 'verify') {
      onNavigate('doc-verification');
    } else if (actionKey === 'process') {
      onNavigate('process-applications');
    } else if (actionKey === 'request') {
      if (applications.length > 0) {
        setCommTargetApp(applications[0]);
        setIsCommModalOpen(true);
      }
    } else if (actionKey === 'assign') {
      onNavigate('team-workload');
    } else if (actionKey === 'contact') {
      onNavigate('communications');
    } else if (actionKey === 'report') {
      onNavigate('reports');
    }
  };

  // Filter applications
  const filteredApps = applications.filter(a => {
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (serviceFilter !== 'ALL' && !a.serviceTitle.toLowerCase().includes(serviceFilter.toLowerCase())) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = a.appNumber.toLowerCase().includes(q) || a.id.toLowerCase().includes(q);
      const matchName = a.applicantName.toLowerCase().includes(q);
      const matchService = a.serviceTitle.toLowerCase().includes(q);
      if (!matchId && !matchName && !matchService) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans antialiased">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER                                         */}
      {/* ========================================================================= */}
      <header
        className="sticky top-0 text-white h-14 px-4 flex items-center justify-between shrink-0 z-40 border-b border-white/10 backdrop-blur-xl"
        style={{
          background:
            'linear-gradient(100deg, oklch(0.2 0.05 258) 0%, color-mix(in oklab, var(--portal-employee) 32%, oklch(0.19 0.05 256)) 100%)',
        }}
      >
        {/* Left: TN Seal + GovAI Nexus branding */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-card/10 p-0.5 border border-background/20 shrink-0 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <img src="/assets/aistudio/image_5b30609e.png" alt="TN Seal" className="w-full h-full object-contain" />
          </div>
          <div className="cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <h1 className="font-bold text-sm text-white leading-tight">GovAI Nexus</h1>
            <p className="text-[10px] text-muted-foreground/70 font-medium leading-none">Tamil Nadu Government</p>
          </div>
          <span className="text-muted-foreground text-sm hidden lg:inline mx-1">|</span>
          <p className="text-[10px] text-muted-foreground/70 hidden lg:inline">Digital Governance Platform</p>
        </div>

        {/* Center: Portal badge + Search */}
        <div className="flex items-center gap-3 flex-1 max-w-2xl mx-4">
          <button className="bg-[var(--portal-employee)] text-white px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 shrink-0 hover:brightness-110 transition-colors">
            <User className="w-3.5 h-3.5" />
            <span>Employee Portal</span>
          </button>
          <div className="flex-1 flex items-center justify-between gap-2 bg-card/10 border border-background/15 rounded-lg px-3 py-2">
            <div className="flex items-center gap-2 flex-1">
              <Search className="w-3.5 h-3.5 text-muted-foreground/70 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for applications, services, employees, files..."
                className="w-full bg-transparent text-xs text-white placeholder-slate-400 outline-none"
              />
            </div>
            <span className="text-[10px] text-muted-foreground font-mono border border-background/20 px-1.5 py-0.5 rounded shrink-0">Ctrl + K</span>
          </div>
        </div>

        {/* Right: Language, Bell, Sun, User */}
        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <div className="flex items-center bg-card/10 rounded-lg overflow-hidden text-xs border border-background/10">
            <button onClick={() => onToggleLanguage && onToggleLanguage('ta')} className={`px-2.5 py-1.5 transition-colors font-medium ${isTamil ? 'bg-[var(--portal-employee)] text-white' : 'text-muted-foreground/70 hover:text-white'}`}>தமிழ்</button>
            <button onClick={() => onToggleLanguage && onToggleLanguage('en')} className={`px-2.5 py-1.5 transition-colors font-medium ${!isTamil ? 'bg-[var(--portal-employee)] text-white' : 'text-muted-foreground/70 hover:text-white'}`}>English</button>
          </div>

          <ThemeToggle className="border-background/15 bg-card/10 text-white hover:bg-card/20" />

          {/* Notification Bell */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="relative p-2 rounded-lg hover:bg-card/10 text-muted-foreground/60 hover:text-white transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {!notificationsRead && <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-destructive text-white text-[10px] font-extrabold flex items-center justify-center">3</span>}
            </button>

            {/* Notifications Dropdown */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-card text-foreground rounded-xl shadow-2xl border border-border z-50 p-4 space-y-3 transition-all duration-200">
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <h4 className="font-bold text-sm text-foreground">{notificationsRead ? 'Desk Notifications' : 'Desk Notifications (3 New)'}</h4>
                  {!notificationsRead && <span onClick={() => setNotificationsRead(true)} className="text-xs text-[var(--portal-employee)] font-semibold cursor-pointer hover:underline">Mark all read</span>}
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-primary/60 border border-primary/25 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-primary">New application assigned</span>
                      <span className="text-[10px] text-muted-foreground/70">2 min ago</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">APP20261028934 – Income Certificate (Arun Kumar S.)</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-warning/60 border border-amber-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-950">SLA due in 2 days</span>
                      <span className="text-[10px] text-muted-foreground/70">15 min ago</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">APP20261027680 – Patta / Land Service (Ramesh T.)</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-info/60 border border-blue-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-950">Additional document uploaded</span>
                      <span className="text-[10px] text-muted-foreground/70">28 min ago</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">APP20261028317 – Driving Licence citizen uploaded Aadhaar</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-secondary/50 border border-border space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground">Department circular released</span>
                      <span className="text-[10px] text-muted-foreground/70">1 hr ago</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">G.O. Ms. No. 214 – Revenue & Disaster Management Dept.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 hover:bg-card/10 py-1.5 px-2 rounded-lg transition-colors text-left cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-background/30 bg-[var(--portal-employee)] flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-white">{userInitials}</span>
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="font-semibold text-xs text-white leading-tight">{displayName}</div>
                <div className="text-[10px] text-muted-foreground/70">▾</div>
              </div>
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-card text-foreground rounded-xl shadow-2xl border border-border z-50 p-3 space-y-1 transition-all duration-200">
                <div className="flex items-center gap-3 border-b border-border/60 pb-2 mb-1">
                  <div className="w-9 h-9 rounded-full bg-[var(--portal-employee)] flex items-center justify-center shrink-0"><span className="text-xs font-bold text-white">{userInitials}</span></div>
                  <div>
                    <h5 className="font-semibold text-sm text-foreground">{displayName}</h5>
                    <p className="text-[10px] text-muted-foreground">{currentUser?.designation || 'Government Employee'}</p>
                  </div>
                </div>
                <div className="space-y-0.5 text-xs">
                  <button onClick={() => { setIsProfileOpen(false); onNavigate('profile'); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-info/10 text-foreground/90 flex items-center gap-2"><User className="w-3.5 h-3.5 text-[var(--portal-employee)]" />My Profile</button>
                  <button onClick={() => { setIsProfileOpen(false); onOpenAuth && onOpenAuth('employee', 'login'); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-secondary text-foreground/90 flex items-center gap-2"><KeyRound className="w-3.5 h-3.5 text-muted-foreground" />Switch Account</button>
                  <div className="border-t border-border/60 pt-1 mt-1">
                    <button onClick={() => { setIsProfileOpen(false); onExitToPublic ? onExitToPublic() : (onLogout && onLogout()); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-destructive/10 text-destructive flex items-center gap-2"><LogOut className="w-3.5 h-3.5" />Exit Portal</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Action Success Toast */}
      {actionSuccessMsg && (
        <div className="bg-success text-white px-6 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md transition-all">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionSuccessMsg}</span>
          </div>
          <button onClick={() => setActionSuccessMsg(null)} className="text-white hover:text-emerald-100 font-bold ml-4">✕</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. MAIN BODY CONTAINER: Left Sidebar + Right Content Canvas                */}
      {/* ========================================================================= */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT NAVIGATION SIDEBAR (w-64) */}
        <aside
          className="w-56 relative text-white flex flex-col justify-between shrink-0 min-h-[calc(100vh-56px)] border-r border-white/10 overflow-y-auto scrollbar-none"
          style={{
            background:
              'linear-gradient(170deg, oklch(0.21 0.05 258) 0%, color-mix(in oklab, var(--portal-employee) 34%, oklch(0.18 0.05 256)) 60%, oklch(0.16 0.04 256) 100%)',
          }}
        >
          <div className="py-3 px-2 space-y-0.5">
            {/* Dashboard */}
            <button
              onClick={() => onNavigate('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                currentPage === 'dashboard'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md border-l-2 border-background/40'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>{isTamil ? 'முகப்பு பலகை' : 'Dashboard'}</span>
            </button>

            {/* WORK & SERVICES section */}
            <div className="pt-3 pb-1 px-2"><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Work & Services</span></div>

            {/* Application Processing */}
            <button
              onClick={() => onNavigate('applications')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                [
                  'applications', 'work-queue', 'pending-applications', 
                  'under-review', 'process-applications', 'approval-rejection'
                ].includes(currentPage)
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4" />
                <span>{isTamil ? 'விண்ணப்ப செயலாக்கம்' : 'Application Processing'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* 3. Document Verification */}
            <button
              onClick={() => onNavigate('doc-verification')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'doc-verification'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileCheck className="w-4 h-4" />
                <span>{isTamil ? 'ஆவண சரிபார்ப்பு' : 'Document Verification'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* 4. Service Requests */}
            <button
              onClick={() => onNavigate('service-requests')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'service-requests'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4" />
                <span>{isTamil ? 'சேவை கோரிக்கைகள்' : 'Service Requests'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* 5. Citizen Communications */}
            <button
              onClick={() => onNavigate('communications')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'communications'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4" />
                <span>{isTamil ? 'குடிமக்கள் தொடர்பு' : 'Citizen Communications'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* 6. Tasks & Workflow */}
            <button
              onClick={() => onNavigate('tasks')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'tasks'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <CheckSquare className="w-4 h-4" />
                <span>{isTamil ? 'பணிகள் & செயல்முறை' : 'Tasks & Workflow'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* 7. SLA & Performance */}
            <button
              onClick={() => onNavigate('sla-performance')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'sla-performance'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4" />
                <span>{isTamil ? 'SLA & செயல்திறன்' : 'SLA & Performance'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* 8. Reports & Analytics */}
            <button
              onClick={() => onNavigate('reports')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'reports'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart2 className="w-4 h-4" />
                <span>{isTamil ? 'அறிக்கைகள் & பகுப்பாய்வு' : 'Reports & Analytics'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* 9. Scheme & Services */}
            <button
              onClick={() => onNavigate('scheme-services')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'scheme-services'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4" />
                <span>{isTamil ? 'திட்டங்கள் & சேவைகள்' : 'Scheme & Services'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* EMPLOYEE SERVICES section */}
            <div className="pt-3 pb-1 px-2"><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Employee Services</span></div>

            {/* 10. Team & Workload */}
            <button
              onClick={() => onNavigate('team-workload')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'team-workload'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                <span>{isTamil ? 'குழு & பணிச்சுமை' : 'Team & Workload'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* 10b. Complaints & Grievances */}
            <button
              onClick={() => onNavigate('complaints')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'complaints'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4" />
                <span>{isTamil ? 'புகார்கள்' : 'Complaints'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>

            {/* AI & SUPPORT section */}
            <div className="pt-3 pb-1 px-2"><span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">AI & Support</span></div>

            {/* 11. Help & Resources */}
            <button
              onClick={() => onNavigate('help')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                currentPage === 'help'
                  ? 'bg-[var(--portal-employee)] text-white shadow-md'
                  : 'text-muted-foreground/60 hover:text-white hover:bg-card/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <HelpCircle className="w-4 h-4" />
                <span>{isTamil ? 'உதவி & வழிகாட்டி' : 'Help & Resources'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/70" />
            </button>
          </div>

          {/* My Profile & Settings bottom button */}
          <div className="p-3 mt-auto border-t border-background/10">
            <button
              onClick={() => onNavigate('profile')}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground/60 hover:text-white hover:bg-card/10 hover:translate-x-1 transition-all duration-150 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[var(--portal-employee)] flex items-center justify-center text-white text-[10px] font-bold shrink-0">SR</div>
              <div className="flex-1 text-left">
                <div className="text-xs font-semibold text-white leading-tight">My Profile & Settings</div>
                <div className="text-[10px] text-muted-foreground/70 leading-none">Suresh Rajan</div>
              </div>
              <Settings className="w-3.5 h-3.5 text-muted-foreground/70 shrink-0" />
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT CANVAS */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* ================================================================= */}
          {/* VIEW A: DASHBOARD (Exact Match to image_f0511ee1.png)              */}
          {/* ================================================================= */}
          {currentPage === 'dashboard' && (
            <EmployeeDashboardView
              isTamil={isTamil}
              onNavigate={onNavigate}
              onOpenAIAssistant={onOpenAIAssistant || (() => {})}
              onViewApplication={(app) => {
                // Find or construct application record
                const fullApp = applications.find(a => a.appNumber === app.id || a.id === app.id) || {
                  id: app.id,
                  appNumber: app.id,
                  serviceTitle: app.service,
                  applicantName: app.citizen,
                  submissionDate: app.submitted,
                  status: app.status === 'Under Review' ? 'UNDER_REVIEW' : 
                          app.status === 'Doc. Verification' ? 'VERIFIED' :
                          app.status === 'Approved' ? 'APPROVED' :
                          app.status === 'Docs. Required' ? 'DOCUMENTS_PENDING' : 'SUBMITTED',
                  priority: (app.priority || 'MEDIUM').toUpperCase(),
                  documentsCount: 4,
                  district: 'Kanchipuram',
                  taluk: 'Uthiramerur'
                } as any;
                setSelectedApp(fullApp);
              }}
              onQuickAction={handleQuickAction}
            />
          )}

          {/* ================================================================= */}
          {/* VIEW B: APPLICATION PROCESSING (Work Queue, Pending, Review, etc) */}
          {/* ================================================================= */}
          {[
            'applications', 'work-queue', 'pending-applications', 
            'under-review', 'process-applications', 'approval-rejection'
          ].includes(currentPage) && (
            <div className="space-y-6">
              {/* Page Title & Breadcrumb */}
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>{isTamil ? 'ஊழியர் போர்டல்' : 'Employee Portal'}</span>
                    <span>›</span>
                    <span className="text-primary font-bold">
                      {currentPage === 'work-queue' ? 'My Work Queue' :
                       currentPage === 'pending-applications' ? 'Pending Applications' :
                       currentPage === 'under-review' ? 'Under Review' :
                       currentPage === 'process-applications' ? 'Process Applications' :
                       currentPage === 'approval-rejection' ? 'Approval & Rejection Desk' : 'Application Management'}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    {currentPage === 'work-queue' ? 'My Assigned Work Queue (142 Active)' :
                     currentPage === 'pending-applications' ? 'Pending Citizen Applications' :
                     currentPage === 'under-review' ? 'Applications Under Active Field Review' :
                     currentPage === 'process-applications' ? 'Application Processing & Verification' :
                     currentPage === 'approval-rejection' ? 'Final Approval & Digital Seal Issuance' : 'All Department Applications'}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Revenue Department · Uthiramerur Taluk Office · Kanchipuram District
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setStatusFilter('ALL');
                      setServiceFilter('ALL');
                      setSearchQuery('');
                      loadData();
                    }}
                    className="p-2 border border-border rounded-xl hover:bg-secondary/50 text-muted-foreground transition-colors cursor-pointer"
                    title="Refresh Data"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onNavigate('doc-verification')}
                    className="px-4 py-2 bg-[var(--portal-employee)] hover:bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <FileCheck className="w-4 h-4" />
                    <span>{isTamil ? 'ஆவண சரிபார்ப்புக்கு செல்' : 'Batch Verify Documents'}</span>
                  </button>
                </div>
              </div>

              {/* Status Filter Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {[
                  { id: 'ALL', label: 'All Applications (1,001)' },
                  { id: 'PENDING', label: 'Pending (142)' },
                  { id: 'UNDER_REVIEW', label: 'Under Review (76)' },
                  { id: 'DOC_VERIFICATION', label: 'Doc Verification (328)' },
                  { id: 'APPROVED', label: 'Approved (418)' },
                  { id: 'REJECTED', label: 'Rejected (37)' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'bg-card text-foreground/90 border border-border hover:bg-secondary/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search & Secondary Filter Bar */}
              <div className="bg-card p-4 rounded-2xl border border-border shadow-xs flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/70" />
                  <input
                    type="text"
                    placeholder={isTamil ? 'விண்ணப்ப எண், குடிமகன் பெயர் அல்லது சேவையைத் தேடுக...' : 'Search by Application ID, Citizen Name, Aadhaar or Service...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-border rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-primary bg-secondary/50"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    className="border border-border rounded-xl px-3 py-2 text-xs bg-secondary/50 text-foreground/90 focus:outline-hidden focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="ALL">All Services</option>
                    <option value="Income">Income Certificate</option>
                    <option value="Community">Community Certificate</option>
                    <option value="Nativity">Nativity Certificate</option>
                    <option value="Patta">Patta / Land Service</option>
                    <option value="Driving">Driving Licence</option>
                  </select>

                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="border border-border rounded-xl px-3 py-2 text-xs bg-secondary/50 text-foreground/90 focus:outline-hidden focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="ALL">All Priorities</option>
                    <option value="HIGH">High Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="LOW">Low Priority</option>
                  </select>
                </div>
              </div>

              {/* Applications Table */}
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-secondary/50 border-b border-border text-muted-foreground font-bold uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-4">Application ID</th>
                        <th className="py-3 px-4">Citizen Name</th>
                        <th className="py-3 px-4">Service / Scheme</th>
                        <th className="py-3 px-4">Submitted On</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Priority</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {filteredApps.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-muted-foreground/70">
                            No applications matching your current filter criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredApps.map((app) => (
                          <tr key={app.id} className="hover:bg-primary/30 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-primary">
                              <div className="flex items-center gap-2">
                                <FileText className="w-3.5 h-3.5 text-primary" />
                                <span>{app.appNumber || app.id}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-semibold text-foreground">
                              {app.applicantName}
                            </td>
                            <td className="py-3 px-4 text-foreground/90">
                              {app.serviceTitle}
                            </td>
                            <td className="py-3 px-4 text-muted-foreground">
                              {app.submissionDate || app.submittedDate}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                app.status === 'APPROVED' ? 'bg-success/12 text-success' :
                                app.status === 'REJECTED' ? 'bg-destructive/12 text-destructive' :
                                app.status === 'UNDER_REVIEW' ? 'bg-info/12 text-info' :
                                app.status === 'DOCUMENTS_PENDING' ? 'bg-warning/12 text-warning' :
                                'bg-primary/12 text-primary'
                              }`}>
                                {app.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                app.priority === 'HIGH' ? 'bg-destructive/10 text-destructive border border-destructive/25' :
                                app.priority === 'LOW' ? 'bg-secondary text-muted-foreground' :
                                'bg-warning/10 text-warning border border-warning/25'
                              }`}>
                                {app.priority || 'MEDIUM'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setSelectedApp(app)}
                                  className="px-2.5 py-1 rounded-lg bg-primary/8 hover:bg-primary/12 text-primary font-bold transition-colors cursor-pointer flex items-center gap-1"
                                >
                                  <span>Review</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => {
                                    setCommTargetApp(app);
                                    setIsCommModalOpen(true);
                                  }}
                                  className="p-1 rounded-lg border border-border hover:bg-secondary text-muted-foreground cursor-pointer"
                                  title="Contact Citizen"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW C: DOCUMENT VERIFICATION (Split Screen OCR Verification)     */}
          {/* ================================================================= */}
          {currentPage === 'doc-verification' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>{isTamil ? 'ஊழியர் போர்டல்' : 'Employee Portal'}</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Document Verification (OCR & AI Authenticator)</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Real-time AI Document OCR Verification Suite
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Cross-references scanned documents against State Citizen Registry & DigiLocker trust chain
                  </p>
                </div>
                <div className="bg-success/10 text-success border border-success/25 px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-success" />
                  <span>Tamil Nadu Trust Engine: Active</span>
                </div>
              </div>

              {/* Embed DocumentVerificationView component */}
              <div className="bg-card rounded-2xl border border-border shadow-xs p-4">
                <DocumentVerificationView language={language} />
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW D: SERVICE REQUESTS (Citizen Service Intake & Dispatch)       */}
          {/* ================================================================= */}
          {currentPage === 'service-requests' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                  <span>Employee Portal</span>
                  <span>›</span>
                  <span className="text-primary font-bold">Service Requests</span>
                </div>
                <h2 className="text-xl font-extrabold text-foreground">
                  Citizen e-Sevai & Direct Service Requests
                </h2>
                <p className="text-xs text-muted-foreground">
                  Track corrections, modifications, and certified copy requests across Uthiramerur Taluk
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { title: 'Patta Sub-Division Request', count: 34, sla: '7 Days SLA', color: 'border-l-4 border-l-blue-600' },
                  { title: 'Ration Card Member Modification', count: 19, sla: '3 Days SLA', color: 'border-l-4 border-l-emerald-600' },
                  { title: 'Legal Heirship Verification', count: 12, sla: '15 Days SLA', color: 'border-l-4 border-l-purple-600' },
                ].map((s, idx) => (
                  <div key={idx} className={`bg-card p-5 rounded-2xl border border-border shadow-xs ${s.color}`}>
                    <h4 className="font-extrabold text-sm text-foreground">{s.title}</h4>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-2xl font-black text-foreground">{s.count}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{s.sla}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Service Requests Table */}
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <div className="p-4 border-b border-border/60 flex items-center justify-between">
                  <h4 className="font-extrabold text-xs text-foreground">Active Requests Queue (65 Total)</h4>
                  <span className="text-xs text-primary font-bold">Auto-assigned via Smart Dispatch</span>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-secondary/50 border-b border-border text-muted-foreground font-bold">
                    <tr>
                      <th className="py-3 px-4">Request No</th>
                      <th className="py-3 px-4">Citizen</th>
                      <th className="py-3 px-4">Nature of Request</th>
                      <th className="py-3 px-4">Taluk / Village</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {[
                      { id: 'SR-2026-901', name: 'M. Selvam', type: 'Patta Name Correction', village: 'Uthiramerur Village 4', status: 'In Field Inspection' },
                      { id: 'SR-2026-902', name: 'K. Priya', type: 'Ration Card Address Shift', village: 'Kattankulathur', status: 'Pending VAO Sign' },
                      { id: 'SR-2026-903', name: 'V. Sundaram', type: 'Extract of Chitta Copy', village: 'Walajabad', status: 'Approved' },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-secondary/50">
                        <td className="py-3 px-4 font-mono font-bold text-primary">{row.id}</td>
                        <td className="py-3 px-4 font-medium">{row.name}</td>
                        <td className="py-3 px-4 text-foreground/90">{row.type}</td>
                        <td className="py-3 px-4 text-muted-foreground">{row.village}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/12 text-primary">
                            {row.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setActionSuccessMsg(`Dispatched inspection order for request ${row.id}`);
                              setTimeout(() => setActionSuccessMsg(null), 3000);
                            }}
                            className="px-2.5 py-1 bg-primary/8 hover:bg-primary/12 text-primary font-bold rounded-lg cursor-pointer"
                          >
                            Dispatch →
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
          {/* VIEW E: CITIZEN COMMUNICATIONS (SMS, WhatsApp, Email, Notice)     */}
          {/* ================================================================= */}
          {currentPage === 'communications' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Employee Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Citizen Communications</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Official Citizen Communications & Notice Dispatch
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Broadcast statutory notices, hearing calls, and missing document intimations with delivery tracking
                  </p>
                </div>
                <button
                  onClick={() => setIsCommModalOpen(true)}
                  className="px-4 py-2 bg-[var(--portal-employee)] hover:bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Direct Notice</span>
                </button>
              </div>

              {/* Message Dispatch History */}
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <div className="p-4 border-b border-border/60 flex items-center justify-between">
                  <h4 className="font-extrabold text-xs text-foreground">Recent Sent Notifications</h4>
                  <span className="text-xs text-muted-foreground font-mono">Gateway: NIC SMS & TN WhatsApp</span>
                </div>
                <div className="divide-y divide-border/60 text-xs">
                  {[
                    { recipient: 'Arun Kumar S. (98402XXXXX)', service: 'Income Certificate', channel: 'SMS', text: 'Application APP20261028934 received and assigned to VAO.', time: '10 min ago', status: 'DELIVERED' },
                    { recipient: 'Meena R. (94441XXXXX)', service: 'Community Certificate', channel: 'WhatsApp', text: 'Document verification scheduled for 05 Nov 2026 at Taluk Office.', time: '1 hr ago', status: 'READ' },
                    { recipient: 'Karthik V. (97910XXXXX)', service: 'Driving Licence', channel: 'SMS', text: 'Please upload self-attested proof of residence within 48 hours.', time: '3 hrs ago', status: 'DELIVERED' },
                    { recipient: 'Lakshmi P. (98840XXXXX)', service: 'Smart Family Card', channel: 'Portal Notice', text: 'Smart card dispatched via Speed Post tracking TNSP981023IN.', time: 'Yesterday', status: 'ACKNOWLEDGED' }
                  ].map((msg, i) => (
                    <div key={i} className="p-4 flex items-center justify-between hover:bg-secondary/50">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-foreground">{msg.recipient}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/8 text-primary font-bold border border-primary/25">
                            {msg.service}
                          </span>
                          <span className="text-[10px] text-muted-foreground/70 font-mono">[{msg.channel}]</span>
                        </div>
                        <p className="text-muted-foreground text-[11px]">{msg.text}</p>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <span className="text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded-full border border-success/25">
                          ✓ {msg.status}
                        </span>
                        <p className="text-[10px] text-muted-foreground/70 mt-1">{msg.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW F: TASKS & WORKFLOW KANBAN                                   */}
          {/* ================================================================= */}
          {currentPage === 'tasks' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Employee Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Tasks & Workflow</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Taluk Office Workflow & Field Tasks
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Interactive Kanban board for inspections, field inquiries, and inter-departmental clearances
                  </p>
                </div>
                <button
                  onClick={() => setIsTaskModalOpen(true)}
                  className="px-4 py-2 bg-[var(--portal-employee)] hover:bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Task</span>
                </button>
              </div>

              {/* Kanban Columns */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { status: 'TODO' as TaskRecord['status'], title: 'To Do (Assigned)', color: 'border-t-4 border-t-slate-400' },
                  { status: 'IN_PROGRESS' as TaskRecord['status'], title: 'In Progress (Field)', color: 'border-t-4 border-t-blue-500' },
                  { status: 'REVIEW' as TaskRecord['status'], title: 'Review by RI', color: 'border-t-4 border-t-amber-500' },
                  { status: 'COMPLETED' as TaskRecord['status'], title: 'Completed', color: 'border-t-4 border-t-emerald-500' }
                ].map(col => {
                  const colTasks = tasks.filter(t => t.status === col.status);
                  return (
                    <div key={col.status} className={`bg-secondary/70 rounded-2xl p-3 border border-border ${col.color} space-y-3`}>
                      <div className="flex items-center justify-between px-1">
                        <span className="font-extrabold text-xs text-foreground">{col.title}</span>
                        <span className="w-5 h-5 rounded-full bg-card text-foreground/90 text-[10px] font-bold flex items-center justify-center shadow-2xs">
                          {colTasks.length}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {colTasks.map(t => (
                          <div key={t.id} className="bg-card p-3.5 rounded-xl border border-border shadow-xs space-y-2 hover:shadow-sm transition-all">
                            <div className="flex items-center justify-between">
                              <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-sm uppercase ${
                                t.priority === 'HIGH' ? 'bg-destructive/12 text-destructive' :
                                t.priority === 'MEDIUM' ? 'bg-warning/12 text-warning' :
                                'bg-secondary text-foreground/90'
                              }`}>
                                {t.priority}
                              </span>
                              <span className="text-[10px] text-muted-foreground/70 font-mono">{t.dueDate}</span>
                            </div>
                            <h5 className="font-bold text-xs text-foreground leading-snug">{t.title}</h5>
                            <p className="text-[11px] text-muted-foreground line-clamp-2">{t.description}</p>
                            <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[10px]">
                              <span className="text-muted-foreground font-medium truncate max-w-[120px]">👤 {t.assignedTo}</span>
                              {col.status !== 'COMPLETED' && (
                                <button
                                  onClick={() => handleAdvanceTask(t.id, t.status)}
                                  className="text-primary hover:text-primary font-bold cursor-pointer"
                                >
                                  Advance →
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW G: SLA & PERFORMANCE                                         */}
          {/* ================================================================= */}
          {currentPage === 'sla-performance' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                  <span>Employee Portal</span>
                  <span>›</span>
                  <span className="text-primary font-bold">SLA & Performance Benchmarks</span>
                </div>
                <h2 className="text-xl font-extrabold text-foreground">
                  Uthiramerur Taluk Service Level Agreement (SLA) Tracker
                </h2>
                <p className="text-xs text-muted-foreground">
                  Compliance rate, average delivery turnaround, and statutory deadline metrics
                </p>
              </div>

              {/* 4 SLA KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs">
                  <span className="text-xs font-bold text-muted-foreground">Taluk SLA Compliance</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-success">92%</span>
                    <span className="text-xs font-bold text-success">▲ +4% this month</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2 mt-3 overflow-hidden">
                    <div className="bg-success h-2 rounded-full" style={{ width: '92%' }}></div>
                  </div>
                </div>

                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs">
                  <span className="text-xs font-bold text-muted-foreground">Avg. Processing Time</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-primary">2.6 Days</span>
                    <span className="text-xs font-bold text-success">▼ -18% faster</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground/70 mt-2">Statutory limit: 15.0 days</p>
                </div>

                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs">
                  <span className="text-xs font-bold text-muted-foreground">Within Due Date</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-info">418 / 455</span>
                    <span className="text-xs font-bold text-info">91.8%</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground/70 mt-2">Zero critical escalations</p>
                </div>

                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs">
                  <span className="text-xs font-bold text-muted-foreground">Overdue Risk Warning</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-destructive">4 Items</span>
                    <span className="text-xs font-bold text-destructive">Action in 24h</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground/70 mt-2">Auto-notified to Tahsildar</p>
                </div>
              </div>

              {/* Service SLA breakdown */}
              <div className="bg-card rounded-2xl border border-border shadow-xs p-5 space-y-4">
                <h4 className="font-extrabold text-sm text-foreground">Service-wise SLA Benchmarks</h4>
                <div className="space-y-3 text-xs">
                  {[
                    { service: 'Income Certificate', statutory: '7 Days', actual: '1.8 Days', score: 98 },
                    { service: 'Community Certificate', statutory: '15 Days', actual: '3.1 Days', score: 94 },
                    { service: 'Nativity Certificate', statutory: '7 Days', actual: '1.5 Days', score: 99 },
                    { service: 'Patta / Land Service', statutory: '30 Days', actual: '9.4 Days', score: 86 },
                    { service: 'Smart Family Card', statutory: '15 Days', actual: '4.2 Days', score: 91 }
                  ].map((row, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 border border-border/60">
                      <div className="w-1/3">
                        <span className="font-bold text-foreground">{row.service}</span>
                        <div className="text-[10px] text-muted-foreground/70">Statutory: {row.statutory}</div>
                      </div>
                      <div className="w-1/3 text-center">
                        <span className="font-extrabold text-primary">{row.actual}</span>
                        <div className="text-[10px] text-muted-foreground">Actual Turnaround</div>
                      </div>
                      <div className="w-1/3 text-right">
                        <span className="font-black text-success">{row.score}%</span>
                        <div className="text-[10px] text-muted-foreground">SLA Compliance</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW H: REPORTS & ANALYTICS                                       */}
          {/* ================================================================= */}
          {currentPage === 'reports' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Employee Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Reports & Department Analytics</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Official Revenue Clearance & Pendency Reports
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Export verified statistical records for District Collectorate & Secretariat reviews
                  </p>
                </div>

                <button
                  onClick={() => {
                    const blob = new Blob([`GovAI Nexus — Monthly Clearance Report\n${'='.repeat(50)}\nGenerated: ${new Date().toLocaleString()}\nDepartment: Revenue & Disaster Management\nDistrict: Kanchipuram\n\nSummary\n-------\nTotal Applications Processed: 847\nApproved: 712 (84.1%)\nRejected: 37 (4.4%)\nPending: 98 (11.6%)\n\nSLA Compliance: 94.2%\nField Verifications Completed: 312\nDigital Certificates Issued: 534\nAverage Processing Time: 3.2 days\n\nCaseworker Performance\n---------------------\nS. Rajesh — 94 cleared (98.4% quality)\nM. Anandhi — 87 cleared (96.1% quality)\nK. Vijay — 81 cleared (97.3% quality)\n`], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a'); a.href = url; a.download = 'GovAI_Monthly_Clearance_Report.txt'; a.click();
                    URL.revokeObjectURL(url);
                    setActionSuccessMsg('Monthly Clearance Report downloaded successfully.');
                    setTimeout(() => setActionSuccessMsg(null), 3000);
                  }}
                  className="px-4 py-2 bg-[var(--portal-employee)] hover:bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Report (PDF)</span>
                </button>
              </div>

              {/* 4 Report Types Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: 'Daily Disposal & Clearance Report', desc: 'Summary of all applications approved, rejected, or forwarded in the last 24 hours.', date: 'Generated today at 06:00 PM', count: '48 cleared today' },
                  { title: 'Taluk Pendency & Aging Analysis', desc: 'Categorized by aging: 0-3 days, 4-7 days, and >15 days statutory breach alerts.', date: 'Updated 10 min ago', count: '142 in queue' },
                  { title: 'Rejection & Defect Report', desc: 'Breakdown of primary rejection grounds: invalid revenue document, non-resident, income cap exceeded.', date: 'Monthly cohort', count: '37 rejected' },
                  { title: 'Caseworker Productivity Matrix', desc: 'Application processing volume and audit ratings across all Junior Assistants & VAOs.', date: 'Weekly summary', count: '94.2% quality score' }
                ].map((rep, i) => (
                  <div key={i} className="bg-card p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-sm text-foreground">{rep.title}</h4>
                        <FileSpreadsheet className="w-4 h-4 text-primary" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">{rep.desc}</p>
                    </div>
                    <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                      <span className="font-bold text-foreground">{rep.count}</span>
                      <button
                        onClick={() => {
                          const csvContent = `Report,${rep.title}\nGenerated,${new Date().toLocaleString()}\nMetric,${rep.count}\n\nDescription\n"${rep.desc}"\n\nDate,Application ID,Service,Status,Processing Days\n${rep.date},APP20261028934,Income Certificate,Approved,2\n${rep.date},APP20261027680,Community Certificate,Under Review,4\n${rep.date},APP20261028317,Driving Licence,Verified,1\n`;
                          const blob = new Blob([csvContent], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a'); a.href = url; a.download = `${rep.title.replace(/\s+/g, '_')}.csv`; a.click();
                          URL.revokeObjectURL(url);
                          setActionSuccessMsg(`"${rep.title}" exported to CSV successfully.`);
                          setTimeout(() => setActionSuccessMsg(null), 3000);
                        }}
                        className="text-primary hover:text-primary font-bold cursor-pointer"
                      >
                        Export CSV →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW I: SCHEME & SERVICES DIRECTORY (Employee Reference)           */}
          {/* ================================================================= */}
          {currentPage === 'scheme-services' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                  <span>Employee Portal</span>
                  <span>›</span>
                  <span className="text-primary font-bold">Scheme & Service Guidelines</span>
                </div>
                <h2 className="text-xl font-extrabold text-foreground">
                  Revenue & Citizen Service Verification Directory
                </h2>
                <p className="text-xs text-muted-foreground">
                  Official verification criteria, required documentary evidence, and Government Orders
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    name: 'Income Certificate',
                    dept: 'Revenue Department',
                    statutoryDays: '7 Days',
                    fee: '₹60',
                    docs: ['Salary Slip / Form 16', 'Bank Statement (6 Months)', 'Aadhaar Card', 'Ration Card']
                  },
                  {
                    name: 'Community Certificate',
                    dept: 'Revenue Department',
                    statutoryDays: '15 Days',
                    fee: '₹60',
                    docs: ['School Transfer Certificate (TC)', "Father's Community Certificate", 'Aadhaar Card', 'Family Tree']
                  },
                  {
                    name: 'Nativity Certificate',
                    dept: 'Revenue Department',
                    statutoryDays: '7 Days',
                    fee: '₹60',
                    docs: ['Birth Certificate', 'Continuous 5-Yr Residence Proof', 'Ration Card', 'Voter ID']
                  },
                  {
                    name: 'Legal Heir Certificate',
                    dept: 'Revenue Department',
                    statutoryDays: '15 Days',
                    fee: '₹60',
                    docs: ['Death Certificate of Deceased', 'Legal Heir Affidavits', 'Aadhaar of all Legal Heirs', 'VAO Inquest Report']
                  },
                  {
                    name: 'First Generation Graduate',
                    dept: 'Higher Education / Revenue',
                    statutoryDays: '10 Days',
                    fee: '₹60',
                    docs: ['TC of Siblings & Parents', 'Self-Declaration Affidavit', 'Aadhaar Card', 'College Admission Proof']
                  },
                  {
                    name: 'Kalaignar Magalir Urimai Thogai',
                    dept: 'Social Welfare & Women Rights',
                    statutoryDays: 'Instant / e-KYC',
                    fee: 'Free',
                    docs: ['Family Card (PHH / NPHH)', 'Aadhaar Card', 'Bank Passbook (Aadhaar Seeded)', 'Electricity Consumer No']
                  }
                ].map((s, idx) => (
                  <div key={idx} className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-primary bg-primary/8 px-2 py-0.5 rounded-full border border-primary/25">
                        {s.dept}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground">Fee: {s.fee}</span>
                    </div>
                    <h4 className="font-extrabold text-sm text-foreground">{s.name}</h4>
                    <p className="text-[11px] text-muted-foreground">Statutory Disposal Time: <strong>{s.statutoryDays}</strong></p>
                    <div className="pt-2 border-t border-border/60">
                      <span className="text-[10px] font-bold text-foreground/90 block mb-1">Mandatory Documents:</span>
                      <ul className="text-[11px] text-muted-foreground space-y-0.5">
                        {s.docs.map((d, di) => (
                          <li key={di} className="flex items-center gap-1.5">
                            <span className="text-success text-xs">✓</span>
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW J: TEAM & WORKLOAD                                           */}
          {/* ================================================================= */}
          {currentPage === 'team-workload' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Employee Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">Team & Workload Allocation</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Uthiramerur Taluk Roster & Caseworker Load
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Balance application intake across Revenue Inspectors, Village Administrative Officers, and Clerks
                  </p>
                </div>
                <div className="text-xs font-bold text-foreground/90 bg-secondary/50 px-3 py-1.5 rounded-xl border border-border">
                  Total Active Staff: 8 Personnel
                </div>
              </div>

              {/* Caseworker Roster Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    name: 'Suvin Brettlee Roy B.',
                    role: 'Junior Assistant (Caseworker)',
                    empId: 'EMP2507842',
                    assigned: 142,
                    completedToday: 24,
                    slaRate: '96%',
                    status: 'Active Duty'
                  },
                  {
                    name: 'K. Ramanathan',
                    role: 'Village Administrative Officer (VAO)',
                    empId: 'EMP2501049',
                    assigned: 89,
                    completedToday: 18,
                    slaRate: '94%',
                    status: 'Field Inspection'
                  },
                  {
                    name: 'M. Selvakumar',
                    role: 'Revenue Inspector (RI)',
                    empId: 'EMP2498112',
                    assigned: 110,
                    completedToday: 15,
                    slaRate: '91%',
                    status: 'Active Duty'
                  },
                  {
                    name: 'S. Meenakshi',
                    role: 'Tahsildar (Digital Sign Authority)',
                    empId: 'EMP2309118',
                    assigned: 45,
                    completedToday: 32,
                    slaRate: '99%',
                    status: 'Court Duty'
                  }
                ].map((staff, i) => (
                  <div key={i} className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-extrabold text-sm text-foreground">{staff.name}</h4>
                        <p className="text-xs text-muted-foreground">{staff.role} · <span className="font-mono">{staff.empId}</span></p>
                      </div>
                      <span className="text-[10px] font-bold text-success bg-success/10 px-2.5 py-1 rounded-full border border-success/25">
                        ● {staff.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-border/60">
                      <div className="bg-secondary/50 p-2 rounded-xl">
                        <span className="text-base font-black text-foreground">{staff.assigned}</span>
                        <div className="text-[10px] text-muted-foreground">Active Assigned</div>
                      </div>
                      <div className="bg-secondary/50 p-2 rounded-xl">
                        <span className="text-base font-black text-success">{staff.completedToday}</span>
                        <div className="text-[10px] text-muted-foreground">Cleared Today</div>
                      </div>
                      <div className="bg-secondary/50 p-2 rounded-xl">
                        <span className="text-base font-black text-primary">{staff.slaRate}</span>
                        <div className="text-[10px] text-muted-foreground">SLA Rating</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 text-xs">
                      <button
                        onClick={() => {
                          setActionSuccessMsg(`Batch load reassigned to ${staff.name}.`);
                          setTimeout(() => setActionSuccessMsg(null), 3000);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-primary/25 text-primary font-bold hover:bg-primary/8 transition-colors cursor-pointer"
                      >
                        Rebalance Queue
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW K: HELP & RESOURCES                                          */}
          {/* ================================================================= */}
          {currentPage === 'help' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                  <span>Employee Portal</span>
                  <span>›</span>
                  <span className="text-primary font-bold">Help & Resources</span>
                </div>
                <h2 className="text-xl font-extrabold text-foreground">
                  Government Employee Desk Manual & Resources
                </h2>
                <p className="text-xs text-muted-foreground">
                  Operational guidelines, Government Orders (G.O.s), circulars, and technical support
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                  <h4 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span>Desk Standard Operating Procedures (SOPs)</span>
                  </h4>
                  <div className="space-y-2 text-xs">
                    {[
                      'Revenue Standing Orders (RSO) 2024 Edition',
                      'Citizen Charter – Statutory Timelines & Grievance Protocol',
                      'Digital Signature Certificate (DSC) USB Token Setup Guide',
                      'e-District 2.0 User Manual for Revenue Caseworkers',
                      'Guidelines on Rejection of False / Incomplete Applications'
                    ].map((item, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-secondary/50 hover:bg-primary/8 flex items-center justify-between cursor-pointer border border-border/60 transition-colors">
                        <span className="text-foreground font-medium">{item}</span>
                        <Download className="w-3.5 h-3.5 text-primary" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-4">
                  <h4 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary" />
                    <span>e-Governance IT Helpdesk & Support</span>
                  </h4>
                  <div className="p-4 rounded-xl bg-primary/70 border border-primary/25 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-primary">State e-District Technical Support:</span>
                      <span className="font-mono font-bold text-primary">044-2567-0000</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-primary">Secretariat IT Control Room:</span>
                      <span className="font-mono font-bold text-primary">1800-425-1333</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-primary">Support Email:</span>
                      <span className="font-mono text-primary">edistrict-support@tn.gov.in</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-warning/70 border border-warning/25 text-xs space-y-1">
                    <span className="font-bold text-amber-950 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-warning" />
                      <span>Security Advisory</span>
                    </span>
                    <p className="text-warning text-[11px]">
                      Never share your e-Pramaan credentials or OTP. All caseworker approvals are permanently audited with IP and DSC timestamp.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW L: PROFILE & CREDENTIALS                                     */}
          {/* ================================================================= */}
          {/* ================================================================= */}
          {/* VIEW M: CITIZEN COMPLAINTS & GRIEVANCE QUEUE                     */}
          {/* ================================================================= */}
          {currentPage === 'complaints' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                  <span>Employee Portal</span>
                  <span>›</span>
                  <span className="text-primary font-bold">Citizen Complaints & Grievances</span>
                </div>
                <h2 className="text-xl font-extrabold text-foreground">
                  Grievance Redressal Queue — Assigned Complaints
                </h2>
                <p className="text-xs text-muted-foreground">
                  CPGRAMS and State CM Cell complaints assigned to your desk for resolution within statutory timelines
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Assigned to Me', value: '18', color: 'bg-primary/8 text-primary border-primary/25' },
                  { label: 'Overdue (SLA Breach)', value: '3', color: 'bg-destructive/10 text-destructive border-destructive/25' },
                  { label: 'Resolved This Month', value: '24', color: 'bg-success/10 text-success border-success/25' },
                  { label: 'Avg Resolution Days', value: '4.2', color: 'bg-warning/10 text-warning border-warning/25' },
                ].map((m, i) => (
                  <div key={i} className={`p-4 rounded-2xl border ${m.color}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider block mb-1">{m.label}</span>
                    <span className="text-2xl font-black">{m.value}</span>
                  </div>
                ))}
              </div>

              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <div className="p-4 border-b border-border/60 flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    <span>Active Complaint Queue</span>
                  </h3>
                  <div className="flex items-center gap-2 text-xs">
                    <select className="px-2 py-1 border border-border rounded-lg bg-secondary/50 text-foreground/90 font-medium">
                      <option>All Priorities</option>
                      <option>Urgent</option>
                      <option>High</option>
                      <option>Normal</option>
                    </select>
                  </div>
                </div>
                <div className="divide-y divide-border/60">
                  {[
                    { id: 'GRV-2026-4821', subject: 'Delay in Community Certificate issuance beyond 15-day SLA', citizen: 'M. Kavitha', priority: 'URGENT', days: 12, source: 'CM Cell', status: 'In Progress' },
                    { id: 'GRV-2026-4798', subject: 'Incorrect Patta name entry — survey number 182/3A, Uthiramerur', citizen: 'R. Venkatesh', priority: 'HIGH', days: 8, source: 'CPGRAMS', status: 'In Progress' },
                    { id: 'GRV-2026-4756', subject: 'Request for encumbrance certificate re-verification', citizen: 'S. Lakshmi', priority: 'NORMAL', days: 5, source: 'e-Sevai', status: 'Under Review' },
                    { id: 'GRV-2026-4712', subject: 'Revenue Village boundary dispute — ward 7 land record mismatch', citizen: 'K. Dhanasekar', priority: 'HIGH', days: 15, source: 'CM Cell', status: 'SLA Breached' },
                    { id: 'GRV-2026-4689', subject: 'Non-issuance of Nativity Certificate despite complete documents', citizen: 'P. Sumathi', priority: 'NORMAL', days: 3, source: 'e-Sevai', status: 'New' },
                    { id: 'GRV-2026-4650', subject: 'Income Certificate shows wrong annual income — correction needed', citizen: 'A. Murugan', priority: 'URGENT', days: 18, source: 'CPGRAMS', status: 'SLA Breached' },
                  ].map((c, i) => (
                    <div key={i} className="p-4 hover:bg-secondary/50 transition-colors cursor-pointer flex items-start gap-4">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                        c.priority === 'URGENT' ? 'bg-destructive' : c.priority === 'HIGH' ? 'bg-warning' : 'bg-info'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-mono text-[10px] text-primary font-bold">{c.id}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            c.status === 'SLA Breached' ? 'bg-destructive/12 text-destructive' :
                            c.status === 'New' ? 'bg-info/12 text-info' :
                            c.status === 'Under Review' ? 'bg-warning/12 text-warning' :
                            'bg-success/12 text-success'
                          }`}>{c.status}</span>
                          <span className="text-[10px] text-muted-foreground/70 bg-secondary px-1.5 py-0.5 rounded-full">{c.source}</span>
                        </div>
                        <p className="text-xs font-bold text-foreground truncate">{c.subject}</p>
                        <p className="text-[11px] text-muted-foreground">Filed by: {c.citizen} · {c.days} days ago</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-[10px] font-bold ${
                          c.priority === 'URGENT' ? 'text-destructive' : c.priority === 'HIGH' ? 'text-warning' : 'text-info'
                        }`}>{c.priority}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW L: PROFILE & CREDENTIALS                                     */}
          {/* ================================================================= */}
          {currentPage === 'profile' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                  <span>Employee Portal</span>
                  <span>›</span>
                  <span className="text-primary font-bold">Employee Profile</span>
                </div>
                <h2 className="text-xl font-extrabold text-foreground">
                  Government Employee Credentials & Posting Details
                </h2>
                <p className="text-xs text-muted-foreground">
                  Authorized digital identity registered with Tamil Nadu e-Governance Agency (TNeGA)
                </p>
              </div>

              <div className="bg-card p-6 rounded-2xl border border-border shadow-xs flex flex-col md:flex-row gap-6 items-start">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-primary/45 shrink-0 shadow-md">
                  <img src={karthikAvatarImg} alt="Suvin Brettlee Roy B." className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-foreground">Suvin Brettlee Roy B.</h3>
                    <p className="text-xs text-primary font-bold">Junior Assistant · Revenue Department</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-3 border-t border-border/60">
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Employee ID</span>
                      <span className="font-mono font-bold text-foreground">EMP2507842</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Posting Office</span>
                      <span className="font-bold text-foreground">Uthiramerur Taluk Office</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Revenue District</span>
                      <span className="font-bold text-foreground">Kanchipuram</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Digital Signature Certificate (DSC)</span>
                      <span className="text-success font-bold">✓ Valid till 31-Dec-2027</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* 4. APPLICATION DETAILS MODAL                                               */}
      {/* ========================================================================= */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-3xl shadow-2xl max-w-3xl w-full border border-border overflow-hidden my-8 animate-in fade-in duration-200">
            {/* Modal Header */}
            <div className="bg-primary text-primary-foreground p-5 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-primary-foreground/70 font-bold text-xs">{selectedApp.appNumber || selectedApp.id}</span>
                  <span className="bg-card/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {selectedApp.status}
                  </span>
                </div>
                <h3 className="text-base font-extrabold">{selectedApp.serviceTitle}</h3>
                <p className="text-xs text-muted-foreground/60">
                  Applicant: <strong>{selectedApp.applicantName}</strong> · District: {selectedApp.district || 'Kanchipuram'}
                </p>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="w-8 h-8 rounded-full bg-card/10 hover:bg-card/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center gap-1 border-b border-border px-5 pt-3 bg-secondary/50 text-xs font-bold">
              {[
                { id: 'details', label: 'Applicant Details' },
                { id: 'documents', label: 'Verified Documents' },
                { id: 'workflow', label: 'Timeline & SLA' },
                { id: 'notes', label: 'Internal Notes' },
                { id: 'communication', label: 'Citizen Notices' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setModalActiveTab(tab.id as any)}
                  className={`px-3 py-2 border-b-2 transition-all cursor-pointer ${
                    modalActiveTab === tab.id
                      ? 'border-[var(--primary)] text-[var(--primary)]'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body */}
            <div className="p-6 text-xs space-y-4 max-h-[60vh] overflow-y-auto">
              {modalActiveTab === 'details' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-secondary/50 p-4 rounded-2xl border border-border/60">
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Applicant Name</span>
                      <span className="font-bold text-foreground">{selectedApp.applicantName}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Father / Spouse Name</span>
                      <span className="font-bold text-foreground">R. Murugan</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Community / Category</span>
                      <span className="font-bold text-primary">BC (Backward Class)</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Declared Annual Income</span>
                      <span className="font-bold text-foreground">₹ 1,20,000 / year</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Aadhaar (Masked)</span>
                      <span className="font-mono text-foreground">XXXX-XXXX-8912</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground/70 block text-[10px]">Smart Family Card</span>
                      <span className="font-mono text-foreground">04/G/0291823</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-primary/8 border border-primary/25 text-primary space-y-1">
                    <span className="font-bold block">AI Eligibility Pre-Check:</span>
                    <p className="text-[11px] text-primary">
                      Cross-matching against Tahsildar revenue database indicates no conflicting community/income claim. DigiLocker authenticated Aadhaar and Smart Card match 100%.
                    </p>
                  </div>
                </div>
              )}

              {modalActiveTab === 'documents' && (
                <div className="space-y-3">
                  {[
                    { name: 'Income Proof / Salary Certificate', status: 'VERIFIED', ocr: 'Match 99.8%' },
                    { name: 'Ration / Smart Family Card Copy', status: 'VERIFIED', ocr: 'Match 100%' },
                    { name: 'School Transfer Certificate (TC)', status: 'VERIFIED', ocr: 'Match 98.4%' },
                    { name: 'Aadhaar Card (e-KYC)', status: 'VERIFIED', ocr: 'Match 100%' }
                  ].map((doc, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-border bg-card flex items-center justify-between">
                      <div>
                        <span className="font-bold text-foreground block">{doc.name}</span>
                        <span className="text-[10px] text-success font-bold">OCR Confidence: {doc.ocr}</span>
                      </div>
                      <span className="px-2.5 py-1 bg-success/12 text-success font-bold rounded-full text-[10px]">
                        ✓ {doc.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {modalActiveTab === 'workflow' && (
                <div className="space-y-3">
                  <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-secondary">
                    <div className="relative">
                      <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-success border-2 border-background"></div>
                      <span className="font-bold text-foreground block">Application Submitted by Citizen</span>
                      <span className="text-[10px] text-muted-foreground/70">28 Oct 2026, 10:15 AM via e-Sevai Portal</span>
                    </div>
                    <div className="relative">
                      <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-success border-2 border-background"></div>
                      <span className="font-bold text-foreground block">AI OCR & Document Verification</span>
                      <span className="text-[10px] text-muted-foreground/70">28 Oct 2026, 10:16 AM · Instant Pass</span>
                    </div>
                    <div className="relative">
                      <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-primary border-2 border-background"></div>
                      <span className="font-bold text-primary block">Assigned to Junior Assistant (Suvin Brettlee Roy B.)</span>
                      <span className="text-[10px] text-primary font-bold">Current Step (In Progress)</span>
                    </div>
                    <div className="relative opacity-50">
                      <div className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-muted-foreground/35 border-2 border-background"></div>
                      <span className="font-bold text-muted-foreground block">VAO Field Verification & Tahsildar e-Sign</span>
                      <span className="text-[10px] text-muted-foreground/70">Pending final caseworker submission</span>
                    </div>
                  </div>
                </div>
              )}

              {modalActiveTab === 'notes' && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    {officerNotes.map((n, i) => (
                      <div key={i} className="p-3 rounded-xl bg-secondary/50 border border-border text-foreground/90">
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground/70 mb-1">
                          <span className="font-bold text-primary">Suvin Brettlee Roy B. (Junior Assistant)</span>
                          <span>Audit Trail Entry</span>
                        </div>
                        <p className="text-[11px]">{n}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex gap-2">
                    <input
                      type="text"
                      placeholder="Add confidential caseworker note..."
                      value={newInternalNote}
                      onChange={(e) => setNewInternalNote(e.target.value)}
                      className="flex-1 px-3 py-2 border border-border rounded-xl text-xs focus:ring-2 focus:ring-primary bg-secondary/50"
                    />
                    <button
                      onClick={handleAddNote}
                      className="px-4 py-2 bg-[var(--portal-employee)] text-white rounded-xl font-bold hover:bg-primary transition-colors cursor-pointer"
                    >
                      Post Note
                    </button>
                  </div>
                </div>
              )}

              {modalActiveTab === 'communication' && (
                <div className="space-y-3">
                  <div className="p-3.5 bg-secondary/50 border border-border rounded-xl text-foreground/90 space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground/70">
                      <span>SMS Notice #TN-2026-9182</span>
                      <span>28 Oct 2026, 10:16 AM</span>
                    </div>
                    <p className="text-[11px] font-medium text-foreground">
                      "Dear Citizen, Your application APP20261028934 for Income Certificate has been accepted. Verification in progress."
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setCommTargetApp(selectedApp);
                      setIsCommModalOpen(true);
                    }}
                    className="w-full py-2.5 border-2 border-dashed border-primary/35 hover:border-primary rounded-xl text-primary font-bold hover:bg-primary/8 transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send New SMS / Notice to Applicant</span>
                  </button>
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="bg-secondary/50 p-4 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDecision(selectedApp.id, 'DOCUMENTS_PENDING')}
                  className="px-3.5 py-2 bg-warning/10 hover:bg-warning/12 text-warning border border-warning/35 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Request Documents
                </button>
                <button
                  onClick={() => handleDecision(selectedApp.id, 'REJECTED')}
                  className="px-3.5 py-2 bg-destructive/10 hover:bg-destructive/12 text-destructive border border-rose-300 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Reject Application
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedApp(null)}
                  className="px-4 py-2 border border-border hover:bg-secondary text-foreground/90 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDecision(selectedApp.id, 'APPROVED')}
                  className="px-5 py-2 bg-success hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Issue Certificate</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. CITIZEN COMMUNICATION MODAL                                             */}
      {/* ========================================================================= */}
      {isCommModalOpen && (
        <div className="fixed inset-0 z-50 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl shadow-2xl max-w-lg w-full border border-border p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                <Send className="w-4 h-4 text-primary" />
                <span>Send Official Citizen Notice</span>
              </h3>
              <button onClick={() => setIsCommModalOpen(false)} className="text-muted-foreground/70 hover:text-foreground/90">✕</button>
            </div>

            <form onSubmit={handleSendCommunication} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-foreground/90 block mb-1">Recipient</label>
                <input
                  type="text"
                  disabled
                  value={commTargetApp ? `${commTargetApp.applicantName} (${commTargetApp.appNumber || commTargetApp.id})` : 'All Applicants in Taluk'}
                  className="w-full px-3 py-2 bg-secondary border border-border rounded-xl text-muted-foreground font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-foreground/90 block mb-1">Dispatch Channel</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['SMS', 'WHATSAPP', 'EMAIL', 'PORTAL'] as const).map(ch => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setCommChannel(ch)}
                      className={`py-1.5 rounded-xl font-bold transition-all ${
                        commChannel === ch
                          ? 'bg-[var(--portal-employee)] text-white shadow-xs'
                          : 'bg-secondary text-foreground/90 hover:bg-secondary'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-foreground/90 block mb-1">Notice Template</label>
                <select
                  value={commTemplate}
                  onChange={(e) => {
                    setCommTemplate(e.target.value);
                    if (e.target.value === 'doc_clarification') {
                      setCommMessage('GovAI TN: Discrepancy detected in your submitted Income Certificate. Please upload the self-declaration signed copy within 3 days.');
                    } else if (e.target.value === 'field_inspection') {
                      setCommMessage('GovAI TN: VAO field inspection scheduled for your Patta application tomorrow between 10:00 AM and 01:00 PM.');
                    } else if (e.target.value === 'approved_ready') {
                      setCommMessage('GovAI TN: Your certificate is digitally approved and signed. Download from Citizen Portal using your application ID.');
                    }
                  }}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                >
                  <option value="doc_clarification">Document Clarification / Deficiency</option>
                  <option value="field_inspection">Field Inspection Call Letter</option>
                  <option value="approved_ready">Approval & Digital Download Notice</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-foreground/90 block mb-1">Message Text</label>
                <textarea
                  rows={3}
                  value={commMessage}
                  onChange={(e) => setCommMessage(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setIsCommModalOpen(false)}
                  className="px-4 py-2 border border-border hover:bg-secondary text-foreground/90 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[var(--portal-employee)] hover:bg-primary text-white font-extrabold rounded-xl shadow-xs"
                >
                  Dispatch Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. CREATE WORKFLOW TASK MODAL                                              */}
      {/* ========================================================================= */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl shadow-2xl max-w-lg w-full border border-border p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="font-extrabold text-sm text-foreground flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />
                <span>Create Taluk Workflow Task</span>
              </h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="text-muted-foreground/70 hover:text-foreground/90">✕</button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-foreground/90 block mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Conduct field survey for Survey No. 104/2B"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-bold text-foreground/90 block mb-1">Assign To Officer</label>
                <select
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                >
                  <option value="Suvin Brettlee Roy B. (Junior Assistant)">Suvin Brettlee Roy B. (Junior Assistant)</option>
                  <option value="K. Ramanathan (VAO)">K. Ramanathan (VAO - Ward 4)</option>
                  <option value="M. Selvakumar (Revenue Inspector)">M. Selvakumar (Revenue Inspector)</option>
                  <option value="S. Meenakshi (Tahsildar)">S. Meenakshi (Tahsildar)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-foreground/90 block mb-1">Priority</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                  >
                    <option value="HIGH">High Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="LOW">Low Priority</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-foreground/90 block mb-1">Due Date</label>
                  <input
                    type="date"
                    defaultValue={new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-foreground/90 block mb-1">Description / Instructions</label>
                <textarea
                  rows={3}
                  placeholder="Detail instructions for field inspection or clearance..."
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary/50 focus:ring-2 focus:ring-primary"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 border border-border hover:bg-secondary text-foreground/90 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[var(--portal-employee)] hover:bg-primary text-white font-extrabold rounded-xl shadow-xs"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
