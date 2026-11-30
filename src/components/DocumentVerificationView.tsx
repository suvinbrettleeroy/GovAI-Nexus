import React, { useState } from 'react';
import { 
  ZoomIn, ZoomOut, RotateCw, CheckCircle, AlertTriangle,
  XCircle, FileText, Check, ShieldAlert, Sparkles, Download
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/misc';

interface DocumentVerificationViewProps {
  language: 'en' | 'ta';
  onCompleteVerification?: () => void;
}

export const DocumentVerificationView: React.FC<DocumentVerificationViewProps> = ({
  language,
  onCompleteVerification
}) => {
  const isTamil = language === 'ta';
  const [zoomLevel, setZoomLevel] = useState(100);
  const [activeTab, setActiveTab] = useState<'extracted' | 'rules' | 'audit'>('extracted');
  const [verifiedFields, setVerifiedFields] = useState<Record<string, boolean>>({
    name: true,
    father: true,
    certNo: true,
    income: false
  });
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const toggleFieldVerification = (field: string) => {
    setVerifiedFields(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleApprove = () => {
    setActionSuccess(isTamil ? 'ஆவணம் வெற்றிகரமாக சரிபார்க்கப்பட்டு அங்கீகரிக்கப்பட்டது!' : 'Document successfully verified & approved by caseworker!');
    setTimeout(() => {
      setActionSuccess(null);
      if (onCompleteVerification) onCompleteVerification();
    }, 2000);
  };

  return (
    <div className="w-full bg-card rounded-xl border border-border overflow-hidden shadow-[var(--shadow-sm)]">
      {/* Workspace Top Action Bar */}
      <div className="relative text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{ background: 'linear-gradient(120deg, oklch(0.2 0.045 280) 0%, oklch(0.26 0.06 282) 100%)' }}
        />
        <div className="flex items-center gap-3">
          <div className="grid size-8 place-items-center rounded-lg bg-white/12 border border-white/20 font-bold">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading font-bold text-sm tracking-wide">
                {isTamil ? 'அறிவார்ந்த ஆவண சரிபார்ப்பு மையம்' : 'Intelligent Document Verification (IDP)'}
              </h3>
              <span className="bg-white/12 border border-white/25 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                PaddleOCR v4 AI
              </span>
            </div>
            <p className="text-[11px] text-white/60">
              Application: <span className="text-white font-mono font-medium">TN-REV-2026-00892</span> · Applicant: <span className="text-white/85 font-medium">M. Anandhi</span>
            </p>
          </div>
        </div>

        {/* Zoom & View Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/10 rounded-lg p-1 border border-white/20 text-xs">
            <button
              onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
              className="p-1 rounded transition-colors hover:bg-white/15"
              title="Zoom Out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono text-white/80">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel(prev => Math.min(160, prev + 15))}
              className="p-1 rounded transition-colors hover:bg-white/15"
              title="Zoom In"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            className="p-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors"
            title="Rotate"
            aria-label="Rotate document"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div
          role="status"
          className="bg-success text-success-foreground p-3 text-center text-xs font-semibold flex items-center justify-center gap-2 animate-fade-up"
        >
          <CheckCircle className="w-4 h-4" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Main Split-Screen Review Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* Left Screen: Document Canvas with Highlight Overlays */}
        <div className="lg:col-span-7 bg-muted p-6 flex items-center justify-center border-r border-border overflow-auto relative">
          {/* The scan itself stays paper-coloured in both themes, the way a PDF
              viewer keeps a white page on a dark canvas. */}
          <div
            style={{
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: 'top center',
              background: 'oklch(1 0 0)',
              color: 'oklch(0.27 0.03 272)',
              borderColor: 'oklch(0.84 0.012 280)',
            }}
            className="w-[500px] rounded-lg shadow-[var(--shadow-md)] border p-8 space-y-5 transition-transform duration-150 select-none relative"
          >
            {/* Certificate Header Watermark & Emblem */}
            <div className="text-center border-b-2 pb-4" style={{ borderColor: 'oklch(0.27 0.03 272)' }}>
              <div className="w-12 h-12 mx-auto rounded-full border flex items-center justify-center text-[8px] font-bold mb-2" style={{ borderColor: 'oklch(0.35 0.03 272)' }}>
                TN GOVT
              </div>
              <h4 className="font-serif font-bold text-sm tracking-widest uppercase">Government of Tamil Nadu</h4>
              <p className="text-xs font-serif font-medium" style={{ color: 'oklch(0.5 0.02 272)' }}>Revenue Administration Department</p>
              <h5 className="text-base font-bold mt-2 underline">COMMUNITY CERTIFICATE</h5>
            </div>

            {/* Simulated Certificate Content with Visual Bounding Box Overlays */}
            <div className="space-y-4 text-xs font-serif leading-relaxed">
              <div className="flex justify-between text-[11px] font-mono border-b pb-2" style={{ color: 'oklch(0.5 0.02 272)' }}>
                <span>Certificate No: <strong className="px-1 py-0.5 rounded border" style={{ background: 'oklch(0.94 0.08 85)', borderColor: 'oklch(0.82 0.12 80)', color: 'oklch(0.3 0.05 70)' }}>TN-REV-COMM-2026-90412</strong></span>
                <span>Date: <strong>14/10/2026</strong></span>
              </div>

              <p>
                This is to certify that Selvi/Thiru{' '}
                <span className="px-1.5 py-0.5 rounded font-bold border" style={{ background: 'oklch(0.92 0.06 292)', borderColor: 'oklch(0.78 0.12 292)', color: 'oklch(0.35 0.14 292)' }}>
                  M. Anandhi
                </span>, Son/Daughter of Thiru{' '}
                <span className="px-1.5 py-0.5 rounded font-bold border" style={{ background: 'oklch(0.92 0.05 247)', borderColor: 'oklch(0.75 0.11 247)', color: 'oklch(0.35 0.12 247)' }}>
                  K. Murugan
                </span>, residing at Door No. 4/18, North Car Street, Madurai District of the State of Tamil Nadu, belongs to{' '}
                <span className="px-1.5 py-0.5 rounded font-bold border" style={{ background: 'oklch(0.92 0.06 158)', borderColor: 'oklch(0.74 0.12 158)', color: 'oklch(0.34 0.1 158)' }}>
                  Backward Class (BC)
                </span>{' '}
                community as recognized under the Government Orders of Tamil Nadu.
              </p>

              <div className="mt-8 pt-8 flex justify-between items-end border-t border-dashed">
                <div className="text-[10px]" style={{ color: 'oklch(0.5 0.02 272)' }}>
                  <p>Digitally signed by:</p>
                  <p className="font-semibold" style={{ color: 'oklch(0.3 0.03 272)' }}>Tahsildar, Madurai North</p>
                  <p>Location: Madurai, Tamil Nadu</p>
                </div>
                <div
                  className="border w-24 h-16 rounded flex flex-col items-center justify-center text-[9px] font-bold p-1 text-center"
                  style={{ borderColor: 'oklch(0.72 0.02 272)', background: 'oklch(0.97 0.005 280)', color: 'oklch(0.44 0.11 158)' }}
                >
                  <CheckCircle className="w-5 h-5 mb-0.5" />
                  <span>DIGITALLY SIGNED</span>
                </div>
              </div>
            </div>

            {/* OCR Engine Detection Indicator */}
            <div className="absolute bottom-2 right-2 text-[9px] px-2 py-0.5 rounded font-mono text-white" style={{ background: 'oklch(0.24 0.04 280)' }}>
              PaddleOCR Layer · Resolution: 300 DPI
            </div>
          </div>
        </div>

        {/* Right Screen: AI Extracted Fields & Caseworker Controls */}
        <div className="lg:col-span-5 p-6 flex flex-col justify-between bg-card">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3 gap-3">
              <div>
                <h4 className="font-heading font-bold text-foreground text-sm">
                  {isTamil ? 'AI பிரித்தெடுக்கப்பட்ட புலங்கள்' : 'AI-Extracted Metadata'}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {isTamil ? 'துல்லிய மதிப்பெண் மற்றும் சரிபார்ப்பு' : 'Confidence scores and human-in-the-loop checks'}
                </p>
              </div>
              <Badge variant="success" className="px-2.5 py-1 shrink-0">98.4% Confidence</Badge>
            </div>

            <Progress value={98.4} aria-label="Overall OCR confidence" />

            {/* Field Review Items */}
            <div className="space-y-3">
              {/* Field 1: Applicant Name */}
              <div className="p-3 bg-secondary/40 rounded-lg border border-border flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Applicant Full Name
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-bold text-foreground text-sm">M. Anandhi</span>
                    <span className="text-[10px] bg-success/12 text-success border border-success/25 font-semibold px-1.5 py-0.5 rounded">
                      99% match
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => toggleFieldVerification('name')}
                  className={cn(
                    'p-2 rounded-lg transition-colors shrink-0',
                    verifiedFields.name
                      ? 'bg-success text-success-foreground'
                      : 'bg-secondary text-muted-foreground hover:bg-muted'
                  )}
                  title="Verify Field"
                  aria-pressed={!!verifiedFields.name}
                  aria-label="Verify applicant full name"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>

              {/* Field 2: Father Name */}
              <div className="p-3 bg-secondary/40 rounded-lg border border-border flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Father / Guardian Name
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-bold text-foreground text-sm">K. Murugan</span>
                    <span className="text-[10px] bg-success/12 text-success border border-success/25 font-semibold px-1.5 py-0.5 rounded">
                      98% match
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => toggleFieldVerification('father')}
                  className={cn(
                    'p-2 rounded-lg transition-colors shrink-0',
                    verifiedFields.father
                      ? 'bg-success text-success-foreground'
                      : 'bg-secondary text-muted-foreground hover:bg-muted'
                  )}
                  aria-pressed={!!verifiedFields.father}
                  aria-label="Verify father or guardian name"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>

              {/* Field 3: Certificate Number */}
              <div className="p-3 bg-secondary/40 rounded-lg border border-border flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Verified Certificate Number
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-bold font-mono text-foreground text-sm">TN-REV-COMM-2026-90412</span>
                    <span className="text-[10px] bg-success/12 text-success border border-success/25 font-semibold px-1.5 py-0.5 rounded">
                      99% match
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => toggleFieldVerification('certNo')}
                  className={cn(
                    'p-2 rounded-lg transition-colors shrink-0',
                    verifiedFields.certNo
                      ? 'bg-success text-success-foreground'
                      : 'bg-secondary text-muted-foreground hover:bg-muted'
                  )}
                  aria-pressed={!!verifiedFields.certNo}
                  aria-label="Verify certificate number"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>

              {/* Field 4: Community Classification */}
              <div className="p-3 bg-secondary/40 rounded-lg border border-border flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Community Classification
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-bold text-foreground text-sm">Backward Class (BC)</span>
                    <span className="text-[10px] bg-success/12 text-success border border-success/25 font-semibold px-1.5 py-0.5 rounded">
                      97% match
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => toggleFieldVerification('income')}
                  className={cn(
                    'p-2 rounded-lg transition-colors shrink-0',
                    verifiedFields.income
                      ? 'bg-success text-success-foreground'
                      : 'bg-secondary text-muted-foreground hover:bg-muted'
                  )}
                  aria-pressed={!!verifiedFields.income}
                  aria-label="Verify community classification"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Anti-Fraud Hash Integrity Status */}
            <div className="p-3 bg-info/10 rounded-lg border border-info/25 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-info">
                <CheckCircle className="w-4 h-4" />
                <span>SHA-256 Binary Integrity Check Passed</span>
              </div>
              <p className="text-[11px] text-muted-foreground font-mono truncate">
                Hash: 7a8f9c10...b4e289f (No duplicate matches in statewide database)
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-border space-y-2">
            <div className="flex items-center gap-3">
              <Button variant="success" className="flex-1" onClick={handleApprove}>
                <Check className="size-4" />
                <span>{isTamil ? 'சரிபார்த்து ஒப்புதல் அளி' : 'Verify & Approve Document'}</span>
              </Button>

              <Button
                variant="outline"
                onClick={() => setActionSuccess('Correction request sent to applicant!')}
              >
                {isTamil ? 'விளக்கம் கேள்' : 'Request Correction'}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground text-center">
              Statutory verification adheres to Tamil Nadu Citizen Services Delivery Act &amp; DPDP 2023.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
