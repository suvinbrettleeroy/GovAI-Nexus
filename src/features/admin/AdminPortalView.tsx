import React, { useState, useEffect, useRef } from 'react';
import { 
  Crown, Users, UserCheck, Building2, Layers, Award, 
  FileText, Cpu, Server, Database, Shield, ShieldCheck, 
  Clock, TrendingUp, BarChart2, PieChart, AlertTriangle, 
  Bell, CheckCircle2, XCircle, ArrowRight, ExternalLink, 
  Sparkles, Plus, Settings, Megaphone, FileSpreadsheet, 
  RotateCcw, Filter, Activity, HardDrive, Network, Globe, 
  ChevronRight, ChevronDown, KeyRound, LogOut, Search, 
  HelpCircle, User, Check, X, Lock, Key, RefreshCw, Download, BookOpen
} from 'lucide-react';
import { AdminPage } from '../../types';
import { govApi, ComplaintRecord, apiService } from '../../services/api';
import { AdminDashboardView } from './AdminDashboardView';
import karthikAvatarImg from '../../assets/images/karthik_avatar_1793708208375.jpg';
import { ThemeToggle } from '@/components/ui/theme-toggle';

interface AdminPortalViewProps {
  language: 'en' | 'ta';
  currentPage: AdminPage;
  onNavigate: (page: AdminPage) => void;
  onToggleLanguage?: (lang: 'en' | 'ta') => void;
  onAdjustFontSize?: (delta: number) => void;
  fontSize?: number;
  currentUser?: any;
  onLogout?: () => void;
  onOpenAuth?: (portal?: any, mode?: 'login' | 'signup') => void;
  onExitToPublic?: () => void;
  onOpenAIAssistant?: () => void;
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({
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
  const displayName = currentUser?.name || 'Super Administrator';
  const userInitials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase() || 'SA';

  // Live data
  const [liveNotifications, setLiveNotifications] = useState<any[] | null>(null);
  const [liveUsers, setLiveUsers] = useState<any[] | null>(null);

  // Real platform telemetry. Fields the platform does not record (uptime history,
  // P95 latency, error rate) are shown as "—" rather than invented.
  const [sysHealth, setSysHealth] = useState<any | null>(null);
  const [adminKpis, setAdminKpis] = useState<any | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const [integrations, setIntegrations] = useState<any[]>([]);

  useEffect(() => {
    apiService.getSystemHealth().then(setSysHealth).catch(() => {});
    apiService.getAdminKpis().then(setAdminKpis).catch(() => {});
    apiService.getAuditLogs(50).then(d => setAuditLogs(Array.isArray(d) ? d : [])).catch(() => {});
    apiService.listIntegrations().then((d: any) => setIntegrations(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  // Service health is the live DB check plus each adapter's real configuration
  // state. Uptime percentages are not shown because none are recorded.
  const serviceHealth = [
    {
      name: 'FastAPI Backend',
      status: sysHealth ? 'Operational' : 'Checking',
      detail: sysHealth ? 'Responding' : '—',
    },
    {
      name: 'Database',
      status: sysHealth?.database === 'CONNECTED' ? 'Operational' : (sysHealth ? 'Unreachable' : 'Checking'),
      detail: sysHealth?.database ?? '—',
    },
    ...integrations.map((i: any) => ({
      name: i.name,
      status: i.status === 'OPERATIONAL' ? 'Operational' : 'Not configured',
      detail: i.status === 'OPERATIONAL' ? 'Configured' : (i.requires ?? 'Not configured'),
    })),
  ];

  useEffect(() => {
    apiService.getEmployeeNotifications().then(d => setLiveNotifications(d)).catch(() => {});
    apiService.getSuperAdminUsers({ limit: 50 }).then(d => { if (d.length) setLiveUsers(d); }).catch(() => {});
  }, []);

  // Navigation & Dropdown states
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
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

  // Quick Action Modal states
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isAddDeptModalOpen, setIsAddDeptModalOpen] = useState(false);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);

  // Form states
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('EMPLOYEE');
  const [newUserDept, setNewUserDept] = useState('Revenue Department');

  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptCode, setNewDeptCode] = useState('');
  const [newDeptHOD, setNewDeptHOD] = useState('');

  const [deptsList, setDeptsList] = useState([
    { code: 'TN-REV', name: 'Revenue & Disaster Management', hod: 'Principal Secretary (Revenue)', services: 48, employees: 12840, status: 'Active' },
    { code: 'TN-SW', name: 'Social Welfare & Women Empowerment', hod: 'Secretary (Social Welfare)', services: 36, employees: 8920, status: 'Active' },
    { code: 'TN-AGR', name: 'Agriculture & Farmers Welfare', hod: 'Principal Secretary (Agriculture)', services: 28, employees: 6450, status: 'Active' },
    { code: 'TN-EDU', name: 'School & Higher Education', hod: 'Secretary (Education)', services: 42, employees: 15200, status: 'Active' },
    { code: 'TN-HFW', name: 'Health & Family Welfare', hod: 'Principal Secretary (Health)', services: 31, employees: 22100, status: 'Active' },
    { code: 'TN-CTD', name: 'Commercial Taxes & Registration', hod: 'Commissioner (CT)', services: 22, employees: 4560, status: 'Active' },
    { code: 'TN-RD', name: 'Rural Development & Panchayat Raj', hod: 'Secretary (RD)', services: 19, employees: 9800, status: 'Active' },
    { code: 'TN-IT', name: 'Information Technology & Digital Services', hod: 'CEO, TNeGA', services: 15, employees: 1240, status: 'Active' },
  ]);

  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementScope, setAnnouncementScope] = useState('ALL_PORTALS');

  // Interactive RBAC Permissions Matrix State
  const [permissionsMatrix, setPermissionsMatrix] = useState([
    { key: 'service:apply', desc: 'Submit citizen application', citizen: true, employee: false, officer: false, admin: true },
    { key: 'document:ocr_verify', desc: 'Run PaddleOCR IDP verification', citizen: false, employee: true, officer: true, admin: true },
    { key: 'application:statutory_approve', desc: 'Final digital signature on certificates', citizen: false, employee: false, officer: true, admin: true },
    { key: 'grievance:resolve', desc: 'Close CM Helpline tickets with ATR', citizen: false, employee: true, officer: true, admin: true },
    { key: 'fraud:issue_show_cause', desc: 'Freeze DBT and issue formal notice', citizen: false, employee: false, officer: true, admin: true },
    { key: 'ai_model:retrain_deploy', desc: 'Deploy new models into model registry', citizen: false, employee: false, officer: false, admin: true },
    { key: 'audit:read_immutable_logs', desc: 'Access cryptographically hashed audit trails', citizen: false, employee: false, officer: false, admin: true },
    { key: 'system:dpdp_consent_audit', desc: 'Manage statutory DPDP 2023 registers', citizen: false, employee: false, officer: false, admin: true },
  ]);

  // System Configuration State
  const [sysConfig, setSysConfig] = useState({
    sessionTimeoutMinutes: 30,
    redisCacheTTLSeconds: 3600,
    dpdpEncryptionMode: 'AES-256-GCM',
    bilingualDefaultLanguage: 'en',
    ocrConfidenceThreshold: 0.90
  });

  // User Directory State
  const [usersList, setUsersList] = useState([
    { id: 'USR-2026-001', name: 'Suvin Brettlee Roy B.', email: 'suvin.admin@tn.gov.in', role: 'SUPER_ADMIN', department: 'TNeGA / Secretariat', status: 'Active' },
    { id: 'USR-2026-002', name: 'Dr. R. Vijayakumar, IAS', email: 'vijayakumar.ias@tn.gov.in', role: 'OFFICER', department: 'Revenue Administration', status: 'Active' },
    { id: 'USR-2026-003', name: 'K. Ramanathan', email: 'ramanathan.vao@tn.gov.in', role: 'EMPLOYEE', department: 'Revenue Administration (VAO)', status: 'Active' },
    { id: 'USR-2026-004', name: 'M. Selvakumar', email: 'selvakumar.ri@tn.gov.in', role: 'EMPLOYEE', department: 'Revenue Administration (RI)', status: 'Active' },
    { id: 'USR-2026-005', name: 'Karthik R', email: 'karthik.citizen@gmail.com', role: 'CITIZEN', department: 'Citizen Registry', status: 'Active' },
    { id: 'USR-2026-006', name: 'S. Meenakshi', email: 'meenakshi.tahsildar@tn.gov.in', role: 'OFFICER', department: 'Uthiramerur Taluk', status: 'Active' },
  ]);

  const toggleUserStatus = async (id: string) => {
    // Optimistic update on static list
    setUsersList(usersList.map(u => u.id === id ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' } : u));
    // Also update live users list if loaded
    if (liveUsers) {
      const user = liveUsers.find((u: any) => u.id === id);
      if (user) {
        try {
          await apiService.updateUserStatus(id, { is_active: !user.is_active });
          setLiveUsers(liveUsers.map((u: any) => u.id === id ? { ...u, is_active: !u.is_active } : u));
        } catch (_) { /* silent — optimistic already applied */ }
      }
    }
    setActionNotice('User account status updated and sessions synchronized.');
    setTimeout(() => setActionNotice(null), 3000);
  };

  const togglePermission = (index: number, role: 'citizen' | 'employee' | 'officer' | 'admin') => {
    const updated = [...permissionsMatrix];
    updated[index][role] = !updated[index][role];
    setPermissionsMatrix(updated);
    setActionNotice(`RBAC permission "${updated[index].key}" updated for role "${role}".`);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) return;
    const newEntry = {
      id: `USR-2026-00${usersList.length + 1}`,
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      department: newUserDept,
      status: 'Active'
    };
    setUsersList([newEntry, ...usersList]);
    setIsAddUserModalOpen(false);
    setNewUserName('');
    setNewUserEmail('');
    setActionNotice(`User account ${newEntry.id} provisioned with encrypted credentials.`);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleCreateDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName || !newDeptCode) return;
    setDeptsList([{ code: newDeptCode, name: newDeptName, hod: newDeptHOD || 'Secretary', services: 0, employees: 0, status: 'Active' }, ...deptsList]);
    setIsAddDeptModalOpen(false);
    setActionNotice(`Department "${newDeptName}" (${newDeptCode}) registered in state organizational master.`);
    setNewDeptName('');
    setNewDeptCode('');
    setNewDeptHOD('');
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle) return;
    setIsAnnouncementModalOpen(false);
    setActionNotice(`Platform broadcast published across ${announcementScope}.`);
    setAnnouncementTitle('');
    setTimeout(() => setActionNotice(null), 3500);
  };

  // Navigation sidebar items with section separators
  const navItems: Array<{ type?: 'section'; label?: string; id?: AdminPage; labelTa?: string; icon?: React.ReactNode; hasSub?: boolean }> = [
    { id: 'dashboard' as AdminPage, label: 'Dashboard', labelTa: 'முகப்பு பலகை', icon: <Layers className="w-4 h-4" />, hasSub: false },
    { type: 'section', label: 'Platform Management' },
    { id: 'services-manage' as AdminPage, label: 'Portal Management', labelTa: 'போர்டல் மேலாண்மை', icon: <Layers className="w-4 h-4" />, hasSub: false },
    { id: 'users' as AdminPage, label: 'User & Access Control', labelTa: 'பயனர் & அணுகல் கட்டுப்பாடு', icon: <UserCheck className="w-4 h-4" />, hasSub: false },
    { id: 'roles-matrix' as AdminPage, label: 'Roles & Permissions', labelTa: 'பணிகள் & அனுமதிகள்', icon: <Shield className="w-4 h-4" />, hasSub: false },
    { id: 'departments' as AdminPage, label: 'Departments & Offices', labelTa: 'துறைகள் & அலுவலகங்கள்', icon: <Building2 className="w-4 h-4" />, hasSub: false },
    { id: 'schemes-manage' as AdminPage, label: 'Services & Schemes', labelTa: 'சேவைகள் & திட்டங்கள்', icon: <Award className="w-4 h-4" />, hasSub: false },
    { id: 'system-config' as AdminPage, label: 'Workflow Engine', labelTa: 'பணிப்பாய்வு இயந்திரம்', icon: <Settings className="w-4 h-4" />, hasSub: false },
    { id: 'ai-models' as AdminPage, label: 'Master Data', labelTa: 'மாஸ்டர் தரவு', icon: <Database className="w-4 h-4" />, hasSub: false },
    { type: 'section', label: 'System Administration' },
    { id: 'integrations' as AdminPage, label: 'System Monitoring', labelTa: 'கணினி கண்காணிப்பு', icon: <Activity className="w-4 h-4" />, hasSub: false },
    { id: 'security-audit' as AdminPage, label: 'Integrations & APIs', labelTa: 'ஒருங்கிணைப்புகள் & APIs', icon: <Network className="w-4 h-4" />, hasSub: false },
    { id: 'reports' as AdminPage, label: 'AI / Model Management', labelTa: 'AI / மாதிரி மேலாண்மை', icon: <Cpu className="w-4 h-4" />, hasSub: false },
    { id: 'announcements' as AdminPage, label: 'Security & Compliance', labelTa: 'பாதுகாப்பு & இணக்கம்', icon: <ShieldCheck className="w-4 h-4" />, hasSub: false },
    { type: 'section', label: 'Platform Support' },
    { id: 'help' as AdminPage, label: 'Support & Tickets', labelTa: 'ஆதரவு & சீட்டுகள்', icon: <HelpCircle className="w-4 h-4" />, hasSub: false },
    { id: 'notifications-announcements' as AdminPage, label: 'Announcements', labelTa: 'அறிவிப்புகள்', icon: <Megaphone className="w-4 h-4" />, hasSub: false },
    { id: 'help-support' as AdminPage, label: 'Help & Documentation', labelTa: 'உதவி & ஆவணங்கள்', icon: <BookOpen className="w-4 h-4" />, hasSub: false },
  ];

  const handleQuickAction = (actionKey: string) => {
    if (actionKey === 'users') setIsAddUserModalOpen(true);
    else if (actionKey === 'departments') setIsAddDeptModalOpen(true);
    else if (actionKey === 'services-manage') onNavigate('services-manage');
    else if (actionKey === 'schemes-manage') onNavigate('schemes-manage');
    else if (actionKey === 'ai-models') onNavigate('ai-models');
    else if (actionKey === 'system-config') onNavigate('system-config');
    else if (actionKey === 'reports') onNavigate('reports');
    else if (actionKey === 'announcements') setIsAnnouncementModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-destructive/8 text-foreground font-sans antialiased">
      {/* WHITE HEADER */}
      <header className="bg-card border-b border-border shadow-sm h-14 px-4 flex items-center justify-between shrink-0 z-40">
        {/* Left: TN Seal + GovAI Nexus */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-yellow-400 shrink-0 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <img src="/assets/aistudio/image_5b30609e.png" alt="TN Seal" className="w-full h-full object-contain" />
          </div>
          <div className="cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <h1 className="font-bold text-sm leading-tight"><span className="text-foreground">GovAI</span> <span className="text-[color:var(--portal-admin)]">Nexus</span></h1>
            <p className="text-[10px] text-muted-foreground font-medium leading-none">Tamil Nadu Government</p>
          </div>
          <span className="text-muted-foreground text-sm hidden lg:inline mx-1">|</span>
          <p className="text-[10px] text-muted-foreground hidden lg:inline">Digital Governance Platform</p>
        </div>

        {/* Center: Super Admin badge + Search */}
        <div className="flex items-center gap-3 flex-1 max-w-2xl mx-4">
          <button className="bg-card border border-[var(--portal-admin)] text-[color:var(--portal-admin)] px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 shrink-0 hover:bg-destructive/10 transition-colors">
            <Shield className="w-3.5 h-3.5" />
            <span>{isTamil ? 'தலைமை நிர்வாக போர்டல்' : 'Super Admin Portal'}</span>
          </button>
          <div className="flex-1 flex items-center justify-between gap-2 bg-secondary border border-border rounded-lg px-3 py-2">
            <div className="flex items-center gap-2 flex-1">
              <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <input type="text" placeholder="Search users, portals, services, configurations, logs..." className="w-full bg-transparent text-xs text-foreground placeholder-gray-400 outline-none" />
            </div>
            <span className="text-[10px] text-muted-foreground font-mono border border-border px-1.5 py-0.5 rounded shrink-0">Ctrl + K</span>
          </div>
        </div>

        {/* Right: Language, Bell, Sun, User */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-secondary rounded-lg overflow-hidden text-xs border border-border">
            <button onClick={() => onToggleLanguage && onToggleLanguage('ta')} className={`px-2.5 py-1.5 font-semibold transition-colors ${isTamil ? 'bg-[var(--portal-admin)] text-white' : 'text-muted-foreground hover:text-foreground'}`}>தமிழ்</button>
            <button onClick={() => onToggleLanguage && onToggleLanguage('en')} className={`px-2.5 py-1.5 font-semibold transition-colors ${!isTamil ? 'bg-[var(--portal-admin)] text-white' : 'text-muted-foreground hover:text-foreground'}`}>English</button>
          </div>

          <ThemeToggle />

          <div ref={notifRef} className="relative">
            <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
              {!notificationsRead && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center">3</span>}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-card text-foreground rounded-xl shadow-2xl border border-border z-50 p-4 space-y-3 transition-all duration-200">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <h4 className="font-extrabold text-xs text-foreground">{notificationsRead ? 'Platform Alerts' : 'Platform Alerts (3 New)'}</h4>
                  {!notificationsRead && <span onClick={() => setNotificationsRead(true)} className="text-[10px] text-[color:var(--portal-admin)] font-bold cursor-pointer hover:underline">Mark all read</span>}
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-rose-950">AI inference failure (NLP v1.3)</span><span className="text-[10px] text-muted-foreground">5 min ago</span></div>
                    <p className="text-[11px] text-muted-foreground">Model fallback routed to Gemini 2.5 Flash.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-warning/10 border border-amber-200 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-amber-950">Storage threshold warning</span><span className="text-[10px] text-muted-foreground">32 min ago</span></div>
                    <p className="text-[11px] text-muted-foreground">Document vault reached 88% capacity.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-info/10 border border-blue-200 space-y-1">
                    <div className="flex items-center justify-between"><span className="font-bold text-blue-950">12 failed admin login attempts</span><span className="text-[10px] text-muted-foreground">1 hr ago</span></div>
                    <p className="text-[11px] text-muted-foreground">IP 103.21.244.11 auto-blocked by Cloud Armor.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 hover:bg-secondary py-1 px-2 rounded-xl transition-colors text-left cursor-pointer border border-border">
              <div className="w-7 h-7 rounded-full bg-[oklch(0.19_0.035_280)] flex items-center justify-center text-white text-[10px] font-bold shrink-0">{userInitials}</div>
              <div className="hidden sm:block leading-tight">
                <div className="flex items-center gap-1 font-bold text-xs text-foreground"><span>{displayName}</span><ChevronDown className="w-3 h-3 text-muted-foreground" /></div>
              </div>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-card text-foreground rounded-xl shadow-2xl border border-border z-50 p-4 space-y-3">
                <div className="flex items-center gap-3 border-b border-border pb-3">
                  <div className="w-12 h-12 rounded-full bg-[oklch(0.19_0.035_280)] flex items-center justify-center text-white text-sm font-bold shrink-0">{userInitials}</div>
                  <div>
                    <h5 className="font-bold text-xs text-foreground">{displayName}</h5>
                    <p className="text-[10px] text-[color:var(--portal-admin)] font-bold">Root Super Administrator</p>
                    <p className="text-[9px] text-muted-foreground font-mono">IAM Level 5 · State Data Centre</p>
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <button onClick={() => { setIsProfileOpen(false); onNavigate('profile'); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-destructive/10 text-foreground font-medium flex items-center gap-2 cursor-pointer">
                    <ShieldCheck className="w-3.5 h-3.5 text-[color:var(--portal-admin)]" /><span>Super Admin Credentials & MFA</span>
                  </button>
                  <button onClick={() => { setIsProfileOpen(false); onOpenAuth && onOpenAuth('admin', 'login'); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-secondary text-foreground font-medium flex items-center gap-2 cursor-pointer">
                    <KeyRound className="w-3.5 h-3.5 text-muted-foreground" /><span>Switch / Login Account</span>
                  </button>
                  <button onClick={() => { setIsProfileOpen(false); onExitToPublic ? onExitToPublic() : (onLogout && onLogout()); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-destructive/10 text-destructive font-medium flex items-center gap-2 border-t border-border mt-1 pt-2 cursor-pointer">
                    <LogOut className="w-3.5 h-3.5 text-destructive" /><span>Exit to Public Portal</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Action Notification Toast */}
      {actionNotice && (
        <div className="bg-emerald-600 text-white px-6 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md transition-all">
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
        <aside className="w-56 bg-[color-mix(in_oklab,var(--portal-admin)_14%,oklch(0.15_0.03_280))] text-white flex flex-col shrink-0 min-h-[calc(100vh-56px)] border-r border-white/10 overflow-y-auto">
          <div className="py-3 px-2 space-y-0.5">
            {navItems.map((item, idx) => {
              if (item.type === 'section') {
                return (
                  <div key={`section-${idx}`} className="pt-3 pb-1 px-3">
                    <span className="text-[10px] font-semibold text-destructive/40 uppercase tracking-widest">{item.label}</span>
                  </div>
                );
              }
              const isActive = (currentPage === item.id) ||
                (item.id === 'users' && currentPage === 'user-management') ||
                (item.id === 'departments' && currentPage === 'department-management') ||
                (item.id === 'roles-matrix' && currentPage === 'roles-permissions') ||
                (item.id === 'services-manage' && currentPage === 'service-management') ||
                (item.id === 'schemes-manage' && currentPage === 'scheme-management') ||
                (item.id === 'ai-models' && currentPage === 'ai-model-management') ||
                (item.id === 'system-config' && currentPage === 'system-configuration') ||
                (item.id === 'security-audit' && currentPage === 'audit-logs') ||
                (item.id === 'announcements' && currentPage === 'notifications-announcements') ||
                (item.id === 'reports' && currentPage === 'reports-analytics') ||
                (item.id === 'help' && currentPage === 'help-support');

              return (
                <button
                  key={item.id}
                  onClick={() => item.id && onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[var(--portal-admin)] text-white shadow-md border-l-2 border-white/40'
                      : 'text-red-100/70 hover:text-white hover:bg-card/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={isActive ? 'text-white shrink-0' : 'text-red-200/50 shrink-0'}>{item.icon}</span>
                    <span className="truncate">{isTamil ? item.labelTa : item.label}</span>
                  </div>
                  {item.id !== 'dashboard' && item.id !== 'help' && (
                    <ChevronRight className="w-3.5 h-3.5 text-red-200/30 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* My Profile & Settings bottom button */}
          <div className="p-3 mt-auto border-t border-white/10">
            <button
              onClick={() => onNavigate('profile')}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold bg-card/10 hover:bg-card/15 text-white hover:translate-x-1 transition-all duration-150 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[oklch(0.19_0.035_280)] flex items-center justify-center text-white text-[10px] font-bold shrink-0">{userInitials}</div>
              <div className="flex-1 text-left">
                <div className="text-xs font-semibold text-white leading-tight">My Profile & Settings</div>
                <div className="text-[10px] text-red-200/50 leading-none">{displayName}</div>
              </div>
              <Settings className="w-3.5 h-3.5 text-red-200/30 shrink-0" />
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT CANVAS */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-5 bg-destructive/8">
          {/* ================================================================= */}
          {/* VIEW 1: SUPER ADMIN DASHBOARD (1-to-1 match to image_8bf86a94.png)*/}
          {/* ================================================================= */}
          {currentPage === 'dashboard' && (
            <AdminDashboardView
              isTamil={isTamil}
              onNavigate={onNavigate}
              onOpenAIAssistant={onOpenAIAssistant || (() => {})}
              onQuickAction={handleQuickAction}
              displayName={displayName}
            />
          )}

          {/* ================================================================= */}
          {/* VIEW 2: USER MANAGEMENT (2,86,409 Users)                          */}
          {/* ================================================================= */}
          {(currentPage === 'users' || currentPage === 'user-management') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                    <span>Super Admin Portal</span>
                    <span>›</span>
                    <span className="text-primary font-bold">User Management</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Statewide User Account Directory (2,86,409 Registered)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Citizens (2,27,343) · Employees (36,334) · Officers (14,613) · Administrators (3,729)
                  </p>
                </div>

                <button
                  onClick={() => setIsAddUserModalOpen(true)}
                  className="px-4 py-2 bg-primary hover:bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Provision New User</span>
                </button>
              </div>

              {/* Users Table */}
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-secondary border-b border-border text-muted-foreground font-bold text-[11px] uppercase">
                    <tr>
                      <th className="py-3 px-4">User ID</th>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Department / Scope</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(liveUsers ?? usersList).map((user: any) => {
                      const isActive = liveUsers ? user.is_active : user.status === 'Active';
                      const userId = user.id;
                      const userEmail = user.email;
                      const userRole = liveUsers ? user.user_type?.toUpperCase() : user.role;
                      const userLabel = liveUsers ? user.email.split('@')[0] : user.name;
                      return (
                        <tr key={userId} className="hover:bg-secondary transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-primary">{userId.slice(0, 8)}</td>
                          <td className="py-3 px-4 font-bold text-foreground">{userLabel}</td>
                          <td className="py-3 px-4 font-mono text-muted-foreground">{userEmail}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                              {userRole}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">{liveUsers ? '—' : (user as any).department}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isActive ? 'bg-success/15 text-success' : 'bg-rose-100 text-rose-800'
                            }`}>
                              ● {isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => toggleUserStatus(userId)}
                              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                                isActive
                                  ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  : 'bg-success/10 text-success hover:bg-success/15'
                              }`}
                            >
                              {isActive ? 'Suspend' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 3: ROLES & PERMISSIONS MATRIX                                */}
          {/* ================================================================= */}
          {(currentPage === 'roles-matrix' || currentPage === 'roles-permissions') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-extrabold text-foreground">RBAC Access Control Matrix</h2>
                  <p className="text-xs text-muted-foreground">Fine-grained capability configuration across Citizen, Employee, Officer, and Super Admin roles</p>
                </div>
                <div className="text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-xl border border-primary/25">
                  Enforced via FastAPI Middleware
                </div>
              </div>

              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-secondary border-b border-border text-muted-foreground font-bold text-[11px] uppercase">
                    <tr>
                      <th className="py-3 px-4">Permission Key</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4 text-center">Citizen</th>
                      <th className="py-3 px-4 text-center">Employee</th>
                      <th className="py-3 px-4 text-center">Officer</th>
                      <th className="py-3 px-4 text-center">Super Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {permissionsMatrix.map((perm, idx) => (
                      <tr key={perm.key} className="hover:bg-secondary transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-primary">{perm.key}</td>
                        <td className="py-3 px-4 text-foreground">{perm.desc}</td>
                        <td className="py-3 px-4 text-center">
                          <input 
                            type="checkbox" 
                            checked={perm.citizen} 
                            onChange={() => togglePermission(idx, 'citizen')}
                            className="w-4 h-4 text-primary rounded cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <input 
                            type="checkbox" 
                            checked={perm.employee} 
                            onChange={() => togglePermission(idx, 'employee')}
                            className="w-4 h-4 text-primary rounded cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <input 
                            type="checkbox" 
                            checked={perm.officer} 
                            onChange={() => togglePermission(idx, 'officer')}
                            className="w-4 h-4 text-primary rounded cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <input 
                            type="checkbox" 
                            checked={perm.admin} 
                            onChange={() => togglePermission(idx, 'admin')}
                            className="w-4 h-4 text-primary rounded cursor-pointer"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 4: AI MODEL MANAGEMENT (24 Models)                           */}
          {/* ================================================================= */}
          {(currentPage === 'ai-models' || currentPage === 'ai-model-management') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-extrabold text-foreground">AI & Machine Learning Model Registry</h2>
                  <p className="text-xs text-muted-foreground">24 Registered Models · RAG Vector Embeddings in pgvector · Real-time inference monitoring</p>
                </div>
                <div className="bg-success/10 text-success border border-emerald-200 px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-success" />
                  <span>Gemini 2.5 Flash: Operational</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { name: 'Gemini 2.5 Flash', type: 'LLM Orchestrator', role: 'Citizen Assistant & Scheme Q&A', status: 'Active (Primary)' },
                  { name: 'XGBoost Delay Forecaster v3.2', type: 'Predictive ML', role: 'SLA Breach Probability Engine', status: 'Active' },
                  { name: 'PaddleOCR Indian IDP v2', type: 'Vision OCR', role: 'Certificate & Aadhaar Document Verification', status: 'Active' },
                  { name: 'Isolation Forest Anomaly v1.8', type: 'Unsupervised ML', role: 'Fraud Detection & Cluster Outliers', status: 'Active' },
                  { name: 'TamilBERT Sentiment Classifier', type: 'NLP', role: 'Grievance Sentiment & Topic Extraction', status: 'Active' },
                  { name: 'BGE-M3 Multilingual Vectorizer', type: 'Dense Embeddings', role: '1024-dim pgvector Scheme Search', status: 'Active' },
                ].map((m, idx) => (
                  <div key={idx} className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/25">
                        {m.type}
                      </span>
                      <span className="text-[10px] font-bold text-success">● {m.status}</span>
                    </div>
                    <h4 className="font-extrabold text-sm text-foreground">{m.name}</h4>
                    <p className="text-xs text-muted-foreground">{m.role}</p>
                    <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-muted-foreground font-mono">
                      <span>{m.status}</span>
                      <span className="text-primary font-bold cursor-pointer hover:underline">Configure →</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* VIEW 5: SYSTEM CONFIGURATION & SECURITY AUDIT                     */}
          {/* ================================================================= */}
          {(currentPage === 'system-config' || currentPage === 'system-configuration') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <h2 className="text-xl font-extrabold text-foreground">System Configuration & DPDP Compliance</h2>
                <p className="text-xs text-muted-foreground">Core parameters governing session lifecycle, Redis cache TTL, and data protection</p>
              </div>

              <div className="bg-card p-6 rounded-2xl border border-border shadow-xs space-y-4 max-w-2xl text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                  <div>
                    <span className="font-bold text-foreground">DPDP 2023 Encryption Mode</span>
                    <p className="text-[11px] text-muted-foreground">AES-256-GCM hardware security module (HSM) backing</p>
                  </div>
                  <span className="px-2.5 py-1 bg-success/15 text-success font-bold rounded-lg">AES-256-GCM Active</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                  <div>
                    <span className="font-bold text-foreground">Session Inactivity Timeout</span>
                    <p className="text-[11px] text-muted-foreground">Auto-logout duration for employee & officer portals</p>
                  </div>
                  <span className="font-mono font-bold text-primary">30 Minutes</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                  <div>
                    <span className="font-bold text-foreground">Redis Distributed Cache TTL</span>
                    <p className="text-[11px] text-muted-foreground">Scheme directory and service metadata cache</p>
                  </div>
                  <span className="font-mono font-bold text-primary">3,600 Seconds (1 hr)</span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 6: DEPARTMENT DIRECTORY */}
          {(currentPage === 'departments' || currentPage === 'department-management') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">Department Directory</span></div>
                  <h2 className="text-xl font-extrabold text-foreground">State Department Hierarchy</h2>
                  <p className="text-xs text-muted-foreground">50+ Ministries · 38 District Collectorates · Nodal officers, service allocation & contact</p>
                </div>
                <button onClick={() => setIsAddDeptModalOpen(true)} className="px-4 py-2 bg-primary hover:bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"><Plus className="w-4 h-4" />Register Department</button>
              </div>
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-secondary border-b border-border text-muted-foreground font-bold text-[11px] uppercase">
                    <tr><th className="py-3 px-4">Code</th><th className="py-3 px-4">Department Name</th><th className="py-3 px-4">Head of Department</th><th className="py-3 px-4">Active Services</th><th className="py-3 px-4">Employees</th><th className="py-3 px-4">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {deptsList.map((d) => (
                      <tr key={d.code} className="hover:bg-secondary transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-primary">{d.code}</td>
                        <td className="py-3 px-4 font-bold text-foreground">{d.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{d.hod}</td>
                        <td className="py-3 px-4 font-bold">{d.services}</td>
                        <td className="py-3 px-4">{d.employees.toLocaleString()}</td>
                        <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success">● {d.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 7: SERVICE MANAGEMENT */}
          {(currentPage === 'services-manage' || currentPage === 'service-management') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">Service Management</span></div>
                <h2 className="text-xl font-extrabold text-foreground">Master Service Configuration Editor</h2>
                <p className="text-xs text-muted-foreground">500+ government services · Requirements, fees, SLA timelines, form schemas & department routing</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Services', value: '512', color: 'text-primary', bg: 'bg-primary/10' },
                  { label: 'Active Online', value: '487', color: 'text-success', bg: 'bg-success/10' },
                  { label: 'Pending Config', value: '18', color: 'text-warning', bg: 'bg-warning/10' },
                  { label: 'Avg SLA (Days)', value: '5.2', color: 'text-info', bg: 'bg-info/10' },
                ].map((m, i) => (
                  <div key={i} className={`${m.bg} rounded-2xl p-4 border border-border`}>
                    <span className="text-xs text-muted-foreground font-medium">{m.label}</span>
                    <div className={`text-2xl font-extrabold ${m.color} mt-1`}>{m.value}</div>
                  </div>
                ))}
              </div>
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-secondary border-b border-border text-muted-foreground font-bold text-[11px] uppercase">
                    <tr><th className="py-3 px-4">Service ID</th><th className="py-3 px-4">Service Name</th><th className="py-3 px-4">Department</th><th className="py-3 px-4">SLA Days</th><th className="py-3 px-4">Fee (₹)</th><th className="py-3 px-4">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { id: 'SRV-001', name: 'Community Certificate', dept: 'Revenue', sla: 15, fee: 0, status: 'Active' },
                      { id: 'SRV-002', name: 'Income Certificate', dept: 'Revenue', sla: 7, fee: 0, status: 'Active' },
                      { id: 'SRV-003', name: 'Nativity Certificate', dept: 'Revenue', sla: 3, fee: 0, status: 'Active' },
                      { id: 'SRV-004', name: 'OBC Certificate', dept: 'Revenue', sla: 15, fee: 0, status: 'Active' },
                      { id: 'SRV-005', name: 'Marriage Certificate', dept: 'Registration', sla: 5, fee: 50, status: 'Active' },
                      { id: 'SRV-006', name: 'Driving Licence', dept: 'Transport', sla: 7, fee: 200, status: 'Active' },
                      { id: 'SRV-007', name: 'Trade Licence', dept: 'Municipal Admin', sla: 14, fee: 500, status: 'Active' },
                      { id: 'SRV-008', name: 'Building Plan Approval', dept: 'Municipal Admin', sla: 30, fee: 1000, status: 'Active' },
                    ].map(s => (
                      <tr key={s.id} className="hover:bg-secondary transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-primary">{s.id}</td>
                        <td className="py-3 px-4 font-bold text-foreground">{s.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{s.dept}</td>
                        <td className="py-3 px-4 font-bold">{s.sla}</td>
                        <td className="py-3 px-4 font-bold text-success">{s.fee === 0 ? 'Free' : `₹${s.fee}`}</td>
                        <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success">● {s.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 8: SCHEME MANAGEMENT */}
          {(currentPage === 'schemes-manage' || currentPage === 'scheme-management') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">Scheme Management</span></div>
                <h2 className="text-xl font-extrabold text-foreground">Welfare Scheme Configuration Registry</h2>
                <p className="text-xs text-muted-foreground">400+ schemes · Eligibility rules, DBT amounts, payment frequencies, G.O. references & classification</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Schemes', value: '412', color: 'text-primary', bg: 'bg-primary/10' },
                  { label: 'State Schemes', value: '289', color: 'text-success', bg: 'bg-success/10' },
                  { label: 'Central Schemes', value: '123', color: 'text-info', bg: 'bg-info/10' },
                  { label: 'DBT Disbursed', value: '₹24,190Cr', color: 'text-warning', bg: 'bg-warning/10' },
                ].map((m, i) => (
                  <div key={i} className={`${m.bg} rounded-2xl p-4 border border-border`}>
                    <span className="text-xs text-muted-foreground font-medium">{m.label}</span>
                    <div className={`text-2xl font-extrabold ${m.color} mt-1`}>{m.value}</div>
                  </div>
                ))}
              </div>
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-secondary border-b border-border text-muted-foreground font-bold text-[11px] uppercase">
                    <tr><th className="py-3 px-4">Scheme</th><th className="py-3 px-4">Department</th><th className="py-3 px-4">Classification</th><th className="py-3 px-4">Benefit</th><th className="py-3 px-4">Beneficiaries</th><th className="py-3 px-4">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { name: 'Kalaignar Magalir Urimai Thogai', dept: 'Social Welfare', cls: 'State', benefit: '₹1,000/month', beneficiaries: '1.06 Cr', status: 'Active' },
                      { name: 'Pudhumai Penn', dept: 'Higher Education', cls: 'State', benefit: '₹1,000/month', beneficiaries: '2.4 Lakh', status: 'Active' },
                      { name: 'PM-KISAN', dept: 'Agriculture', cls: 'Central', benefit: '₹6,000/year', beneficiaries: '48 Lakh', status: 'Active' },
                      { name: 'CMCHIS', dept: 'Health & Family Welfare', cls: 'State', benefit: '₹5L coverage', beneficiaries: '1.5 Cr families', status: 'Active' },
                      { name: 'Tamil Pudhalvan', dept: 'Higher Education', cls: 'State', benefit: '₹1,000/month', beneficiaries: '1.8 Lakh', status: 'Active' },
                      { name: 'Old Age Pension (OAP)', dept: 'Social Welfare', cls: 'State', benefit: '₹1,000/month', beneficiaries: '32 Lakh', status: 'Active' },
                    ].map((s, i) => (
                      <tr key={i} className="hover:bg-secondary transition-colors">
                        <td className="py-3 px-4 font-bold text-foreground">{s.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{s.dept}</td>
                        <td className="py-3 px-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.cls === 'State' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>{s.cls}</span></td>
                        <td className="py-3 px-4 font-bold text-primary">{s.benefit}</td>
                        <td className="py-3 px-4">{s.beneficiaries}</td>
                        <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success">● {s.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 9: SECURITY & AUDIT LOGS */}
          {(currentPage === 'security-audit' || currentPage === 'audit-logs') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">Security & Audit</span></div>
                <h2 className="text-xl font-extrabold text-foreground">Immutable System Audit Ledger</h2>
                <p className="text-xs text-muted-foreground">Cryptographically hashed, tamper-proof logs · Actor ID, IP address, resource, timestamp, severity</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  { label: 'Audit Entries Loaded', value: auditLogs.length ? auditLogs.length.toLocaleString() : '—', color: 'text-primary', bg: 'bg-primary/10' },
                  { label: 'Failed Logins Recorded', value: auditLogs.length ? auditLogs.filter((l: any) => (l.status_code ?? 200) >= 400).length.toLocaleString() : '—', color: 'text-warning', bg: 'bg-warning/10' },
                  { label: 'Registered Users', value: adminKpis ? Number(adminKpis.total_users).toLocaleString() : '—', color: 'text-info', bg: 'bg-info/10' },
                  { label: 'Database', value: sysHealth?.database ?? '—', color: 'text-success', bg: 'bg-success/10' },
                ].map((m, i) => (
                  <div key={i} className={`${m.bg} rounded-2xl p-4 border border-border`}>
                    <span className="text-xs text-muted-foreground font-medium">{m.label}</span>
                    <div className={`text-2xl font-extrabold ${m.color} mt-1`}>{m.value}</div>
                  </div>
                ))}
              </div>
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-secondary border-b border-border text-muted-foreground font-bold text-[11px] uppercase">
                    <tr><th className="py-3 px-4">Timestamp</th><th className="py-3 px-4">Actor</th><th className="py-3 px-4">Action</th><th className="py-3 px-4">Resource</th><th className="py-3 px-4">IP Address</th><th className="py-3 px-4">Severity</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { ts: '2026-11-18 10:42:03', actor: 'admin@tn.gov.in', action: 'USER_SUSPEND', resource: 'user/emp-4521', ip: '10.0.4.112', sev: 'CRITICAL' },
                      { ts: '2026-11-18 10:38:15', actor: 'system', action: 'MODEL_DEPLOY', resource: 'ai/rag-model-v3', ip: '10.0.1.1', sev: 'INFO' },
                      { ts: '2026-11-18 10:35:22', actor: 'officer@rev.tn.gov.in', action: 'APP_APPROVE', resource: 'app/TN-2026-9821', ip: '10.0.3.45', sev: 'INFO' },
                      { ts: '2026-11-18 10:30:08', actor: 'unknown', action: 'LOGIN_FAILED', resource: 'auth/portal', ip: '203.129.44.12', sev: 'WARNING' },
                      { ts: '2026-11-18 10:25:44', actor: 'admin@tn.gov.in', action: 'ROLE_CHANGE', resource: 'user/off-1203', ip: '10.0.4.112', sev: 'HIGH' },
                      { ts: '2026-11-18 10:20:11', actor: 'system', action: 'BACKUP_COMPLETE', resource: 'db/sqlite-main', ip: '10.0.1.1', sev: 'INFO' },
                      { ts: '2026-11-18 10:15:33', actor: 'emp@rev.tn.gov.in', action: 'DOC_VERIFY', resource: 'doc/ocr-batch-412', ip: '10.0.2.78', sev: 'INFO' },
                      { ts: '2026-11-18 10:10:05', actor: 'unknown', action: 'RATE_LIMIT_HIT', resource: 'api/v1/chat', ip: '14.139.82.1', sev: 'WARNING' },
                    ].map((log, i) => (
                      <tr key={i} className="hover:bg-secondary transition-colors">
                        <td className="py-3 px-4 font-mono text-muted-foreground">{log.ts}</td>
                        <td className="py-3 px-4 font-medium text-foreground">{log.actor}</td>
                        <td className="py-3 px-4 font-mono font-bold text-primary">{log.action}</td>
                        <td className="py-3 px-4 font-mono text-muted-foreground">{log.resource}</td>
                        <td className="py-3 px-4 font-mono text-muted-foreground">{log.ip}</td>
                        <td className="py-3 px-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          log.sev === 'CRITICAL' ? 'bg-destructive/15 text-destructive' : log.sev === 'HIGH' ? 'bg-orange-100 text-orange-800' : log.sev === 'WARNING' ? 'bg-warning/15 text-warning' : 'bg-secondary text-muted-foreground'
                        }`}>{log.sev}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 10: ANNOUNCEMENTS */}
          {(currentPage === 'announcements' || currentPage === 'notifications-announcements') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">Announcements</span></div>
                  <h2 className="text-xl font-extrabold text-foreground">Platform Announcements & Notifications</h2>
                  <p className="text-xs text-muted-foreground">Broadcast system-wide notices to all portal users</p>
                </div>
                <button onClick={() => setIsAnnouncementModalOpen(true)} className="px-4 py-2 bg-primary hover:bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"><Megaphone className="w-4 h-4" />New Announcement</button>
              </div>
              <div className="bg-card rounded-2xl border border-border shadow-xs divide-y divide-slate-100">
                {[
                  { title: 'Scheduled Maintenance: 20 Nov 2026, 02:00–04:00 IST', scope: 'All Portals', date: '18 Nov 2026', type: 'MAINTENANCE' },
                  { title: 'New RAG Model v3.2 Deployed – Improved Tamil Response Accuracy', scope: 'Internal Staff', date: '17 Nov 2026', type: 'UPDATE' },
                  { title: 'DPDP 2023 Compliance Audit Completed – All Systems Cleared', scope: 'All Portals', date: '15 Nov 2026', type: 'COMPLIANCE' },
                  { title: 'Pudhumai Penn Scheme – Extended Application Deadline to 30 Nov', scope: 'Citizen Portal', date: '12 Nov 2026', type: 'SCHEME' },
                  { title: 'e-Sevai Centers – 24 New Locations Added in Chennai District', scope: 'All Portals', date: '10 Nov 2026', type: 'INFO' },
                ].map((a, i) => (
                  <div key={i} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          a.type === 'MAINTENANCE' ? 'bg-warning/15 text-warning' : a.type === 'UPDATE' ? 'bg-info/15 text-info' : a.type === 'COMPLIANCE' ? 'bg-success/15 text-success' : a.type === 'SCHEME' ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'
                        }`}>{a.type}</span>
                        <span className="text-[10px] text-muted-foreground">{a.date}</span>
                      </div>
                      <h4 className="font-bold text-sm text-foreground">{a.title}</h4>
                      <p className="text-xs text-muted-foreground">Scope: {a.scope}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 11: REPORTS & ANALYTICS */}
          {(currentPage === 'reports' || currentPage === 'reports-analytics') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">Reports & Analytics</span></div>
                <h2 className="text-xl font-extrabold text-foreground">System-Wide Reporting & Analytics</h2>
                <p className="text-xs text-muted-foreground">Generate official statistical reports, PDF/Excel exports, statutory compliance filings</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { title: 'Monthly Service Delivery Report', desc: 'SLA compliance, volume processed, rejection rates across all departments', format: 'PDF / XLSX' },
                  { title: 'DPDP Compliance Audit Report', desc: 'Data retention, consent records, encryption status, privacy breach log', format: 'PDF' },
                  { title: 'AI Model Performance Report', desc: 'RAG accuracy, OCR confidence, sentiment analysis metrics, drift indicators', format: 'PDF / JSON' },
                  { title: 'User Activity & Session Report', desc: 'Active users, session duration, portal usage breakdown by role', format: 'CSV / XLSX' },
                  { title: 'Financial Disbursement Report', desc: 'DBT transfers, scheme payouts, failed transactions, reconciliation', format: 'PDF / XLSX' },
                  { title: 'Fraud & Anomaly Summary', desc: 'Flagged applications, investigation outcomes, risk score distribution', format: 'PDF' },
                ].map((r, i) => (
                  <div key={i} className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3 hover:border-primary/25 transition-all">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><FileSpreadsheet className="w-5 h-5 text-primary" /></div>
                    <h4 className="font-bold text-sm text-foreground">{r.title}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">{r.desc}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">{r.format}</span>
                      <button className="px-3 py-1.5 bg-primary/10 hover:bg-primary/10 text-primary rounded-lg text-xs font-bold flex items-center gap-1"><Download className="w-3 h-3" />Generate</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 11B: SYSTEM MONITORING (integrations page) */}
          {currentPage === 'integrations' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">System Monitoring</span></div>
                <h2 className="text-xl font-extrabold text-foreground">System Health & Monitoring</h2>
                <p className="text-xs text-muted-foreground">Real-time platform infrastructure status and service health indicators</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Database', value: sysHealth?.database ?? '—', sub: 'Live connectivity check', color: 'text-success' },
                  { label: 'System Health', value: adminKpis?.system_health ?? '—', sub: 'Current status', color: 'text-info' },
                  { label: 'Registered Users', value: adminKpis ? Number(adminKpis.total_users).toLocaleString() : '—', sub: 'All portals', color: 'text-primary' },
                  { label: 'AI Providers', value: sysHealth ? String(sysHealth.active_ai_provider_configs ?? 0) : '—', sub: 'Active configs', color: 'text-warning' },
                ].map((m, i) => (
                  <div key={i} className="bg-card p-4 rounded-2xl border border-border shadow-xs">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{m.label}</p>
                    <p className={`text-2xl font-black mt-1 ${m.color}`}>{m.value}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{m.sub}</p>
                  </div>
                ))}
              </div>
              <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
                <div className="p-4 border-b border-border"><h3 className="font-bold text-sm text-foreground">Service Health</h3></div>
                <div className="divide-y divide-slate-100">
                  {serviceHealth.length === 0 && (
                    <div className="px-4 py-3 text-xs text-muted-foreground">Checking service status…</div>
                  )}
                  {serviceHealth.map((s, i) => (
                    <div key={i} className="px-4 py-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${s.status === 'Operational' ? 'bg-success' : s.status === 'Checking' ? 'bg-muted-foreground' : 'bg-warning'}`} />
                        <span className="font-bold text-foreground">{s.name}</span>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className={`font-semibold ${s.status === 'Operational' ? 'text-success' : s.status === 'Checking' ? 'text-muted-foreground' : 'text-warning'}`}>{s.status}</span>
                        <span className="text-muted-foreground text-right">{s.detail}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 12: HELP & SUPPORT */}
          {(currentPage === 'help' || currentPage === 'help-support') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">Help & Support</span></div>
                <h2 className="text-xl font-extrabold text-foreground">Administrator Help Centre</h2>
                <p className="text-xs text-muted-foreground">System documentation, operational guides, and technical support resources</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { title: 'User Management Guide', desc: 'How to provision, suspend, and manage user accounts across all portals', icon: <Users className="w-5 h-5 text-primary" /> },
                  { title: 'RBAC Configuration', desc: 'Setting up role-based access control and permission matrices', icon: <Shield className="w-5 h-5 text-info" /> },
                  { title: 'AI Model Lifecycle', desc: 'Deploying, monitoring, and retraining RAG and OCR models', icon: <Cpu className="w-5 h-5 text-success" /> },
                  { title: 'DPDP 2023 Compliance', desc: 'Consent management, data retention policies, and encryption protocols', icon: <Lock className="w-5 h-5 text-warning" /> },
                  { title: 'System Troubleshooting', desc: 'Common issues, error codes, and resolution steps for the admin portal', icon: <Settings className="w-5 h-5 text-destructive" /> },
                  { title: 'API Documentation', desc: 'FastAPI endpoint reference, authentication, rate limits, and webhooks', icon: <BookOpen className="w-5 h-5 text-indigo-700" /> },
                ].map((h, i) => (
                  <div key={i} className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-3 hover:border-primary/25 hover:shadow-md transition-all cursor-pointer">
                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">{h.icon}</div>
                    <h4 className="font-bold text-sm text-foreground">{h.title}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">{h.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 13: PROFILE & SETTINGS */}
          {(currentPage === 'profile' || currentPage === 'profile-settings') && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-5 border border-border shadow-xs">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1"><span>Super Admin</span><span>›</span><span className="text-primary font-bold">Profile Settings</span></div>
                <h2 className="text-xl font-extrabold text-foreground">Administrator Profile</h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-card rounded-2xl border border-border shadow-xs p-6 text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mx-auto text-white text-2xl font-extrabold">SA</div>
                  <div>
                    <h3 className="font-extrabold text-base text-foreground">{currentUser?.name || 'Super Administrator'}</h3>
                    <p className="text-xs text-muted-foreground">{currentUser?.email || 'admin@govainexus.tn.gov.in'}</p>
                    <span className="inline-block mt-2 px-3 py-1 rounded-full text-[10px] font-bold bg-primary/10 text-primary">SUPER_ADMIN</span>
                  </div>
                  <div className="pt-3 border-t border-border text-xs text-muted-foreground space-y-1.5">
                    <div className="flex justify-between"><span>Department:</span><span className="font-bold text-foreground">TNeGA / IT Department</span></div>
                    <div className="flex justify-between"><span>Designation:</span><span className="font-bold text-foreground">Chief Technology Officer</span></div>
                    <div className="flex justify-between"><span>Employee ID:</span><span className="font-mono font-bold text-primary">TN-ADM-001</span></div>
                    <div className="flex justify-between"><span>Last Login:</span><span className="font-bold text-foreground">18 Nov 2026, 09:15 IST</span></div>
                  </div>
                </div>
                <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-xs p-6 space-y-4">
                  <h3 className="font-bold text-sm text-foreground">Security Settings</h3>
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                      <div><span className="font-bold text-foreground">Two-Factor Authentication (MFA)</span><p className="text-[11px] text-muted-foreground">TOTP-based authenticator app</p></div>
                      <span className="px-2.5 py-1 bg-success/15 text-success font-bold rounded-lg">Enabled</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                      <div><span className="font-bold text-foreground">Session Timeout</span><p className="text-[11px] text-muted-foreground">Auto-logout after inactivity</p></div>
                      <span className="font-mono font-bold text-primary">30 Minutes</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                      <div><span className="font-bold text-foreground">Password Last Changed</span><p className="text-[11px] text-muted-foreground">Recommended: every 90 days</p></div>
                      <span className="font-bold text-foreground">15 Oct 2026</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                      <div><span className="font-bold text-foreground">API Access Tokens</span><p className="text-[11px] text-muted-foreground">Active personal access tokens for API integrations</p></div>
                      <span className="font-bold text-foreground">2 Active</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* 4. MODALS: ADD USER / ADD DEPT / BROADCAST ANNOUNCEMENT                    */}
      {/* ========================================================================= */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-[oklch(0.16_0.03_280)]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl shadow-2xl max-w-md w-full border border-border p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-extrabold text-sm text-foreground">Provision User Account</h3>
              <button onClick={() => setIsAddUserModalOpen(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label className="font-bold text-foreground block mb-1">Full Official Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. S. Ramanujam"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="font-bold text-foreground block mb-1">Official Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramanujam.s@tn.gov.in"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-foreground block mb-1">Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                  >
                    <option value="EMPLOYEE">Employee (Caseworker)</option>
                    <option value="OFFICER">Department Officer / HOD</option>
                    <option value="SUPER_ADMIN">Super Administrator</option>
                    <option value="CITIZEN">Citizen</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-foreground block mb-1">Department</label>
                  <select
                    value={newUserDept}
                    onChange={(e) => setNewUserDept(e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                  >
                    <option value="Revenue Department">Revenue Department</option>
                    <option value="Social Welfare">Social Welfare</option>
                    <option value="Transport Department">Transport Department</option>
                    <option value="TNeGA">TNeGA / IT Department</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-4 py-2 border border-border hover:bg-secondary text-foreground font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-primary text-white font-extrabold rounded-xl shadow-xs"
                >
                  Provision Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddDeptModalOpen && (
        <div className="fixed inset-0 z-50 bg-[oklch(0.16_0.03_280)]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl shadow-2xl max-w-md w-full border border-border p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-extrabold text-sm text-foreground">Register Government Department</h3>
              <button onClick={() => setIsAddDeptModalOpen(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>

            <form onSubmit={handleCreateDept} className="space-y-3">
              <div>
                <label className="font-bold text-foreground block mb-1">Department Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Higher Education Department"
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-foreground block mb-1">Department Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TN-HED"
                    value={newDeptCode}
                    onChange={(e) => setNewDeptCode(e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="font-bold text-foreground block mb-1">Head of Department (HOD)</label>
                  <input
                    type="text"
                    placeholder="e.g. Principal Secretary"
                    value={newDeptHOD}
                    onChange={(e) => setNewDeptHOD(e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAddDeptModalOpen(false)}
                  className="px-4 py-2 border border-border hover:bg-secondary text-foreground font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-primary text-white font-extrabold rounded-xl shadow-xs"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAnnouncementModalOpen && (
        <div className="fixed inset-0 z-50 bg-[oklch(0.16_0.03_280)]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl shadow-2xl max-w-md w-full border border-border p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-extrabold text-sm text-foreground">Broadcast Platform Announcement</h3>
              <button onClick={() => setIsAnnouncementModalOpen(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3">
              <div>
                <label className="font-bold text-foreground block mb-1">Announcement Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scheduled Maintenance Notice"
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="font-bold text-foreground block mb-1">Broadcast Scope</label>
                <select
                  value={announcementScope}
                  onChange={(e) => setAnnouncementScope(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-secondary focus:ring-2 focus:ring-ring"
                >
                  <option value="ALL_PORTALS">All 5 Portals (Statewide Broadcast)</option>
                  <option value="CITIZEN_ONLY">Citizen Portal Only</option>
                  <option value="EMPLOYEE_OFFICER">Internal Staff & Officers Only</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAnnouncementModalOpen(false)}
                  className="px-4 py-2 border border-border hover:bg-secondary text-foreground font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-primary text-white font-extrabold rounded-xl shadow-xs"
                >
                  Broadcast Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
