import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, CheckCircle2, Clock, AlertTriangle, ArrowRight, 
  Search, Shield, Bot, Sparkles, Filter, ChevronRight, ChevronLeft, Download,
  Check, RefreshCw, Upload, Eye, User, Lock, ExternalLink,
  Bell, Calendar, Phone, Landmark, Plus, Trash2, Circle, ShieldCheck,
  Home, Award, Building2, CreditCard, FolderArchive, FileEdit, ClipboardList,
  Folder, HelpCircle, Mic, Star, Target, FileCheck, Users,
  GraduationCap, Sprout, HeartPulse, Briefcase, Accessibility, Store,
  FileSpreadsheet, Car, ChevronDown, LogOut, KeyRound, MessageSquare,
  Scale, Bookmark, CloudDownload, RotateCcw, Info, Layers
} from 'lucide-react';
import { 
  CitizenPage, ApplicationRecord, GovScheme, 
  CitizenVaultDocument, RenewalReminder, GovLicence 
} from '../../types';
import { govApi, ComplaintRecord } from '../../services/api';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { cn } from '@/lib/utils';
import { 
  INITIAL_CITIZEN_VAULT, 
  INITIAL_RENEWAL_REMINDERS, 
  MASTER_SCHEMES, 
  MASTER_LICENCES,
  SERVICE_DOCUMENT_CHECKLISTS 
} from '../../data/govDirectoryData';

import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';
import karthikAvatarImg from '../../assets/images/karthik_avatar_1793708208375.jpg';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import womenImg from '../../assets/images/women_beneficiaries_1793708227920.jpg';
import girlImg from '../../assets/images/girl_student_portrait_1793708230900.jpg';
import farmerImg from '../../assets/images/farmer_beneficiary_1793708228408.jpg';
import houseImg from '../../assets/images/tn_kanavu_illam_house_1793710179680.jpg';

import { CitizenSchemesPage } from './CitizenSchemesPage';
import { CitizenServicesPage } from './CitizenServicesPage';
import { CitizenCertificatesPage } from './CitizenCertificatesPage';
import { CitizenLicensesPage } from './CitizenLicensesPage';
import { CitizenDocumentsDirectoryPage } from './CitizenDocumentsDirectoryPage';
import { CitizenApplyHerePage } from './CitizenApplyHerePage';
import { CitizenApplicationsPage } from './CitizenApplicationsPage';
import { CitizenDocumentsVaultPage } from './CitizenDocumentsVaultPage';
import { CitizenRenewalsPage } from './CitizenRenewalsPage';
import { CitizenGrievancePage } from './CitizenGrievancePage';
import { CitizenHelpSupportPage } from './CitizenHelpSupportPage';

interface CitizenPortalViewProps {
  language: 'en' | 'ta';
  currentPage: CitizenPage;
  onNavigate: (page: CitizenPage) => void;
  onOpenAIAssistant: () => void;
  onOpenChecklistModal?: (title: string) => void;
  onOpenSchemeModal?: (scheme: GovScheme) => void;
  onOpenApplyModal?: (item: any) => void;
  onExitToPublic?: () => void;
  onToggleLanguage?: (lang: 'en' | 'ta') => void;
  onAdjustFontSize?: (delta: number) => void;
  fontSize?: number;
  currentUser?: any;
  onLogout?: () => void;
  onOpenAuth?: (portal?: any, mode?: 'login' | 'signup') => void;
}

