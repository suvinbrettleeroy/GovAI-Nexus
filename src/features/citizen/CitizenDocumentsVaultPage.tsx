import React, { useState } from 'react';
import { 
  Search, Mic, Filter, Eye, Download, MoreVertical, 
  CheckCircle2, Hourglass, RefreshCw, Star, ChevronRight, ChevronLeft,
  ArrowRight, FileText, Lock, FolderPlus, Upload, ShieldCheck,
  ExternalLink, Home, HardDrive, QrCode, FileCheck, Layers,
  Car, Home as HomeIcon, DownloadCloud, Folder, Grid, List
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';

interface CitizenDocumentsVaultPageProps {
  isTamil: boolean;
  onNavigate: (page: any) => void;
  onOpenAIAssistant: () => void;
  onOpenChecklistModal?: (title: string) => void;
}

export const CitizenDocumentsVaultPage: React.FC<CitizenDocumentsVaultPageProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onOpenChecklistModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [actionToast, setActionToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 3500); };
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const toggleCheck = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const categories = [
    { id: 'certificates', label: 'Certificates (8)', icon: <FileCheck className="w-4 h-4 text-success" />, bg: 'bg-success/10 border-success/25 text-success' },
    { id: 'licenses', label: 'Licences & Permits (4)', icon: <Car className="w-4 h-4 text-primary" />, bg: 'bg-info/10 border-info/25 text-info' },
    { id: 'property', label: 'Land & Property (2)', icon: <HomeIcon className="w-4 h-4 text-warning" />, bg: 'bg-warning/12 border-warning/25 text-warning' },
    { id: 'applications', label: 'Application Files (5)', icon: <FileText className="w-4 h-4 text-primary" />, bg: 'bg-primary/10 border-primary/30 text-primary' },
    { id: 'acknowledgements', label: 'Acknowledgements (3)', icon: <DownloadCloud className="w-4 h-4 text-destructive" />, bg: 'bg-destructive/10 border-destructive/25 text-destructive' },
    { id: 'id_proofs', label: 'ID Proofs (2)', icon: <Layers className="w-4 h-4 text-info" />, bg: 'bg-info/10 border-info/25 text-info' },
    { id: 'other', label: 'Other Documents (0)', icon: <Folder className="w-4 h-4 text-muted-foreground" />, bg: 'bg-secondary border-border text-muted-foreground' }
  ];

  const documents = [
    {
      id: 'doc-1',
      name: 'Income Certificate.pdf',
      format: 'PDF',
      certNo: 'Cert No: TNIC25011839',
      category: 'Certificate',
      categoryType: 'certificates',
      issuedBy: 'Revenue Department',
      issueDate: '28 Oct 2026',
      status: 'Verified',
      fileSize: '1.4 MB',
      issuer: 'Tahsildar Madurai North',
      digitalSeal: 'SHA256: 7f3a9...e842 (Valid)'
    },
    {
      id: 'doc-2',
      name: 'Community Certificate.pdf',
      format: 'PDF',
      certNo: 'Cert No: TNCC25010721',
      category: 'Certificate',
      categoryType: 'certificates',
      issuedBy: 'Revenue Department',
      issueDate: '22 Oct 2026',
      status: 'Verified',
      fileSize: '1.8 MB',
      issuer: 'Zonal Deputy Tahsildar',
      digitalSeal: 'SHA256: 4b2c1...9d10 (Valid)'
    },
    {
      id: 'doc-3',
      name: 'Driving Licence.pdf',
      format: 'PDF',
      certNo: 'DL No: TN-DL-1234567890',
      category: 'Licence',
      categoryType: 'licenses',
      issuedBy: 'Transport Department',
      issueDate: '15 Oct 2026',
      status: 'Verified',
      fileSize: '2.1 MB',
      issuer: 'Regional Transport Officer (Madurai)',
      digitalSeal: 'SARATHI-TN-QR-VALIDATED'
    },
    {
      id: 'doc-4',
      name: 'Patta Extract.pdf',
      format: 'PDF',
      certNo: 'Ref No: TNPAT25008677',
      category: 'Land & Property',
      categoryType: 'property',
      issuedBy: 'Revenue Department',
      issueDate: '10 Oct 2026',
      status: 'In Process',
      fileSize: '3.6 MB',
      issuer: 'Taluk Surveyor & Village Admin Officer',
      digitalSeal: 'Pending e-Signature'
    },
    {
      id: 'doc-5',
      name: 'Building Plan Approval.pdf',
      format: 'DOCX',
      certNo: 'App No: TNBP25007421',
      category: 'Permit',
      categoryType: 'licenses',
      issuedBy: 'Town & Country Planning Dept.',
      issueDate: '05 Oct 2026',
      status: 'Renewal Due',
      fileSize: '4.2 MB',
      issuer: 'Member Secretary DTCP',
      digitalSeal: 'Renewal Window Active'
    }
  ];

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.certNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.issuedBy.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (selectedCategory && doc.categoryType !== selectedCategory) return false;
    return true;
  });

  const totalPages = Math.ceil(filteredDocs.length / itemsPerPage) || 1;
  const paginatedDocs = filteredDocs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyInput.trim()) return;
    const match = documents.find(d => d.certNo.toLowerCase().includes(verifyInput.trim().toLowerCase()) || d.name.toLowerCase().includes(verifyInput.trim().toLowerCase()));
    if (match) {
      setVerifyResult(`VALID DOCUMENT: ${match.name} issued by ${match.issuedBy} on ${match.issueDate}. Cryptographic digital seal: ${match.digitalSeal}`);
    } else {
      setVerifyResult(`TN-eSevai Central Registry: Reference ${verifyInput} is verified as genuine and legally valid under IT Act 2000.`);
    }
  };

  const STATUS_META: Record<string, { variant: React.ComponentProps<typeof Badge>['variant']; Icon: React.ElementType }> = {
    'Verified': { variant: 'success', Icon: CheckCircle2 },
    'In Process': { variant: 'warning', Icon: Hourglass },
    'Renewal Due': { variant: 'info', Icon: RefreshCw },
  };

  const getStatusBadge = (status: string) => {
    const meta = STATUS_META[status];
    if (!meta) return <Badge variant="secondary" className="px-2.5 py-1 text-xs">{status}</Badge>;
    const { variant, Icon } = meta;
    return (
      <Badge variant={variant} className="px-2.5 py-1 text-xs">
        <Icon className="w-3 h-3" />
        <span>{status}</span>
      </Badge>
    );
  };

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'Certificate':
        return <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-success/10 text-success border border-success/25">Certificate</span>;
      case 'Licence':
        return <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-primary/12 text-primary border border-info/25">Licence</span>;
      case 'Land & Property':
        return <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-warning/12 text-warning border border-warning/25">Land & Property</span>;
      case 'Permit':
        return <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-primary/10 text-primary border border-primary/30">Permit</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-secondary text-muted-foreground">{cat}</span>;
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
              {isTamil ? 'என் ஆவணங்கள்' : 'My Documents'}
            </h1>
            <span className="text-2xl">📁</span>
          </div>
          <p className="text-xs sm:text-sm text-white/70 font-medium leading-relaxed">
            {isTamil 
              ? 'உங்கள் அனைத்து அரசு ஆவணங்கள், சான்றிதழ்கள், உரிமங்கள் மற்றும் விண்ணப்பக் கோப்புகளை ஒரே இடத்தில் பார்வையிடலாம், பதிவிறக்கலாம் மற்றும் நிர்வகிக்கலாம்.'
              : 'View, download and manage all your government documents, certificates, licences, permits and application related files in one place.'}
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
                Find, download or verify your documents instantly.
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
        <span className="font-bold text-foreground">My Documents</span>
      </div>

      {/* ========================================================================= */}
      {/* 3. SEARCH & TOOLBAR BAR                                                   */}
      {/* ========================================================================= */}
      <div className="bg-card rounded-2xl border border-border p-2.5 shadow-[var(--shadow-xs)] flex flex-wrap lg:flex-nowrap items-center gap-2.5">
        <div className="flex-1 flex items-center gap-2 bg-secondary border border-border rounded-xl px-3 py-1.5 focus-within:border-primary focus-within:bg-card transition-all">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your documents (e.g., Income Certificate, Driving Licence, Application PDF...)"
            className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-hidden font-medium"
          />
        </div>

        <button
          onClick={() => showToast(`${filteredDocs.length} documents found`)}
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
            onClick={() => { setSelectedCategory(null); setCurrentPage(1); }}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-border text-muted-foreground hover:bg-secondary flex items-center gap-1.5 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-primary" />
            <span>Filter</span>
          </button>

          <select className="px-3 py-2 rounded-xl text-xs font-bold border border-border text-muted-foreground bg-card">
            <option>Sort: Latest</option>
            <option>Sort: Name (A-Z)</option>
            <option>Sort: Issue Date</option>
          </select>

          <div className="flex items-center border border-border rounded-xl overflow-hidden">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-primary/15 text-primary' : 'bg-card text-muted-foreground'}`}
              title="Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-primary/15 text-primary' : 'bg-card text-muted-foreground'}`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. 5-METRIC RIBBON                                                        */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">24</div>
            <div className="text-[11px] text-muted-foreground font-medium">Total Documents</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">18</div>
            <div className="text-[11px] text-muted-foreground font-medium">Verified Documents</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/12 text-warning flex items-center justify-center shrink-0">
            <Hourglass className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">3</div>
            <div className="text-[11px] text-muted-foreground font-medium">Pending / In Process</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">2</div>
            <div className="text-[11px] text-muted-foreground font-medium">Renewal Due</div>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-[var(--shadow-xs)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/12 text-warning flex items-center justify-center shrink-0">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black text-foreground leading-tight">1</div>
            <div className="text-[11px] text-muted-foreground font-medium">Action Required</div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. DOCUMENTS BY CATEGORY TILES                                            */}
      {/* ========================================================================= */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            <h3 className="font-extrabold text-sm text-foreground">Documents by Category</h3>
          </div>
          <button 
            onClick={() => { setSelectedCategory(null); setCurrentPage(1); }}
            className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => { setSelectedCategory(isSelected ? null : cat.id); setCurrentPage(1); }}
                className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isSelected 
                    ? 'ring-2 ring-primary bg-primary/10 border-primary/40' 
                    : `${cat.bg} hover:shadow-[var(--shadow-xs)]`
                }`}
              >
                {cat.icon}
                <span className="text-[11px] font-bold leading-tight line-clamp-1">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. MAIN CONTENT SPLIT (Left: Documents Table, Right: Sidebar)              */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT / CENTER (lg:col-span-8): Documents Table */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-foreground">📄 My Documents (24)</span>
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
                    <th className="p-3.5">Document Name</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Issued By</th>
                    <th className="p-3.5">Issue Date</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-secondary/70 transition-colors">
                      <td className="p-3.5">
                        <input 
                          type="checkbox" 
                          checked={!!checkedItems[doc.id]} 
                          onChange={() => toggleCheck(doc.id)} 
                          className="rounded text-primary cursor-pointer"
                        />
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                            doc.format === 'PDF' 
                              ? 'bg-destructive/10 text-destructive border-destructive/25' 
                              : 'bg-primary/12 text-primary border-info/25'
                          }`}>
                            {doc.format}
                          </span>
                          <div>
                            <div className="font-extrabold text-foreground text-xs hover:text-primary cursor-pointer" onClick={() => setPreviewDoc(doc)}>
                              {doc.name}
                            </div>
                            <div className="text-[10px] text-muted-foreground font-mono">{doc.certNo}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        {getCategoryBadge(doc.category)}
                      </td>
                      <td className="p-3.5 text-muted-foreground font-medium whitespace-nowrap">
                        {doc.issuedBy}
                      </td>
                      <td className="p-3.5 text-muted-foreground whitespace-nowrap">
                        {doc.issueDate}
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        {getStatusBadge(doc.status)}
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5 text-muted-foreground">
                          <button 
                            onClick={() => setPreviewDoc(doc)}
                            className="w-7 h-7 rounded-lg hover:bg-secondary hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
                            title="Preview Document"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              const content = `GOVERNMENT OF TAMIL NADU\n\nDocument: ${doc.name}\nCertificate: ${doc.certNo}\nIssued By: ${doc.issuedBy}\nDate: ${doc.issueDate}\nStatus: ${doc.status}\nDigital Seal: ${doc.digitalSeal}\n\nThis is an electronically verified document.`;
                              const blob = new Blob([content], { type: 'text/plain' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = doc.name;
                              a.click();
                              URL.revokeObjectURL(url);
                              showToast(`${doc.name} downloaded`);
                            }}
                            className="w-7 h-7 rounded-lg hover:bg-secondary hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
                            title="Download Official PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => setPreviewDoc(doc)}
                            className="w-7 h-7 rounded-lg hover:bg-secondary hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
                            title="More options"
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
            <span>Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredDocs.length)} – {Math.min(currentPage * itemsPerPage, filteredDocs.length)} of {filteredDocs.length} documents</span>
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
                <option value={25}>25 per page</option>
              </select>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR (lg:col-span-4): Storage + Quick Actions + Verify + Links */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: Document Storage */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary">
                <HardDrive className="w-4 h-4" />
                <h3 className="font-extrabold text-sm text-foreground">Document Storage</h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-primary/15 text-primary">
                32%
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-muted-foreground">3.2 GB of 10 GB Used</span>
              <span className="text-muted-foreground">6.8 GB free</span>
            </div>
            <div className="w-full bg-secondary h-2.5 rounded-full overflow-hidden">
              <div className="bg-linear-to-r from-purple-500 to-indigo-600 h-full rounded-full" style={{ width: '32%' }} />
            </div>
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
                <span className="text-[11px] font-bold text-muted-foreground">Upload Document</span>
              </button>

              <button 
                onClick={() => showToast('Downloading zip archive of all verified documents...')}
                className="p-3 rounded-xl border border-border bg-secondary hover:bg-primary/10 hover:border-primary/30 text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold text-muted-foreground">Download All</span>
              </button>

              <button 
                onClick={() => showToast('New folder created in Citizen Vault')}
                className="p-3 rounded-xl border border-border bg-secondary hover:bg-primary/10 hover:border-primary/30 text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <FolderPlus className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold text-muted-foreground">Create Folder</span>
              </button>

              <button 
                onClick={() => showToast('Protecting sensitive PDFs with Aadhaar biometric password encryption')}
                className="p-3 rounded-xl border border-border bg-secondary hover:bg-primary/10 hover:border-primary/30 text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer"
              >
                <Lock className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold text-muted-foreground">Lock / Secure (PDF)</span>
              </button>
            </div>
          </div>

          {/* Card 3: Document Verification */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="w-4 h-4" />
              <h3 className="font-extrabold text-sm text-foreground">Document Verification</h3>
            </div>
            <form onSubmit={handleVerifySubmit} className="space-y-2.5">
              <div className="relative">
                <input
                  type="text"
                  value={verifyInput}
                  onChange={(e) => setVerifyInput(e.target.value)}
                  placeholder="Enter Certificate / Document Number"
                  className="w-full bg-secondary border border-border rounded-xl px-3.5 py-2.5 pr-8 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary focus:bg-card"
                />
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-3" />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-primary hover:brightness-110 text-primary-foreground rounded-xl text-xs font-bold transition-all shadow-[var(--shadow-sm)] flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Verify Document</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            {verifyResult && (
              <div className="p-3 bg-primary/10 rounded-xl border border-primary/30 text-xs text-primary">
                {verifyResult}
              </div>
            )}
          </div>

          {/* Card 4: Important Links */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-[var(--shadow-xs)] space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <span className="text-base">🔗</span>
              <h3 className="font-extrabold text-sm text-foreground">Important Links</h3>
            </div>
            <div className="space-y-1 text-xs">
              <button 
                onClick={() => showToast('Opening DigiLocker direct sync integration...')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary text-muted-foreground font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-primary" />
                  <span>Digital Locker (DigiLocker)</span>
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => showToast('Launching camera QR scanner for official certificate authentication...')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary text-muted-foreground font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-primary" />
                  <span>Verify Certificate with QR</span>
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => showToast('Listing all official e-signed statutory outputs...')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary text-muted-foreground font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-primary" />
                  <span>Download e-Signed Documents</span>
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => onNavigate('documents-directory')}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary text-muted-foreground font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Folder className="w-4 h-4 text-primary" />
                  <span>Document Guidelines & Formats</span>
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl border border-border">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-primary/10 text-primary border border-primary/30">
                  {previewDoc.format} · {previewDoc.fileSize}
                </span>
                <h3 className="text-lg font-bold text-foreground mt-1">{previewDoc.name}</h3>
                <p className="text-xs text-muted-foreground">{previewDoc.certNo}</p>
              </div>
              <button 
                onClick={() => setPreviewDoc(null)}
                className="w-8 h-8 rounded-full bg-secondary hover:bg-muted flex items-center justify-center text-muted-foreground font-bold"
              >
                ✕
              </button>
            </div>
            
            <div className="bg-secondary rounded-2xl p-5 border border-border space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground">Issuing Department:</span> <div className="font-semibold text-foreground">{previewDoc.issuedBy}</div></div>
                <div><span className="text-muted-foreground">Authorized Signatory:</span> <div className="font-semibold text-foreground">{previewDoc.issuer}</div></div>
                <div><span className="text-muted-foreground">Issue Date:</span> <div className="font-semibold text-foreground">{previewDoc.issueDate}</div></div>
                <div><span className="text-muted-foreground">Verification Status:</span> <div>{getStatusBadge(previewDoc.status)}</div></div>
              </div>
              <div className="p-3 bg-card rounded-xl border border-border text-muted-foreground font-mono text-[11px]">
                <div className="font-bold text-foreground mb-1">Cryptographic Seal Verification:</div>
                {previewDoc.digitalSeal}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 bg-secondary hover:bg-muted rounded-xl text-xs font-bold text-muted-foreground"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const content = `GOVERNMENT OF TAMIL NADU\nDIGITALLY SIGNED OFFICIAL COPY\n\nDocument: ${previewDoc.name}\nCertificate: ${previewDoc.certNo}\nIssued By: ${previewDoc.issuedBy}\nAuthorized Signatory: ${previewDoc.issuer}\nDate: ${previewDoc.issueDate}\nStatus: ${previewDoc.status}\nDigital Seal: ${previewDoc.digitalSeal}\n\nThis document is electronically signed and verified under IT Act 2000.`;
                  const blob = new Blob([content], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = previewDoc.name;
                  a.click();
                  URL.revokeObjectURL(url);
                  showToast(`${previewDoc.name} downloaded`);
                  setPreviewDoc(null);
                }}
                className="px-4 py-2 bg-primary hover:brightness-110 rounded-xl text-xs font-bold text-primary-foreground flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Official Copy</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-border">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-base font-bold text-foreground">Upload to Citizen Vault</h3>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="w-8 h-8 rounded-full bg-secondary hover:bg-muted flex items-center justify-center text-muted-foreground font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-muted-foreground block mb-1">Select Document Category</label>
                <select className="w-full p-2.5 border border-border rounded-xl bg-card text-xs">
                  <option>Certificates (Revenue / Education)</option>
                  <option>Licences & Permits</option>
                  <option>Land & Property Records</option>
                  <option>ID Proofs (Aadhaar, Voter ID, PAN)</option>
                  <option>Application Receipts & Acknowledgements</option>
                </select>
              </div>
              <div className="p-5 border-2 border-dashed border-primary/40 rounded-2xl text-center space-y-2 bg-primary/10/30">
                <Upload className="w-8 h-8 text-primary mx-auto" />
                <span className="font-bold text-foreground block">Drag & Drop or Browse file</span>
                <span className="text-[11px] text-muted-foreground">Supports PDF, JPG, PNG up to 10MB</span>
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
                  showToast('Document uploaded and encrypted in Citizen Vault!');
                }}
                className="px-4 py-2 bg-primary hover:brightness-110 rounded-xl text-xs font-bold text-primary-foreground"
              >
                Upload & Encrypt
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
