import React, { useState } from 'react';
import { 
  X, CheckCircle2, Circle, AlertCircle, FileText, 
  Download, Printer, Sparkles, ArrowRight, ShieldCheck, UploadCloud
} from 'lucide-react';
import { ChecklistRequirement } from '../types';
import { SERVICE_DOCUMENT_CHECKLISTS } from '../data/govDirectoryData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/misc';

interface DocumentChecklistModalProps {
  serviceTitle: string;
  language: 'en' | 'ta';
  onClose: () => void;
  onProceedApply?: (serviceTitle: string) => void;
}

export const DocumentChecklistModal: React.FC<DocumentChecklistModalProps> = ({
  serviceTitle,
  language,
  onClose,
  onProceedApply
}) => {
  const isTamil = language === 'ta';

  // Get checklist or fallback
  const checklistData = SERVICE_DOCUMENT_CHECKLISTS[serviceTitle] || [
    {
      documentName: 'Aadhaar Card (UIDAI)',
      mandatory: true,
      acceptedFormats: ['PDF', 'JPEG', 'PNG'],
      maxSizeMb: 2,
      issuingAuthority: 'Unique Identification Authority of India (UIDAI)',
      tipEn: 'Ensure mobile number is linked for instant OTP authentication.',
      tipTa: 'உடனடி OTP அங்கீகாரத்திற்கு மொபைல் எண் இணைக்கப்பட்டுள்ளதை உறுதிப்படுத்தவும்.'
    },
    {
      documentName: 'Smart Family Ration Card',
      mandatory: true,
      acceptedFormats: ['PDF', 'JPEG'],
      maxSizeMb: 2,
      issuingAuthority: 'Civil Supplies and Consumer Protection Department, TN',
      tipEn: 'All family members names should be legibly visible.',
      tipTa: 'குடும்ப உறுப்பினர்களின் பெயர்கள் தெளிவாக தெரிய வேண்டும்.'
    },
    {
      documentName: 'Recent Passport Size Photograph',
      mandatory: true,
      acceptedFormats: ['JPEG', 'PNG'],
      maxSizeMb: 0.2,
      issuingAuthority: 'Self / Studio',
      tipEn: 'Taken within the last 6 months with light background.',
      tipTa: 'வெள்ளை அல்லது வெளிர் பின்னணியுடன் சமீபத்திய புகைப்படம்.'
    },
    {
      documentName: 'Proof of Address / Current Utility Bill',
      mandatory: false,
      acceptedFormats: ['PDF', 'JPEG'],
      maxSizeMb: 2,
      issuingAuthority: 'TANGEDCO / Municipal Corporation',
      tipEn: 'EB bill or property tax receipt from the current assessment cycle.',
      tipTa: 'நடப்பு அரையாண்டுக்கான மின்கட்டண ரசீது அல்லது சொத்துவரி ரசீது.'
    }
  ];

  const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({
    'Aadhaar Card (UIDAI)': true,
    'Tamil Nadu Smart Ration Card': true,
    'Aadhaar Card linked to Bank Account': true
  });

  const toggleCheck = (docName: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [docName]: !prev[docName]
    }));
  };

  const totalDocs = checklistData.length;
  const completedDocs = checklistData.filter(d => !!checkedItems[d.documentName || d.docName || '']).length;
  const progressPercent = totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 100;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md animate-fade-in">
      <div
        className="bg-card rounded-2xl shadow-[var(--shadow-lg)] border border-border w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-scale-in"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="relative px-6 py-5 text-white flex items-start justify-between gap-4 overflow-hidden shrink-0">
          <div
            className="absolute inset-0 -z-10"
            style={{ background: 'linear-gradient(125deg, oklch(0.22 0.06 282) 0%, var(--primary) 70%, color-mix(in oklab, var(--accent) 55%, var(--primary)) 100%)' }}
          />
          <div className="absolute inset-0 -z-10 bg-mesh opacity-55" aria-hidden="true" />

          <div className="space-y-1 max-w-xl relative">
            <span className="inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 uppercase tracking-wide">
              {isTamil ? 'டைனமிக் ஆவண சரிபார்ப்பு பட்டியல்' : 'Dynamic Document Requirement Checklist'}
            </span>
            <h2 className="font-heading text-xl sm:text-2xl font-black tracking-tight leading-snug">
              {serviceTitle}
            </h2>
            <p className="text-xs text-white/75">
              {isTamil
                ? 'விண்ணப்பிக்கும் முன் தேவையான அனைத்து அசல் சான்றிதழ்களையும் சரிபார்க்கவும்.'
                : 'Verify and prepare all mandatory documents before starting your application.'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="relative grid size-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/12 transition-colors hover:bg-white/25"
            aria-label="Close checklist"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Progress Bar Ribbon */}
        <div className="bg-secondary/50 px-6 py-3 border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-foreground">
              {isTamil ? 'ஆவணத் தயார்நிலை:' : 'Readiness Progress:'} {completedDocs} of {totalDocs} ready ({progressPercent}%)
            </span>
            {progressPercent === 100 && (
              <Badge variant="success">Ready to Apply!</Badge>
            )}
          </div>
          <Progress value={progressPercent} className="w-full sm:w-48" />
        </div>

        {/* Scrollable Checklist Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
          <div className="space-y-3">
            {checklistData.map((req, idx) => {
              const docTitle = req.documentName || req.docName || `Document ${idx + 1}`;
              const isChecked = !!checkedItems[docTitle];
              return (
                <div 
                  key={idx}
                  onClick={() => toggleCheck(docTitle)}
                  className={cn(
                    'p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5',
                    isChecked
                      ? 'bg-primary/10 border-primary/30 shadow-[var(--shadow-xs)]'
                      : 'bg-card border-border hover:border-primary/35'
                  )}
                >
                  <button
                    type="button"
                    className="mt-0.5 shrink-0 focus:outline-none"
                    aria-label={`Toggle ${docTitle}`}
                  >
                    {isChecked ? (
                      <CheckCircle2 className="w-5 h-5 text-primary fill-primary/20" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>

                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground">{docTitle}</span>
                        {(req.mandatory || req.isMandatory) ? (
                          <Badge variant="destructive">Mandatory</Badge>
                        ) : (
                          <Badge variant="secondary">Optional / Supporting</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
                        <span>Max: {req.maxSizeMb} MB</span>
                        <span>•</span>
                        <span>{req.acceptedFormats.join(', ')}</span>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <span className="font-medium">Issuing Authority:</span>
                      <span className="font-semibold text-foreground">{req.issuingAuthority}</span>
                    </div>

                    {req.alternatives && (
                      <div className="text-[11px] text-muted-foreground">
                        <span className="font-medium text-warning">Acceptable alternative:</span> {req.alternatives}
                      </div>
                    )}

                    {(req.tipEn || req.tipTa) && (
                      <p className="text-[11px] text-primary bg-primary/10 p-2 rounded-lg leading-relaxed">
                        💡 {isTamil && req.tipTa ? req.tipTa : req.tipEn}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Helper Tips */}
          <div className="p-4 rounded-xl bg-warning/10 border border-warning/25 text-xs space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-warning">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Government Upload Specifications</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Scan original documents directly. Clear color scans without blurs ensure swift VAO &amp; Revenue Inspector field verification without rejection. Mobile captured photos must be clearly lit without finger shadows.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-secondary/40 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="size-3.5" />
            <span>Print Checklist</span>
          </Button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button variant="ghost" onClick={onClose}>Close</Button>
            {onProceedApply && (
              <Button
                variant="gradient"
                className="flex-1 sm:flex-initial"
                onClick={() => {
                  onClose();
                  onProceedApply(serviceTitle);
                }}
              >
                <span>Proceed to Apply</span>
                <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