export const CitizenPortalView: React.FC<CitizenPortalViewProps> = ({
  language,
  currentPage,
  onNavigate,
  onOpenAIAssistant,
  onOpenChecklistModal,
  onOpenSchemeModal,
  onOpenApplyModal,
  onExitToPublic,
  onToggleLanguage,
  onAdjustFontSize,
  fontSize = 0,
  currentUser,
  onLogout,
  onOpenAuth
}) => {
  const isTamil = language === 'ta';
  const displayName = currentUser?.name || 'Citizen';
  const userInitials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase() || 'C';

  // State for Citizen Dashboard
  const [searchQuery, setSearchQuery] = useState('');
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [recommendedIndex, setRecommendedIndex] = useState(0);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | null>(null);

  // State for Find Schemes (AI) Page matching image_545b3dbf.png
  const [schemeActiveSubTab, setSchemeActiveSubTab] = useState<'finder' | 'eligibility' | 'directory' | 'compare' | 'saved'>('finder');
  const [schemeStep, setSchemeStep] = useState<number>(1);
  const [profileAge, setProfileAge] = useState<number | string>(28);
  const [profileGender, setProfileGender] = useState<string>('Male');
  const [profileDistrict, setProfileDistrict] = useState<string>('Chennai');
  const [profileTaluk, setProfileTaluk] = useState<string>('Alandur');
  const [profileIncome, setProfileIncome] = useState<string>('₹ 1,00,001 – ₹ 3,00,000');
  const [profileOccupation, setProfileOccupation] = useState<string>('Private Employee');
  const [profileEducation, setProfileEducation] = useState<string>('Graduate');
  const [profileMaritalStatus, setProfileMaritalStatus] = useState<string>('Single');
  const [profileTags, setProfileTags] = useState<{ [key: string]: boolean }>({
    Student: false,
    Farmer: false,
    'Differently Abled': false,
    No: true,
    Woman: false,
    'Senior Citizen': false,
    'Member of Welfare Board': false
  });
  const [schemeFilterStatus, setSchemeFilterStatus] = useState<'all' | 'likely' | 'potential' | 'more_info'>('all');
  const [schemeSortBy, setSchemeSortBy] = useState<string>('Best Match');
  const [bookmarkedSchemes, setBookmarkedSchemes] = useState<{ [id: string]: boolean }>({});
  const [autoFillNotice, setAutoFillNotice] = useState<string | null>(null);

  // Applications live list
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [selectedAppForModal, setSelectedAppForModal] = useState<ApplicationRecord | null>(null);

  // Application Wizard Form State
  const [appStep, setAppStep] = useState<number>(1);
  const [formData, setFormData] = useState({
    serviceTitle: 'Community Certificate',
    applicantName: 'M. Anandhi',
    district: 'Madurai',
    taluk: 'Madurai North',
    fatherName: 'R. Murugan',
    communityCategory: 'BC',
    annualIncome: '1,20,000',
    aadhaarNumber: 'XXXX-XXXX-8912',
    rationCardNumber: '04/G/0291823'
  });
  const [submittedAppNumber, setSubmittedAppNumber] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isApplyWizardActive, setIsApplyWizardActive] = useState<boolean>(false);

  // Scheme Eligibility Questionnaire State
  const [incomeInput, setIncomeInput] = useState<number>(18000);
  const [isFemaleHead, setIsFemaleHead] = useState<boolean>(true);
  const [isStudent, setIsStudent] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('BC');
  const [eligibleSchemes, setEligibleSchemes] = useState<GovScheme[]>([]);
  const [hasEvaluatedSchemes, setHasEvaluatedSchemes] = useState<boolean>(false);

  // Complaint Form State
  const [complaintForm, setComplaintForm] = useState({
    department: 'Revenue & Disaster Management',
    district: 'Madurai',
    category: 'Service Delay',
    subject: '',
    description: '',
    priority: 'HIGH' as 'LOW' | 'MEDIUM' | 'HIGH'
  });
  const [submittedComplaintNo, setSubmittedComplaintNo] = useState<string | null>(null);

  // DPDP 2023 Consent Toggles
  const [consents, setConsents] = useState({
    digilockerAutoFetch: true,
    revenueCrossDepartmentAccess: true,
    smsWhatsAppNotifications: true,
    anonymousAnalyticsUsage: false
  });

  // Citizen Document Vault State
  const [vaultDocs, setVaultDocs] = useState<CitizenVaultDocument[]>(INITIAL_CITIZEN_VAULT);
  const [vaultFilterCategory, setVaultFilterCategory] = useState<string>('All');
  const [selectedVaultDocForPreview, setSelectedVaultDocForPreview] = useState<CitizenVaultDocument | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocCategory, setNewDocCategory] = useState('Identity Documents');
  const [newDocNumber, setNewDocNumber] = useState('');

  // Renewal Reminders State
  const [reminders, setReminders] = useState<RenewalReminder[]>(INITIAL_RENEWAL_REMINDERS);
  const [isAddReminderOpen, setIsAddReminderOpen] = useState(false);
  const [newReminderTitle, setNewReminderTitle] = useState('');
  const [newReminderType, setNewReminderType] = useState<'DRIVING_LICENCE' | 'TRADE_LICENCE' | 'PUC_CERTIFICATE' | 'VEHICLE_INSURANCE' | 'FSSAI_LICENCE'>('DRIVING_LICENCE');
  const [newReminderDate, setNewReminderDate] = useState('');
  const [newReminderNumber, setNewReminderNumber] = useState('');

  // Dynamic Checklist Generator State
  const [selectedChecklistService, setSelectedChecklistService] = useState<string>('Community Certificate');
  const [checkedChecklistItems, setCheckedChecklistItems] = useState<{ [key: string]: boolean }>({
    'Aadhaar Card (UIDAI)': true,
    'Tamil Nadu Smart Ration Card': true
  });

  // AI Scheme Finder State
  const [finderGender, setFinderGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [finderAge, setFinderAge] = useState<number>(24);
  const [finderAnnualIncome, setFinderAnnualIncome] = useState<number>(180000);
  const [finderStudent, setFinderStudent] = useState<boolean>(true);
  const [finderFarmer, setFinderFarmer] = useState<boolean>(false);
  const [finderDifferentlyAbled, setFinderDifferentlyAbled] = useState<boolean>(false);
  const [finderCategory, setFinderCategory] = useState<string>('BC');
  const [finderResults, setFinderResults] = useState<GovScheme[] | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const apps = await govApi.getApplications();
    const cmps = await govApi.getComplaints();
    setApplications(apps);
    setComplaints(cmps);
  };

  const handleApplySubmit = async () => {
    setIsSubmitting(true);
    try {
      const newApp = await govApi.submitApplication({
        serviceTitle: formData.serviceTitle,
        applicantName: formData.applicantName,
        district: formData.district,
        documentsCount: 4
      });
      setSubmittedAppNumber(newApp.appNumber);
      await loadData();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEvaluateEligibility = async () => {
    const results = await govApi.checkEligibility({
      monthlyIncome: incomeInput,
      district: 'Madurai',
      category: selectedCategory,
      isStudent,
      isFemaleHeadOfFamily: isFemaleHead
    });
    setEligibleSchemes(results);
    setHasEvaluatedSchemes(true);
  };

  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintForm.subject || !complaintForm.description) return;
    const cmp = await govApi.submitComplaint(complaintForm);
    setSubmittedComplaintNo(cmp.complaintNumber);
    setComplaintForm({
      department: 'Revenue & Disaster Management',
      district: 'Madurai',
      category: 'Service Delay',
      subject: '',
      description: '',
      priority: 'HIGH'
    });
    await loadData();
  };

  // Navigation sidebar item definitions exactly matching image_c32f81cc.png
  const navItems = [
    { id: 'dashboard' as CitizenPage, labelEn: 'Dashboard', labelTa: 'முகப்பு பலகை', icon: <Home className="w-4 h-4" /> },
    { id: 'scheme-finder' as CitizenPage, labelEn: 'Find Schemes (AI)', labelTa: 'திட்ட கண்டறிதல் (AI)', icon: <Bot className="w-4 h-4" /> },
    { id: 'schemes' as CitizenPage, labelEn: 'Government Schemes', labelTa: 'அரசு நலத்திட்டங்கள்', icon: <Award className="w-4 h-4" /> },
    { id: 'services' as CitizenPage, labelEn: 'Government Services', labelTa: 'அரசு சேவைகள்', icon: <Building2 className="w-4 h-4" /> },
    { id: 'certificates' as CitizenPage, labelEn: 'Certificates', labelTa: 'சான்றிதழ்கள்', icon: <FileCheck className="w-4 h-4" /> },
    { id: 'licenses' as CitizenPage, labelEn: 'Licences & Permits', labelTa: 'உரிமங்கள் & அனுமதிகள்', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'documents-directory' as CitizenPage, labelEn: 'Documents Directory', labelTa: 'ஆவண வழிகாட்டி', icon: <FolderArchive className="w-4 h-4" /> },
    { id: 'apply' as CitizenPage, labelEn: 'Apply Here', labelTa: 'இங்கே விண்ணப்பிக்க', icon: <FileEdit className="w-4 h-4" /> },
    { id: 'my-applications' as CitizenPage, labelEn: 'My Applications', labelTa: 'என் விண்ணப்பங்கள்', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'my-documents' as CitizenPage, labelEn: 'My Documents', labelTa: 'என் ஆவணங்கள்', icon: <Folder className="w-4 h-4" /> },
    { id: 'renewal-reminders' as CitizenPage, labelEn: 'Renewal & Reminders', labelTa: 'புதுப்பித்தல் & நினைவூட்டல்', icon: <Clock className="w-4 h-4" /> },
    { id: 'grievances' as CitizenPage, labelEn: 'Grievance & Feedback', labelTa: 'குறைதீர்ப்பு & கருத்து', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'help-support' as CitizenPage, labelEn: 'Help & Support', labelTa: 'உதவி & ஆதரவு', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  // 12 Explore Categories. Each tile derives its tint from a chart token via
  // color-mix so the palette re-tunes itself in dark mode instead of glaring.
  const tile = (token: string) => ({
    bg: `bg-[color-mix(in_oklab,var(${token})_13%,transparent)]`,
    text: `text-[var(${token})]`,
    border: `border-[color-mix(in_oklab,var(${token})_28%,transparent)]`,
    iconClass: `w-4 h-4 text-[var(${token})]`,
  });

  const categoryTiles = [
    { titleEn: 'Women & Family Welfare', titleTa: 'பெண்கள் & குடும்ப நலம்', ...tile('--chart-4'), icon: <Users className={tile('--chart-4').iconClass} /> },
    { titleEn: 'Students & Education', titleTa: 'மாணவர்கள் & கல்வி', ...tile('--chart-6'), icon: <GraduationCap className={tile('--chart-6').iconClass} /> },
    { titleEn: 'Farmers & Agriculture', titleTa: 'விவசாயிகள் & வேளாண்மை', ...tile('--chart-5'), icon: <Sprout className={tile('--chart-5').iconClass} /> },
    { titleEn: 'Health & Medical', titleTa: 'சுகாதாரம் & மருத்துவம்', ...tile('--destructive'), icon: <HeartPulse className={tile('--destructive').iconClass} /> },
    { titleEn: 'Housing & Rural Development', titleTa: 'வீட்டுவசதி & ஊரக வளர்ச்சி', ...tile('--chart-3'), icon: <Home className={tile('--chart-3').iconClass} /> },
    { titleEn: 'Employment & Skills', titleTa: 'வேலைவாய்ப்பு & திறன்', ...tile('--chart-1'), icon: <Briefcase className={tile('--chart-1').iconClass} /> },
    { titleEn: 'Differently Abled Welfare', titleTa: 'மாற்றுத்திறனாளிகள் நலம்', ...tile('--chart-2'), icon: <Accessibility className={tile('--chart-2').iconClass} /> },
    { titleEn: 'Senior Citizens & Social Security', titleTa: 'மூத்த குடிமக்கள் & பாதுகாப்பு', ...tile('--chart-1'), icon: <Users className={tile('--chart-1').iconClass} /> },
    { titleEn: 'Business & Licences', titleTa: 'வணிகம் & உரிமங்கள்', ...tile('--accent'), icon: <Store className={tile('--accent').iconClass} /> },
    { titleEn: 'Certificates (Revenue)', titleTa: 'சான்றிதழ்கள் (வருவாய்)', ...tile('--success'), icon: <FileCheck className={tile('--success').iconClass} /> },
    { titleEn: 'Documents & Records', titleTa: 'ஆவணங்கள் & பதிவுகள்', ...tile('--chart-2'), icon: <FileSpreadsheet className={tile('--chart-2').iconClass} /> },
    { titleEn: 'Transport & Vehicle Services', titleTa: 'போக்குவரத்து & வாகன சேவை', ...tile('--chart-6'), icon: <Car className={tile('--chart-6').iconClass} /> },
  ];

  // 6 Quick Apply Services
  const quickApplyServices = [
    { titleEn: 'Income Certificate', titleTa: 'வருமானச் சான்றிதழ்', icon: <FileText className="w-4 h-4 text-info" /> },
    { titleEn: 'Community Certificate', titleTa: 'சாதிச் சான்றிதழ்', icon: <Users className="w-4 h-4 text-warning" /> },
    { titleEn: 'Nativity Certificate', titleTa: 'இருப்பிடச் சான்றிதழ்', icon: <Home className="w-4 h-4 text-success" /> },
    { titleEn: 'Ration / Smart Family Card', titleTa: 'ஸ்மார்ட் குடும்ப அட்டை', icon: <CreditCard className="w-4 h-4 text-primary" /> },
    { titleEn: 'Driving Licence (DL)', titleTa: 'ஓட்டுநர் உரிமம் (DL)', icon: <Car className="w-4 h-4 text-success" /> },
    { titleEn: 'Vehicle Registration (RC)', titleTa: 'வாகனப் பதிவு (RC)', icon: <Car className="w-4 h-4 text-destructive" /> },
  ];

  // Recommended for You Cards
  const recommendedSchemes = [
    {
      id: 'kmur-01',
      title: 'Kalaignar Magalir Urimai Thogai',
      titleTa: 'கலைஞர் மகளிர் உரிமைத் தொகை',
      tag: 'State Scheme >',
      tagColor: 'bg-info/10 text-info border-info/25',
      description: '₹1,000 monthly assistance for eligible women heads of households.',
      descriptionTa: 'தகுதியான குடும்பத் தலைவிகளுக்கு மாதம் ₹1,000 உரிமைத் தொகை.',
      image: womenImg
    },
    {
      id: 'pp-02',
      title: 'Pudhumai Penn',
      titleTa: 'புதுமைப் பெண் திட்டம்',
      tag: 'State Scheme >',
      tagColor: 'bg-primary/8 text-primary border-primary/25',
      description: 'Financial assistance for girl students in higher education.',
      descriptionTa: 'உயர் கல்வி பயிலும் மாணவிகளுக்கு மாதம் ₹1,000 நிதியுதவி.',
      image: girlImg
    },
    {
      id: 'kisan-03',
      title: 'PM-KISAN',
      titleTa: 'பி.எம் கிசான் திட்டம்',
      tag: 'Central Scheme',
      tagColor: 'bg-warning/10 text-warning border-warning/25',
      description: '₹6,000 per year income support for eligible farmer families.',
      descriptionTa: 'விவசாய குடும்பங்களுக்கு ஆண்டுக்கு ₹6,000 வருமான ஆதரவு.',
      image: farmerImg
    }
  ];

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    onNavigate('scheme-finder');
  };


  const renderDashboard = () => {
    return (
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        {/* Hero Banner */}
        <div className="relative rounded-2xl overflow-hidden h-48 bg-[#21145B]">
          <img src={heroBgImg} alt="TN Secretariat" className="absolute inset-0 w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#21145B]/90 via-[#21145B]/60 to-transparent" />
          <div className="relative z-10 p-6 h-full flex flex-col justify-between">
            <div>
              <p className="text-[color-mix(in_oklab,var(--primary)_45%,transparent)] text-xs font-semibold uppercase tracking-widest mb-1">Tamil Nadu Government</p>
              <h2 className="text-white text-2xl font-bold leading-tight">Welcome, {displayName}</h2>
              <p className="text-white/70 text-sm mt-1">Your personalised governance portal — services, schemes & certificates in one place.</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => onNavigate('apply')} className="bg-white text-[oklch(0.22_0.07_285)] text-xs font-bold px-4 py-2 rounded-lg hover:bg-white/90 transition-colors flex items-center gap-1.5 shadow-sm">
                <FileEdit className="w-3.5 h-3.5" />Apply for a Service
              </button>
              <button onClick={onOpenAIAssistant} className="bg-[var(--portal-citizen)] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[var(--primary)] transition-colors flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5" />Ask GovAI
              </button>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Active Applications', value: applications.filter(a => a.status !== 'APPROVED' && a.status !== 'REJECTED').length.toString(), icon: <ClipboardList className="w-5 h-5 text-[var(--portal-citizen)]" />, bg: 'bg-[var(--secondary)]', border: 'border-[color-mix(in_oklab,var(--primary)_45%,transparent)]' },
            { label: 'Documents Stored', value: vaultDocs.length.toString(), icon: <Folder className="w-5 h-5 text-info" />, bg: 'bg-info/10', border: 'border-info/25' },
            { label: 'Upcoming Renewals', value: reminders.filter(r => r.status === 'EXPIRING_SOON').length.toString(), icon: <Clock className="w-5 h-5 text-warning" />, bg: 'bg-warning/10', border: 'border-warning/25' },
            { label: 'Open Grievances', value: complaints.filter((c: any) => c.status !== 'RESOLVED').length.toString(), icon: <MessageSquare className="w-5 h-5 text-[var(--destructive)]" />, bg: 'bg-destructive/10', border: 'border-destructive/25' }
          ].map((stat, i) => (
            <div key={i} className={`bg-card border ${stat.border} rounded-2xl p-4 flex items-center gap-3 shadow-sm`}>
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>{stat.icon}</div>
              <div>
                <div className="text-xl font-bold text-[var(--foreground)]">{stat.value}</div>
                <div className="text-xs text-[var(--muted-foreground)]">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Services + AI Chat Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--foreground)] text-sm flex items-center gap-2"><Sparkles className="w-4 h-4 text-[var(--portal-citizen)]" />Quick Services</h3>
              <button onClick={() => onNavigate('services')} className="text-xs text-[var(--portal-citizen)] font-semibold hover:underline flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {quickApplyServices.map((svc, i) => (
                <button key={i} onClick={() => onNavigate('apply')} className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-all hover:shadow-md ${i === 0 ? 'bg-gradient-to-br from-[var(--portal-citizen)] to-[var(--primary)] border-[var(--portal-citizen)] text-white' : 'bg-[var(--secondary)] border-[var(--border)] hover:border-[color-mix(in_oklab,var(--primary)_45%,transparent)] text-[var(--foreground)]'}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${i === 0 ? 'bg-card/20' : 'bg-card border border-[var(--border)]'}`}>{svc.icon}</div>
                  <span className="text-[10px] font-semibold leading-tight">{isTamil ? svc.titleTa : svc.titleEn}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-br from-[var(--portal-citizen)] to-[var(--primary)] rounded-2xl shadow-sm p-5 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-card/10 rounded-full" />
            <div className="absolute -top-6 -right-6 w-20 h-20 bg-card/5 rounded-full" />
            <div className="relative z-10">
              <div className="w-12 h-12 bg-card/20 rounded-2xl flex items-center justify-center mb-3">
                <img src={botMascotImg} alt="GovAI Bot" className="w-9 h-9 object-cover rounded-xl" />
              </div>
              <h3 className="font-bold text-white text-sm">Chat with GovAI</h3>
              <p className="text-white/70 text-xs mt-1 leading-relaxed">Get instant answers about schemes, services & document requirements.</p>
            </div>
            <button onClick={onOpenAIAssistant} className="relative z-10 mt-4 bg-card text-[var(--portal-citizen)] text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-[var(--secondary)] transition-colors flex items-center gap-2 justify-center">
              <Sparkles className="w-3.5 h-3.5" />Start Conversation
            </button>
          </div>
        </div>

        {/* Recommended Schemes */}
        <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[var(--foreground)] text-sm flex items-center gap-2"><Star className="w-4 h-4 text-[var(--portal-citizen)]" />Recommended for You</h3>
            <button onClick={() => onNavigate('schemes')} className="text-xs text-[var(--portal-citizen)] font-semibold hover:underline flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedSchemes.map((scheme) => (
              <div key={scheme.id} className="border border-[var(--border)] rounded-xl overflow-hidden hover:shadow-md hover:border-[color-mix(in_oklab,var(--primary)_45%,transparent)] transition-all cursor-pointer" onClick={() => onOpenSchemeModal && onOpenSchemeModal({id: scheme.id, titleEn: scheme.title, titleTa: scheme.titleTa, benefitEn: scheme.description, benefitTa: scheme.descriptionTa, department: '', category: '', deadline: '', targetGroup: ''})}>
                <div className="h-24 overflow-hidden"><img src={scheme.image} alt={scheme.title} className="w-full h-full object-cover" /></div>
                <div className="p-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${scheme.tagColor}`}>{scheme.tag}</span>
                  <h4 className="font-bold text-xs text-[var(--foreground)] mt-1.5 leading-tight">{isTamil ? scheme.titleTa : scheme.title}</h4>
                  <p className="text-[10px] text-[var(--muted-foreground)] mt-1 leading-relaxed">{isTamil ? scheme.descriptionTa : scheme.description}</p>
                  <button onClick={(e) => { e.stopPropagation(); onNavigate('apply'); }} className="mt-2 text-[10px] text-[var(--portal-citizen)] font-semibold flex items-center gap-1 hover:underline">Apply Now <ChevronRight className="w-3 h-3" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categories Grid */}
        <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[var(--foreground)] text-sm flex items-center gap-2"><Layers className="w-4 h-4 text-[var(--portal-citizen)]" />Browse by Category</h3>
            <button onClick={() => onNavigate('schemes')} className="text-xs text-[var(--portal-citizen)] font-semibold hover:underline flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></button>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {categoryTiles.map((cat, i) => (
              <button key={i} onClick={() => onNavigate('schemes')} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border ${cat.bg} ${cat.border} hover:shadow-md transition-all text-center`}>
                <div className="w-8 h-8 rounded-lg bg-card/60 flex items-center justify-center">{cat.icon}</div>
                <span className={`text-[10px] font-semibold leading-tight ${cat.text}`}>{isTamil ? cat.titleTa : cat.titleEn}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Applications */}
        {applications.length > 0 && (
          <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--foreground)] text-sm flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[var(--portal-citizen)]" />Recent Applications</h3>
              <button onClick={() => onNavigate('my-applications')} className="text-xs text-[var(--portal-citizen)] font-semibold hover:underline flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></button>
            </div>
            <div className="space-y-3">
              {applications.slice(0, 3).map((app) => {
                const statusMap: Record<string, {label: string; cls: string}> = {
                  SUBMITTED: {label: 'Submitted', cls: 'bg-info/10 text-info border-info/25'},
                  UNDER_REVIEW: {label: 'Under Review', cls: 'bg-warning/10 text-warning border-warning/25'},
                  APPROVED: {label: 'Approved', cls: 'bg-success/10 text-success border-success/25'},
                  REJECTED: {label: 'Rejected', cls: 'bg-destructive/10 text-[var(--destructive)] border-destructive/25'},
                  VERIFIED: {label: 'Verified', cls: 'bg-primary/8 text-[var(--portal-citizen)] border-primary/25'},
                  DOCUMENTS_PENDING: {label: 'Docs Pending', cls: 'bg-warning/10 text-warning border-warning/25'}
                };
                const s = statusMap[app.status] || {label: app.status, cls: 'bg-secondary/50 text-foreground/90 border-border'};
                return (
                  <div key={app.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--secondary)] border border-[var(--border)] hover:border-[color-mix(in_oklab,var(--primary)_45%,transparent)] transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[var(--secondary)] flex items-center justify-center shrink-0"><FileText className="w-4 h-4 text-[var(--portal-citizen)]" /></div>
                      <div>
                        <div className="font-semibold text-xs text-[var(--foreground)]">{app.serviceTitle}</div>
                        <div className="text-[10px] text-[var(--muted-foreground)]">{app.appNumber} · {app.submittedDate}</div>
                      </div>
                    </div>
                    <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${s.cls}`}>{s.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Government Announcements */}
        <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[var(--foreground)] text-sm flex items-center gap-2"><Bell className="w-4 h-4 text-[var(--portal-citizen)]" />Government Announcements</h3>
            <button onClick={() => onNavigate('help-support')} className="text-xs text-[var(--portal-citizen)] font-semibold hover:underline flex items-center gap-1">View All <ChevronRight className="w-3 h-3" /></button>
          </div>
          <div className="space-y-3">
            {[
              { title: 'Pudhumai Penn – Applications Open', date: '10 Nov 2025', tag: 'Education', tagCls: 'bg-primary/8 text-[var(--portal-citizen)] border-primary/25', img: girlImg },
              { title: 'Kalaignar Illam Thedi Kalvi – New Batch', date: '8 Nov 2025', tag: 'Housing', tagCls: 'bg-warning/10 text-warning border-warning/25', img: houseImg },
              { title: 'Free Bus Pass for Women – Extended', date: '5 Nov 2025', tag: 'Transport', tagCls: 'bg-success/10 text-success border-success/25', img: womenImg },
            ].map((ann, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--secondary)] border border-[var(--border)] hover:border-[color-mix(in_oklab,var(--primary)_45%,transparent)] cursor-pointer transition-all">
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0"><img src={ann.img} alt="" className="w-full h-full object-cover" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${ann.tagCls}`}>{ann.tag}</span>
                    <span className="text-[10px] text-[var(--muted-foreground)]">{ann.date}</span>
                  </div>
                  <p className="font-semibold text-xs text-[var(--foreground)] leading-tight truncate">{ann.title}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)] shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderSchemeFinder = () => {
    const handleFindSchemes = async () => {
      const results = await govApi.checkEligibility({
        monthlyIncome: Math.round(finderAnnualIncome / 12),
        district: 'Chennai',
        category: finderCategory,
        isStudent: finderStudent,
        isFemaleHeadOfFamily: finderGender === 'Female'
      });
      setFinderResults(results);
    };

    return (
      <div className="p-6 max-w-7xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--secondary)] flex items-center justify-center"><Bot className="w-5 h-5 text-[var(--portal-citizen)]" /></div>
          <div>
            <h2 className="font-bold text-[var(--foreground)] text-lg">AI Scheme Finder</h2>
            <p className="text-xs text-[var(--muted-foreground)]">Tell us about yourself and we'll find schemes you're eligible for</p>
          </div>
        </div>
        <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5">
          <h3 className="font-bold text-sm text-[var(--foreground)] mb-4 flex items-center gap-2"><User className="w-4 h-4 text-[var(--portal-citizen)]" />Your Profile</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5">Age</label>
              <input type="number" value={finderAge} onChange={e => setFinderAge(Number(e.target.value))} className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--portal-citizen)] focus:ring-1 focus:ring-[var(--portal-citizen)]/20 bg-[var(--secondary)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5">Gender</label>
              <select value={finderGender} onChange={e => setFinderGender(e.target.value as 'Female' | 'Male' | 'Other')} className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--portal-citizen)] bg-[var(--secondary)]">
                <option>Female</option><option>Male</option><option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5">Annual Income (₹)</label>
              <input type="number" value={finderAnnualIncome} onChange={e => setFinderAnnualIncome(Number(e.target.value))} className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--portal-citizen)] focus:ring-1 focus:ring-[var(--portal-citizen)]/20 bg-[var(--secondary)]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1.5">Caste Category</label>
              <select value={finderCategory} onChange={e => setFinderCategory(e.target.value)} className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--portal-citizen)] bg-[var(--secondary)]">
                <option>OC</option><option>BC</option><option>MBC</option><option>SC</option><option>ST</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 mt-4">
            {[
              { label: 'Student', value: finderStudent, setter: setFinderStudent },
              { label: 'Farmer', value: finderFarmer, setter: setFinderFarmer },
              { label: 'Differently Abled', value: finderDifferentlyAbled, setter: setFinderDifferentlyAbled }
            ].map((tag) => (
              <button key={tag.label} onClick={() => tag.setter(!tag.value)} className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${tag.value ? 'bg-[var(--portal-citizen)] text-white border-[var(--portal-citizen)]' : 'bg-[var(--secondary)] text-[var(--muted-foreground)] border-[var(--border)] hover:border-[var(--portal-citizen)] hover:text-[var(--portal-citizen)]'}`}>
                {tag.label}
              </button>
            ))}
          </div>
          <button onClick={handleFindSchemes} className="mt-5 bg-[var(--portal-citizen)] text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--primary)] transition-colors flex items-center gap-2">
            <Sparkles className="w-4 h-4" />Find My Schemes
          </button>
        </div>
        {finderResults !== null && (
          <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5">
            <h3 className="font-bold text-sm text-[var(--foreground)] mb-4">{finderResults.length > 0 ? `${finderResults.length} Schemes Found` : 'No matching schemes found'}</h3>
            {finderResults.length === 0 && (
              <div className="text-center py-8 text-[var(--muted-foreground)] text-sm">Try adjusting your profile criteria to find more schemes.</div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {finderResults.map((scheme) => (
                <div key={scheme.id} className="border border-[var(--border)] rounded-xl p-4 hover:border-[color-mix(in_oklab,var(--primary)_45%,transparent)] hover:shadow-md transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--portal-citizen)] border border-[color-mix(in_oklab,var(--primary)_45%,transparent)]">{scheme.classification || 'State Scheme'}</span>
                      <h4 className="font-bold text-sm text-[var(--foreground)] mt-1.5">{isTamil ? scheme.titleTa : scheme.titleEn}</h4>
                      <p className="text-xs text-[var(--muted-foreground)] mt-1">{isTamil ? scheme.benefitTa : scheme.benefitEn}</p>
                    </div>
                    <button onClick={() => setBookmarkedSchemes(p => ({...p, [scheme.id]: !p[scheme.id]}))} className={`p-1.5 rounded-lg transition-colors ${bookmarkedSchemes[scheme.id] ? 'text-[var(--portal-citizen)]' : 'text-[var(--muted-foreground)] hover:text-[var(--portal-citizen)]'}`}>
                      <Bookmark className="w-4 h-4" fill={bookmarkedSchemes[scheme.id] ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => onOpenSchemeModal && onOpenSchemeModal(scheme)} className="flex-1 border border-[var(--border)] text-[var(--foreground)] text-xs font-semibold py-2 rounded-lg hover:border-[var(--portal-citizen)] hover:text-[var(--portal-citizen)] transition-colors">View Details</button>
                    <button onClick={() => onNavigate('apply')} className="flex-1 bg-[var(--portal-citizen)] text-white text-xs font-semibold py-2 rounded-lg hover:bg-[var(--primary)] transition-colors">Apply Now</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--secondary)] font-sans antialiased text-[var(--foreground)]">
      {/* WHITE TOP HEADER */}
      <header className="glass sticky top-0 h-14 px-4 flex items-center justify-between shrink-0 z-40 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-[var(--secondary)] p-0.5 border border-[color-mix(in_oklab,var(--primary)_45%,transparent)] shrink-0 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <img src="/assets/aistudio/image_5b30609e.png" alt="TN Seal" className="w-full h-full object-contain" />
          </div>
          <div className="cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <h1 className="font-bold text-sm text-foreground leading-tight">GovAI Nexus</h1>
            <p className="text-[10px] text-[var(--muted-foreground)] font-medium leading-none">Tamil Nadu Government</p>
          </div>
          <span className="text-[var(--border)] text-sm hidden lg:inline mx-1">|</span>
          <p className="text-[10px] text-[var(--muted-foreground)] hidden lg:inline">Digital Governance Platform</p>
        </div>

        <div className="flex items-center gap-3 flex-1 max-w-2xl mx-4">
          <button className="bg-[var(--portal-citizen)] text-white px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 shrink-0 hover:bg-[var(--primary)] transition-colors">
            <User className="w-3.5 h-3.5" />
            <span>Citizen Portal</span>
          </button>
          <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2 bg-[var(--secondary)] border border-[var(--border)] rounded-lg px-3 py-2 focus-within:border-[var(--portal-citizen)] focus-within:ring-1 focus-within:ring-[var(--portal-citizen)]/20 transition-all">
            <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for schemes, services, certificates..."
              className="w-full bg-transparent text-xs text-[var(--foreground)] placeholder-[var(--muted-foreground)] outline-none"
            />
          </form>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[var(--secondary)] border border-[var(--border)] rounded-lg overflow-hidden text-xs">
            <button onClick={() => onToggleLanguage && onToggleLanguage('ta')} className={`px-2.5 py-1.5 transition-colors font-medium ${isTamil ? 'bg-[var(--portal-citizen)] text-white' : 'text-[var(--muted-foreground)] hover:text-foreground'}`}>தமிழ்</button>
            <button onClick={() => onToggleLanguage && onToggleLanguage('en')} className={`px-2.5 py-1.5 transition-colors font-medium ${!isTamil ? 'bg-[var(--portal-citizen)] text-white' : 'text-[var(--muted-foreground)] hover:text-foreground'}`}>English</button>
          </div>
          <ThemeToggle />
          <div ref={notifRef} className="relative">
            <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative p-2 rounded-lg hover:bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--portal-citizen)] transition-colors">
              <Bell className="w-4 h-4" />
              {!notificationsRead && <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-destructive text-white text-[10px] font-bold flex items-center justify-center">3</span>}
            </button>
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-card rounded-xl shadow-2xl border border-[var(--border)] z-50 p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                  <h4 className="font-bold text-sm text-[var(--foreground)]">{notificationsRead ? 'Notifications' : 'Notifications (3 New)'}</h4>
                  {!notificationsRead && <span onClick={() => setNotificationsRead(true)} className="text-xs text-[var(--portal-citizen)] font-semibold cursor-pointer hover:underline">Mark all read</span>}
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-info/10 border border-blue-100">
                    <div className="flex items-center justify-between mb-0.5"><span className="font-semibold text-[var(--foreground)]">Income Certificate Approved</span><span className="text-[10px] text-[var(--muted-foreground)]">2h ago</span></div>
                    <p className="text-[var(--muted-foreground)]">Your application APP/TN/2025/014568 is under review.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-warning/10 border border-amber-100">
                    <div className="flex items-center justify-between mb-0.5"><span className="font-semibold text-[var(--foreground)]">Documents Required</span><span className="text-[10px] text-[var(--muted-foreground)]">1 day ago</span></div>
                    <p className="text-[var(--muted-foreground)]">Documents requested for APP/TN/2025/013987.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-success/10 border border-green-100">
                    <div className="flex items-center justify-between mb-0.5"><span className="font-semibold text-[var(--foreground)]">New Scheme Available</span><span className="text-[10px] text-[var(--muted-foreground)]">2 days ago</span></div>
                    <p className="text-[var(--muted-foreground)]">Pudhumai Penn – Applications open now.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div ref={profileRef} className="relative">
            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 hover:bg-[var(--secondary)] py-1.5 px-2 rounded-lg transition-colors">
              <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[color-mix(in_oklab,var(--primary)_45%,transparent)] bg-[var(--portal-citizen)] flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-white">{userInitials}</span>
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-semibold text-[var(--foreground)] leading-tight">{displayName}</div>
                <div className="text-[10px] text-[var(--muted-foreground)]">▾</div>
              </div>
            </button>
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-card rounded-xl shadow-2xl border border-[var(--border)] z-50 p-3 space-y-1">
                <div className="flex items-center gap-3 border-b border-[var(--border)] pb-2 mb-1">
                  <div className="w-9 h-9 rounded-full bg-[var(--portal-citizen)] flex items-center justify-center shrink-0"><span className="text-xs font-bold text-white">{userInitials}</span></div>
                  <div><h5 className="font-semibold text-sm text-[var(--foreground)]">{displayName}</h5><p className="text-[10px] text-[var(--muted-foreground)]">{currentUser?.district || 'Tamil Nadu'}</p></div>
                </div>
                <button onClick={() => { setIsProfileOpen(false); onNavigate('profile'); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] text-sm text-[var(--foreground)] flex items-center gap-2"><User className="w-3.5 h-3.5 text-[var(--portal-citizen)]" />My Profile</button>
                <button onClick={() => { setIsProfileOpen(false); onNavigate('my-applications'); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] text-sm text-[var(--foreground)] flex items-center gap-2"><ClipboardList className="w-3.5 h-3.5 text-[var(--portal-citizen)]" />My Applications</button>
                <button onClick={() => { setIsProfileOpen(false); onNavigate('my-documents'); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--secondary)] text-sm text-[var(--foreground)] flex items-center gap-2"><Folder className="w-3.5 h-3.5 text-[var(--portal-citizen)]" />My Documents</button>
                <div className="border-t border-[var(--border)] pt-1 mt-1">
                  <button onClick={() => { setIsProfileOpen(false); onLogout && onLogout(); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-destructive/10 text-sm text-[var(--destructive)] flex items-center gap-2"><LogOut className="w-3.5 h-3.5" />Sign Out</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN BODY: Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* DEEP INDIGO SIDEBAR */}
        <aside
          className={`${sidebarCollapsed ? 'w-14' : 'w-60'} relative flex flex-col shrink-0 transition-all duration-300 overflow-hidden border-r border-white/10`}
          style={{
            background:
              'linear-gradient(170deg, oklch(0.22 0.07 285) 0%, color-mix(in oklab, var(--portal-citizen) 42%, oklch(0.19 0.06 283)) 55%, oklch(0.17 0.05 282) 100%)',
          }}
        >
          <div className="pointer-events-none absolute inset-0 bg-mesh opacity-35" aria-hidden="true" />
          <div className="flex items-center justify-between px-3 py-3 border-b border-background/10">
            {!sidebarCollapsed && <span className="text-[10px] font-semibold text-white/50 uppercase tracking-widest">Navigation</span>}
            <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-1.5 rounded-lg hover:bg-card/10 text-white/60 hover:text-white transition-colors ml-auto">
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  title={sidebarCollapsed ? (isTamil ? item.labelTa : item.labelEn) : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-[var(--secondary)] text-[var(--primary)] shadow-sm'
                      : 'text-white/80 hover:bg-card/10 hover:text-white'
                  }`}
                >
                  <span className={`shrink-0 ${isActive ? 'text-[var(--portal-citizen)]' : ''}`}>{item.icon}</span>
                  {!sidebarCollapsed && <span className="truncate">{isTamil ? item.labelTa : item.labelEn}</span>}
                </button>
              );
            })}
          </nav>
          {!sidebarCollapsed && (
            <div className="p-3 border-t border-background/10">
              <button
                onClick={onOpenAIAssistant}
                className="w-full bg-gradient-to-r from-[var(--portal-citizen)] to-[var(--primary)] text-white rounded-xl px-3 py-2.5 flex items-center gap-2.5 hover:from-[var(--primary)] hover:to-primary transition-all shadow-md"
              >
                <Bot className="w-4 h-4 shrink-0" />
                <div className="text-left">
                  <div className="text-xs font-semibold leading-tight">Chat with GovAI</div>
                  <div className="text-[10px] text-white/70 leading-none">AI Assistant</div>
                </div>
                <Sparkles className="w-3 h-3 ml-auto text-yellow-300" />
              </button>
            </div>
          )}
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto bg-[var(--secondary)]">
          {currentPage === 'dashboard' && renderDashboard()}
          {currentPage === 'scheme-finder' && renderSchemeFinder()}
          {currentPage === 'schemes' && <CitizenSchemesPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} onOpenSchemeModal={onOpenSchemeModal} onOpenApplyModal={onOpenApplyModal} />}
          {currentPage === 'services' && <CitizenServicesPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} onOpenApplyModal={onOpenApplyModal} />}
          {currentPage === 'certificates' && <CitizenCertificatesPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'licenses' && <CitizenLicensesPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'documents-directory' && <CitizenDocumentsDirectoryPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'apply' && <CitizenApplyHerePage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} onStartWizard={() => onNavigate('apply')} />}
          {currentPage === 'my-applications' && <CitizenApplicationsPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'my-documents' && <CitizenDocumentsVaultPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'renewal-reminders' && <CitizenRenewalsPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'grievances' && <CitizenGrievancePage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'help-support' && <CitizenHelpSupportPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'ai-assistant' && (
            <div className="p-6 max-w-7xl mx-auto space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--secondary)] flex items-center justify-center"><Bot className="w-5 h-5 text-[var(--portal-citizen)]" /></div>
                <div>
                  <h2 className="font-bold text-[var(--foreground)] text-lg">GovAI Citizen Assistant</h2>
                  <p className="text-xs text-[var(--muted-foreground)]">AI-powered help grounded in official Tamil Nadu Government Orders</p>
                </div>
              </div>
              <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-8 text-center space-y-4">
                <img src={botMascotImg} alt="GovAI Bot" className="w-20 h-20 rounded-2xl mx-auto object-cover shadow-md" />
                <h3 className="font-bold text-base text-[var(--foreground)]">Start a Conversation with GovAI</h3>
                <p className="text-xs text-[var(--muted-foreground)] max-w-md mx-auto leading-relaxed">Ask about scheme eligibility, document requirements, application status, service SLA timelines, or any government query in Tamil or English.</p>
                <button onClick={onOpenAIAssistant} className="bg-[var(--portal-citizen)] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[var(--primary)] transition-colors flex items-center gap-2 mx-auto"><Sparkles className="w-4 h-4" />Open AI Assistant</button>
              </div>
            </div>
          )}
          {currentPage === 'complaints' && <CitizenGrievancePage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'renewals' && <CitizenRenewalsPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'documents-vault' && <CitizenDocumentsVaultPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'document-checklist' && <CitizenApplyHerePage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} onStartWizard={() => onNavigate('apply')} />}
          {currentPage === 'licences-directory' && <CitizenLicensesPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} />}
          {currentPage === 'scheme-recommendations' && renderSchemeFinder()}
          {currentPage === 'service-explorer' && <CitizenServicesPage isTamil={isTamil} onNavigate={onNavigate} onOpenAIAssistant={onOpenAIAssistant} onOpenApplyModal={onOpenApplyModal} />}
          {currentPage === 'profile' && (
            <div className="p-6 max-w-5xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--secondary)] flex items-center justify-center"><User className="w-5 h-5 text-[var(--portal-citizen)]" /></div>
                <div>
                  <h2 className="font-bold text-[var(--foreground)] text-lg">My Profile & Consent</h2>
                  <p className="text-xs text-[var(--muted-foreground)]">Manage your personal details, language, and DPDP 2023 consent preferences</p>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-6 text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-[var(--portal-citizen)] flex items-center justify-center mx-auto"><span className="text-2xl font-bold text-white">SR</span></div>
                  <div>
                    <h3 className="font-bold text-base text-[var(--foreground)]">{displayName}</h3>
                    <p className="text-xs text-[var(--muted-foreground)]">{currentUser?.email || '—'}</p>
                    <span className="inline-block mt-2 px-3 py-1 rounded-full text-[10px] font-bold bg-[var(--secondary)] text-[var(--portal-citizen)]">CITIZEN</span>
                  </div>
                  <div className="pt-3 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)] space-y-1.5 text-left">
                    <div className="flex justify-between"><span>District:</span><span className="font-bold text-[var(--foreground)]">{currentUser?.district || 'Chennai'}</span></div>
                    <div className="flex justify-between"><span>Phone:</span><span className="font-bold text-[var(--foreground)]">{currentUser?.phone || '+91 98765 43210'}</span></div>
                    <div className="flex justify-between"><span>Aadhaar:</span><span className="font-mono font-bold text-[var(--portal-citizen)]">{currentUser?.aadhaarMasked || 'XXXX-XXXX-8912'}</span></div>
                    <div className="flex justify-between"><span>Registered:</span><span className="font-bold text-[var(--foreground)]">15 Jan 2026</span></div>
                  </div>
                </div>
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5 space-y-4">
                    <h3 className="font-bold text-sm text-[var(--foreground)] flex items-center gap-2"><Shield className="w-4 h-4 text-[var(--portal-citizen)]" />DPDP 2023 Consent Preferences</h3>
                    <div className="space-y-3 text-xs">
                      {[
                        { key: 'digilockerAutoFetch', label: 'DigiLocker Auto-Fetch', desc: 'Allow automatic document retrieval from DigiLocker' },
                        { key: 'revenueCrossDepartmentAccess', label: 'Cross-Department Data Sharing', desc: 'Allow Revenue Dept to share data with other departments' },
                        { key: 'smsWhatsAppNotifications', label: 'SMS & WhatsApp Notifications', desc: 'Receive application updates via SMS and WhatsApp' },
                        { key: 'anonymousAnalyticsUsage', label: 'Anonymous Analytics', desc: 'Contribute anonymized data for governance analytics' },
                      ].map((c) => (
                        <div key={c.key} className="flex items-center justify-between p-3 rounded-xl bg-[var(--secondary)] border border-[var(--border)]">
                          <div><span className="font-bold text-[var(--foreground)]">{c.label}</span><p className="text-[11px] text-[var(--muted-foreground)]">{c.desc}</p></div>
                          <button
                            onClick={() => setConsents(prev => ({...prev, [c.key]: !prev[c.key as keyof typeof prev]}))}
                            className={`w-10 h-5 rounded-full transition-colors relative ${consents[c.key as keyof typeof consents] ? 'bg-[var(--portal-citizen)]' : 'bg-muted-foreground/35'}`}
                          >
                            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-card shadow transition-transform ${consents[c.key as keyof typeof consents] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-card border border-[var(--border)] rounded-2xl shadow-sm p-5 space-y-3">
                    <h3 className="font-bold text-sm text-[var(--foreground)]">Language Preference</h3>
                    <div className="flex items-center gap-2">
                      <button onClick={() => onToggleLanguage && onToggleLanguage('en')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${!isTamil ? 'bg-[var(--portal-citizen)] text-white' : 'bg-[var(--secondary)] border border-[var(--border)] text-[var(--muted-foreground)]'}`}>English</button>
                      <button onClick={() => onToggleLanguage && onToggleLanguage('ta')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${isTamil ? 'bg-[var(--portal-citizen)] text-white' : 'bg-[var(--secondary)] border border-[var(--border)] text-[var(--muted-foreground)]'}`}>தமிழ் (Tamil)</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
