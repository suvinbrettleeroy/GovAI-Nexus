import React, { useState } from 'react';
import { 
  Search, Mic, Sparkles, CheckCircle2, ChevronRight, ChevronLeft,
  Bookmark, Download, Eye, ArrowRight, Filter, Home as HomeIcon,
  FileText, Layers, RefreshCw, Info, HelpCircle, FileCheck,
  Building2, Settings, ChevronDown, Check
} from 'lucide-react';
import secretariatBgImg from '../../assets/images/tn_secretariat_banner_1793711221214.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';

interface CitizenDocumentsDirectoryPageProps {
  isTamil: boolean;
  onNavigate: (page: any) => void;
  onOpenAIAssistant: () => void;
  onOpenChecklistModal?: (title: string) => void;
}

export const CitizenDocumentsDirectoryPage: React.FC<CitizenDocumentsDirectoryPageProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onOpenChecklistModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Latest Updated');
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const [isFaqOpen, setIsFaqOpen] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setActionToast(msg); setTimeout(() => setActionToast(null), 3500); };
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const totalPages = Math.ceil(1248 / itemsPerPage);

  const toggleBookmark = (id: string) => {
    setBookmarked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDownload = (docName: string) => {
    const content = `GOVERNMENT OF TAMIL NADU\nOfficial Document: ${docName}\n\nThis document has been verified and formatted per Tamil Nadu E-Governance standards.\n\nDownloaded from GovAI Nexus Portal`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = docName.replace(/\s+/g, '_') + (docName.includes('.') ? '' : '.txt');
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${docName} downloaded`);
  };

  return (
    <div className="space-y-4">
      {/* 1. Master Hero Banner with Secretariat */}
      <div className="bg-[linear-gradient(125deg,oklch(0.22_0.06_282)_0%,color-mix(in_oklab,var(--portal-citizen)_55%,oklch(0.2_0.05_280))_58%,var(--portal-citizen)_100%)] rounded-3xl p-5 sm:p-7 relative overflow-hidden text-white shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
          <img
            src={secretariatBgImg}
            alt="Tamil Nadu Secretariat Fort St George"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.22_0.06_282)]/90 to-transparent w-full lg:w-3/5"></div>
        </div>

        {/* Heading */}
        <div className="relative z-10 space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <span>Documents</span>
            <span className="text-[color-mix(in_oklab,var(--primary)_45%,white)]">Directory</span>
            <span className="text-2xl">📁</span>
          </h2>
          <p className="text-xs sm:text-sm text-primary-foreground/70 font-medium leading-relaxed">
            {isTamil
              ? 'அரசு சேவைகள், திட்டங்கள், சான்றிதழ்கள் மற்றும் உரிமங்களுக்கான விண்ணப்ப படிவங்கள் மற்றும் வழிகாட்டு நெறிமுறைகள்.'
              : 'Download, view and get templates, guidelines and required documents for Tamil Nadu Government services, schemes, certificates, licences and permits.'}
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
                Find required documents, forms and guidelines instantly.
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
        <span className="font-bold text-foreground">Documents Directory</span>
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
              placeholder="Search documents, forms, guidelines... (e.g., Income Certificate Form, Driving Licence Checklist)"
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
            <span>Document Guide</span>
          </button>
          <button
            onClick={() => onNavigate('documents-vault')}
            className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 bg-card text-foreground text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-primary" />
            <span>Form Templates</span>
          </button>
          <button
            onClick={() => onNavigate('document-checklist')}
            className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 bg-card text-foreground text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
            <span>Checklist</span>
          </button>
        </div>
      </div>

      {/* 4. Metric Cards Strip (6 in a row) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3 h-full elevate glass-sheen animate-fade-up">
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">1,248</div>
            <p className="text-[10px] text-muted-foreground font-medium">Total Documents</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3 h-full elevate glass-sheen animate-fade-up">
          <div className="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">8,92,340</div>
            <p className="text-[10px] text-muted-foreground font-medium">Total Downloads</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3 h-full elevate glass-sheen animate-fade-up">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">32</div>
            <p className="text-[10px] text-muted-foreground font-medium">Departments</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3 h-full elevate glass-sheen animate-fade-up">
          <div className="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">96</div>
            <p className="text-[10px] text-muted-foreground font-medium">Form Templates</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3 h-full elevate glass-sheen animate-fade-up">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-foreground leading-tight">58</div>
            <p className="text-[10px] text-muted-foreground font-medium">Guidelines / SOPs</p>
          </div>
        </div>

        <div className="bg-card p-3.5 rounded-2xl border border-border shadow-2xs flex items-center gap-3 h-full elevate glass-sheen animate-fade-up">
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-primary leading-tight">Updated Daily</div>
            <p className="text-[10px] text-muted-foreground font-medium">Latest Version Available</p>
          </div>
        </div>
      </div>

      {/* 5. 3-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Filter Documents (lg:col-span-3) */}
        <div className="lg:col-span-3 bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary" />
              <h4 className="font-extrabold text-sm text-foreground">Filter Documents</h4>
            </div>
            <button
              onClick={() => showToast('All filters have been reset')}
              className="text-xs font-bold text-primary hover:text-primary cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Document Type */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-foreground py-1">
              <span>Document Type</span>
              <span className="text-muted-foreground font-mono">▲</span>
            </div>
            <div className="space-y-1.5 pl-1 text-foreground">
              {[
                { label: 'Application Form (362)' },
                { label: 'Guideline / SOP (58)' },
                { label: 'Checklist (92)' },
                { label: 'Template / Format (96)' },
                { label: 'User Manual (24)' },
                { label: 'Circular / Order (34)' }
              ].map((item, idx) => (
                <label key={idx} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                  <input type="checkbox" className="rounded text-primary focus:ring-primary" />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {['Department', 'Service / Scheme'].map((sec, idx) => (
            <div key={idx} className="border-t border-border pt-2.5">
              <button onClick={() => setOpenFilters(prev => ({ ...prev, [sec]: !prev[sec] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
                <span>{sec}</span>
                <span className="text-muted-foreground font-mono">{openFilters[sec] ? '▲' : '▼'}</span>
              </button>
              {openFilters[sec] && (
                <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                  {(sec === 'Department' ? ['Revenue Department (482)', 'Transport Department (186)', 'Municipal Admin (124)', 'Health & Family Welfare (96)', 'Other Departments (360)'] : ['Certificates (362)', 'Licences & Permits (248)', 'Schemes & Benefits (186)', 'Land & Property (124)', 'Education Services (96)', 'Other Services (232)']).map((item, i) => (
                    <label key={i} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                      <input type="checkbox" className="rounded text-primary focus:ring-primary" />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Language */}
          <div className="border-t border-border pt-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold text-foreground py-1">
              <span>Language</span>
              <span className="text-muted-foreground font-mono">▲</span>
            </div>
            <div className="space-y-1.5 pl-1 text-foreground">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-primary" />
                <span className="font-semibold text-foreground">English (1,248)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>Tamil (1,210)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-primary" />
                <span>Bilingual (846)</span>
              </label>
            </div>
          </div>

          <div className="border-t border-border pt-2.5">
            <button onClick={() => setOpenFilters(prev => ({ ...prev, 'Last Updated': !prev['Last Updated'] }))} className="flex items-center justify-between w-full text-xs font-bold text-foreground cursor-pointer">
              <span>Last Updated</span>
              <span className="text-muted-foreground font-mono">{openFilters['Last Updated'] ? '▲' : '▼'}</span>
            </button>
            {openFilters['Last Updated'] && (
              <div className="space-y-1.5 pl-1 text-foreground text-xs mt-2">
                {['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'All Time'].map((item, i) => (
                  <label key={i} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                    <input type="radio" name="lastUpdated" className="text-primary focus:ring-primary" />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CENTER COLUMN: All Documents (1,248) (lg:col-span-6) */}
        <div className="lg:col-span-6 bg-card rounded-2xl border border-border p-5 shadow-2xs space-y-4 animate-fade-up">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              <h3 className="font-extrabold text-base text-foreground">All Documents (1,248)</h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-secondary border border-border text-foreground font-bold px-2.5 py-1 rounded-xl text-xs outline-hidden"
              >
                <option value="Latest Updated">Latest Updated</option>
                <option value="Downloads">Most Downloads</option>
                <option value="Name">Name A-Z</option>
              </select>
            </div>
          </div>

          {/* 5 Document Cards */}
          <div className="space-y-3">
            {/* 1. Income Certificate – Application Form */}
            <div className="p-4 rounded-2xl border border-border hover:border-primary/40 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-destructive/15 text-destructive font-bold text-[10px] flex items-center justify-center shrink-0">
                  PDF
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-foreground leading-tight">
                    Income Certificate – Application Form
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Revenue Department</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary/15 text-primary">
                      Form
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-success/15 text-success">
                      English + Tamil
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <div className="text-[11px] text-muted-foreground sm:text-right">
                  <span className="font-medium text-foreground">PDF • 412 KB</span>
                  <span className="block text-[10px] text-muted-foreground">Updated: 28 Oct 2026</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewDoc({ title: 'Income Certificate – Application Form', type: 'PDF', size: '412 KB', dept: 'Revenue Department' })}
                    className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 text-foreground text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    onClick={() => handleDownload('Income Certificate – Application Form.pdf')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button onClick={() => toggleBookmark('doc1')} className="text-muted-foreground hover:text-primary p-1">
                    <Bookmark className={`w-4 h-4 ${bookmarked.doc1 ? 'text-primary fill-primary' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Community Certificate – Checklist */}
            <div className="p-4 rounded-2xl border border-border hover:border-primary/40 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-bold text-[10px] flex items-center justify-center shrink-0">
                  DOCX
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-foreground leading-tight">
                    Community Certificate – Checklist
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Revenue Department</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary/10 text-primary">
                      Checklist
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-success/15 text-success">
                      English
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <div className="text-[11px] text-muted-foreground sm:text-right">
                  <span className="font-medium text-foreground">DOCX • 68 KB</span>
                  <span className="block text-[10px] text-muted-foreground">Updated: 26 Oct 2026</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewDoc({ title: 'Community Certificate – Checklist', type: 'DOCX', size: '68 KB', dept: 'Revenue Department' })}
                    className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 text-foreground text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    onClick={() => handleDownload('Community Certificate – Checklist.docx')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button onClick={() => toggleBookmark('doc2')} className="text-muted-foreground hover:text-primary p-1">
                    <Bookmark className={`w-4 h-4 ${bookmarked.doc2 ? 'text-primary fill-primary' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Driving Licence – User Guide */}
            <div className="p-4 rounded-2xl border border-border hover:border-primary/40 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-destructive/15 text-destructive font-bold text-[10px] flex items-center justify-center shrink-0">
                  PDF
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-foreground leading-tight">
                    Driving Licence – User Guide
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Transport Department</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary/15 text-primary">
                      Guide
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-success/15 text-success">
                      English + Tamil
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <div className="text-[11px] text-muted-foreground sm:text-right">
                  <span className="font-medium text-foreground">PDF • 1.2 MB</span>
                  <span className="block text-[10px] text-muted-foreground">Updated: 24 Oct 2026</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewDoc({ title: 'Driving Licence – User Guide', type: 'PDF', size: '1.2 MB', dept: 'Transport Department' })}
                    className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 text-foreground text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    onClick={() => handleDownload('Driving Licence – User Guide.pdf')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button onClick={() => toggleBookmark('doc3')} className="text-muted-foreground hover:text-primary p-1">
                    <Bookmark className={`w-4 h-4 ${bookmarked.doc3 ? 'text-primary fill-primary' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Building Plan Approval – Guidelines */}
            <div className="p-4 rounded-2xl border border-border hover:border-primary/40 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-destructive/15 text-destructive font-bold text-[10px] flex items-center justify-center shrink-0">
                  PDF
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-foreground leading-tight">
                    Building Plan Approval – Guidelines
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Town & Country Planning Dept.</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary/10 text-primary">
                      Guideline
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-success/15 text-success">
                      English
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <div className="text-[11px] text-muted-foreground sm:text-right">
                  <span className="font-medium text-foreground">PDF • 856 KB</span>
                  <span className="block text-[10px] text-muted-foreground">Updated: 22 Oct 2026</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewDoc({ title: 'Building Plan Approval – Guidelines', type: 'PDF', size: '856 KB', dept: 'Town & Country Planning Dept.' })}
                    className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 text-foreground text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    onClick={() => handleDownload('Building Plan Approval – Guidelines.pdf')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button onClick={() => toggleBookmark('doc4')} className="text-muted-foreground hover:text-primary p-1">
                    <Bookmark className={`w-4 h-4 ${bookmarked.doc4 ? 'text-primary fill-primary' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* 5. PM-KISAN – Application Format */}
            <div className="p-4 rounded-2xl border border-border hover:border-primary/40 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-bold text-[10px] flex items-center justify-center shrink-0">
                  DOCX
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-foreground leading-tight">
                    PM-KISAN – Application Format
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Agriculture Department</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary/15 text-primary">
                      Template
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-success/15 text-success">
                      English + Tamil
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <div className="text-[11px] text-muted-foreground sm:text-right">
                  <span className="font-medium text-foreground">DOCX • 236 KB</span>
                  <span className="block text-[10px] text-muted-foreground">Updated: 20 Oct 2026</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewDoc({ title: 'PM-KISAN – Application Format', type: 'DOCX', size: '236 KB', dept: 'Agriculture Department' })}
                    className="px-3 py-1.5 rounded-xl border border-border hover:border-primary/40 text-foreground text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    onClick={() => handleDownload('PM-KISAN – Application Format.docx')}
                    className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button onClick={() => toggleBookmark('doc5')} className="text-muted-foreground hover:text-primary p-1">
                    <Bookmark className={`w-4 h-4 ${bookmarked.doc5 ? 'text-primary fill-primary' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Pagination Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-border text-xs text-muted-foreground">
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} – {Math.min(currentPage * itemsPerPage, 1248)} of 1,248 documents</span>
            <div className="flex items-center gap-1 font-bold">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                return start + i;
              }).map(p => (
                <button key={p} onClick={() => setCurrentPage(p)} className={`w-7 h-7 rounded-lg flex items-center justify-center ${p === currentPage ? 'bg-primary text-white' : 'hover:bg-muted text-foreground'}`}>{p}</button>
              ))}
              {currentPage < totalPages - 3 && <span className="px-1 text-muted-foreground">...</span>}
              {currentPage < totalPages - 3 && <button onClick={() => setCurrentPage(totalPages)} className="px-2 h-7 rounded-lg hover:bg-muted text-foreground">{totalPages}</button>}
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 rounded-lg border border-border hover:bg-secondary cursor-pointer disabled:opacity-40">
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Show</span>
              <select value={itemsPerPage} onChange={e => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="bg-secondary border border-border rounded-lg px-2 py-1 font-bold text-xs">
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
              </select>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: My Downloaded Documents + Quick Actions + FAQ */}
        <div className="lg:col-span-3 space-y-4">
          {/* My Downloaded Documents */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3 animate-fade-up">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-1.5">
                <Download className="w-4 h-4 text-primary" />
                <h4 className="font-extrabold text-xs text-foreground">My Downloaded Documents</h4>
              </div>
              <button onClick={() => onNavigate('documents-vault')} className="text-[11px] font-bold text-primary hover:underline">
                View All →
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-destructive/15 text-destructive font-bold text-[8px] flex items-center justify-center shrink-0">
                    PDF
                  </div>
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Income Certificate Form.pdf</h5>
                    <p className="text-[10px] text-muted-foreground">412 KB • 28 Oct 2026</p>
                  </div>
                </div>
                <button onClick={() => handleDownload('Income Certificate Form.pdf')} className="text-muted-foreground hover:text-primary p-1">
                  <Download className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-primary/10 text-primary font-bold text-[8px] flex items-center justify-center shrink-0">
                    DOCX
                  </div>
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">Community Checklist.docx</h5>
                    <p className="text-[10px] text-muted-foreground">68 KB • 27 Oct 2026</p>
                  </div>
                </div>
                <button onClick={() => handleDownload('Community Checklist.docx')} className="text-muted-foreground hover:text-primary p-1">
                  <Download className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-destructive/15 text-destructive font-bold text-[8px] flex items-center justify-center shrink-0">
                    PDF
                  </div>
                  <div>
                    <h5 className="font-bold text-foreground leading-tight">DL User Guide.pdf</h5>
                    <p className="text-[10px] text-muted-foreground">1.2 MB • 24 Oct 2026</p>
                  </div>
                </div>
                <button onClick={() => handleDownload('DL User Guide.pdf')} className="text-muted-foreground hover:text-primary p-1">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Actions (4 tiles) */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-3 animate-fade-up">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <h4 className="font-extrabold text-xs text-foreground">Quick Actions</h4>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <button
                onClick={() => onNavigate('services')}
                className="p-3 rounded-xl border border-primary/25 bg-primary/10/50 hover:bg-primary/15 text-primary flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold leading-tight">Find by Service</span>
              </button>

              <button
                onClick={() => onNavigate('services')}
                className="p-3 rounded-xl border border-info/25 bg-info/10/50 hover:bg-primary/10 text-info flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-bold leading-tight">Find by Department</span>
              </button>

              <button
                onClick={() => handleDownload('All_Forms_Pack.zip')}
                className="p-3 rounded-xl border border-success/25 bg-success/10/50 hover:bg-success/15 text-success flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-success" />
                <span className="text-[11px] font-bold leading-tight">Download Form</span>
              </button>

              <button
                onClick={() => showToast('All document templates are up-to-date with G.O. (Ms) 2026 statutory amendments')}
                className="p-3 rounded-xl border border-warning/25 bg-warning/10/50 hover:bg-warning/15 text-warning flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-warning" />
                <span className="text-[11px] font-bold leading-tight">Check Latest Version</span>
              </button>
            </div>
          </div>

          {/* Frequently Asked Questions */}
          <div className="bg-card rounded-2xl border border-border p-4 shadow-2xs space-y-2">
            <button
              onClick={() => setIsFaqOpen(!isFaqOpen)}
              className="flex items-center justify-between w-full text-xs font-extrabold text-foreground cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary" />
                <span>Frequently Asked Questions</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isFaqOpen ? 'rotate-180' : ''}`} />
            </button>

            {isFaqOpen && (
              <div className="space-y-2 pt-2 border-t border-border text-[11px] text-muted-foreground">
                <p><strong>Q: Are these official government application forms?</strong><br />Yes, all forms adhere directly to the respective Tamil Nadu department Gazette standards.</p>
                <p><strong>Q: Can I fill them digitally?</strong><br />Yes, fillable PDF and DOCX formats are provided. You can also apply online directly through the Apply Here page.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-xs">
          <div className="bg-card rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 border border-border">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <div>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  {previewDoc.dept}
                </span>
                <h3 className="font-extrabold text-base text-foreground mt-1">{previewDoc.title}</h3>
              </div>
              <button onClick={() => setPreviewDoc(null)} className="text-muted-foreground hover:text-foreground font-bold">✕</button>
            </div>

            <div className="border-2 border-dashed border-primary/25 p-6 rounded-2xl bg-secondary text-center space-y-3">
              <FileText className="w-12 h-12 text-primary mx-auto" />
              <div>
                <p className="font-bold text-sm text-foreground">Official Document Format Preview</p>
                <p className="text-xs text-muted-foreground">File type: {previewDoc.type} • File size: {previewDoc.size}</p>
              </div>
              <div className="text-[11px] text-success bg-success/10 border border-success/25 rounded-xl p-2.5">
                ✓ Verified against Tamil Nadu E-Governance Gazette Standard (2026 Release)
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 border border-border rounded-xl text-xs font-bold text-foreground"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleDownload(previewDoc.title);
                  setPreviewDoc(null);
                }}
                className="px-5 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </button>
            </div>
          </div>
        </div>
      )}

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
