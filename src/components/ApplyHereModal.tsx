import React, { useState } from 'react';
import { 
  X, CheckCircle2, ShieldCheck, FileText, ArrowRight, ArrowLeft, 
  ExternalLink, Upload, AlertCircle, Building2, Check, Landmark, Lock, Sparkles
} from 'lucide-react';
import { GovScheme, GovService, ApplicationRecord, AuthUser } from '../types';
import { INITIAL_CITIZEN_VAULT } from '../data/govDirectoryData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ApplyHereModalProps {
  item: GovScheme | GovService | null;
  currentUser: AuthUser | null;
  language: 'en' | 'ta';
  onClose: () => void;
  onApplicationCreated?: (app: ApplicationRecord) => void;
}

export const ApplyHereModal: React.FC<ApplyHereModalProps> = ({
  item,
  currentUser,
  language,
  onClose,
  onApplicationCreated
}) => {
  if (!item) return null;
  const isTamil = language === 'ta';

  // Determine mode
  const rawMode = (item as GovScheme).submissionMode || 'MODE_A_NATIVE';
  const officialUrl = (item as GovScheme).officialApplyUrl || 'https://www.tnesevai.tn.gov.in';

  // Wizard state for Mode A
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState({
    applicantName: currentUser?.name || 'M. Anandhi',
    aadhaarNumber: 'XXXX-XXXX-8912',
    rationCardNumber: '04/G/0291823',
    mobileNumber: '98402 18920',
    district: currentUser?.district || 'Madurai',
    taluk: 'Madurai North',
    villageWard: 'Ward 14 - Koodal Nagar',
    annualIncome: '1,20,000',
    communityCategory: 'BC',
    bankAccountNumber: '9876543210123',
    bankIfsc: 'SBIN0000842 (SBI Madurai Main)',
    npciConsent: true,
    dpdpConsent: true
  });

  // Attached documents from vault or uploaded
  const [attachedDocs, setAttachedDocs] = useState<string[]>([
    'Aadhaar Card (UIDAI Verified)',
    'Smart Family Ration Card'
  ]);

  // Mode C manual tracking reference
  const [manualRefInput, setManualRefInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<ApplicationRecord | null>(null);

  const titleEn = item.titleEn;
  const titleTa = item.titleTa || item.titleEn;
  const department = item.department;

  const toggleAttachVaultDoc = (docTitle: string) => {
    if (attachedDocs.includes(docTitle)) {
      setAttachedDocs(prev => prev.filter(d => d !== docTitle));
    } else {
      setAttachedDocs(prev => [...prev, docTitle]);
    }
  };

  const handleSubmitNative = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      const generatedNo = `TN-${department.slice(0, 3).toUpperCase()}-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const newRecord: ApplicationRecord = {
        id: `app-${Date.now()}`,
        appNumber: generatedNo,
        serviceTitle: titleEn,
        applicantName: formData.applicantName,
        district: formData.district,
        status: 'SUBMITTED',
        submittedDate: new Date().toISOString().split('T')[0],
        lastUpdated: new Date().toISOString().split('T')[0],
        slaRemainingDays: 7,
        currentStage: 'Document Verification by Village Administrative Officer (VAO)'
      };
      setSubmittedApp(newRecord);
      setIsSubmitting(false);
      if (onApplicationCreated) {
        onApplicationCreated(newRecord);
      }
    }, 900);
  };

  const handleRecordExternalReference = () => {
    if (!manualRefInput.trim()) return;
    const newRecord: ApplicationRecord = {
      id: `app-${Date.now()}`,
      appNumber: manualRefInput.trim(),
      serviceTitle: titleEn,
      applicantName: formData.applicantName,
      district: formData.district,
      status: 'SUBMITTED',
      submittedDate: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString().split('T')[0],
      slaRemainingDays: 14,
      currentStage: 'External Portal Reference Linked'
    };
    setSubmittedApp(newRecord);
    if (onApplicationCreated) {
      onApplicationCreated(newRecord);
    }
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
            style={{ background: 'linear-gradient(125deg, oklch(0.22 0.06 282) 0%, var(--primary) 68%, color-mix(in oklab, var(--accent) 50%, var(--primary)) 100%)' }}
          />
          <div className="absolute inset-0 -z-10 bg-mesh opacity-55" aria-hidden="true" />

          <div className="space-y-1 max-w-xl relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 uppercase tracking-wide">
                Unified Application Gateway
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/12 border border-white/25">
                <Lock className="size-2.5" />
                SSL 256-Bit Encrypted
              </span>
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-black tracking-tight leading-snug">
              {isTamil ? titleTa : titleEn}
            </h2>
            <p className="text-xs text-white/75">{department}</p>
          </div>

          <button
            onClick={onClose}
            className="relative grid size-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/12 transition-colors hover:bg-white/25"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Success Confirmation View */}
        {submittedApp ? (
          <div className="p-8 text-center space-y-6 overflow-y-auto animate-fade-up">
            <div className="grid size-16 place-items-center rounded-full bg-success/12 text-success mx-auto border border-success/25">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-success uppercase tracking-wider">Application Successfully Lodged</span>
              <h3 className="font-heading text-2xl font-black text-foreground">
                Acknowledgement Ref: <span className="text-primary font-mono">{submittedApp.appNumber}</span>
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
                Your application for <strong className="text-foreground">{titleEn}</strong> has been registered in the Tamil Nadu GovAI Nexus workflow. An SMS confirmation with tracking token has been dispatched to {formData.mobileNumber}.
              </p>
            </div>

            <div className="bg-secondary/40 border border-border rounded-xl p-4 max-w-md mx-auto text-left text-xs space-y-2">
              <div className="flex justify-between py-1 border-b border-border">
                <span className="text-muted-foreground">Applicant Name</span>
                <span className="font-bold text-foreground">{submittedApp.applicantName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border">
                <span className="text-muted-foreground">District &amp; Taluk</span>
                <span className="font-semibold text-foreground">{submittedApp.district} / {formData.taluk}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border">
                <span className="text-muted-foreground">Workflow Stage</span>
                <span className="font-semibold text-primary">{submittedApp.currentStage}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Estimated SLA Resolution</span>
                <span className="font-bold text-success">Within {submittedApp.slaRemainingDays} Working Days</span>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <Button variant="gradient" size="lg" onClick={onClose}>
                Done &amp; Return to Portal
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* MODE C: External Official Portal */}
            {rawMode === 'MODE_C_EXTERNAL_PORTAL' ? (
              <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm">
                <div className="p-5 rounded-xl bg-warning/10 border border-warning/25 space-y-3">
                  <div className="flex items-center gap-2 text-warning font-extrabold text-sm">
                    <ExternalLink className="w-5 h-5" />
                    <span>Official Central / External Government Portal Required</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    This scheme is administered directly through the Central Government or statutory external portal. You can initiate your application on the official verified portal, then paste your application number below to track status within GovAI Nexus.
                  </p>
                  <Button asChild variant="accent">
                    <a href={officialUrl} target="_blank" rel="noreferrer">
                      <span>Open Official Portal ({new URL(officialUrl).hostname})</span>
                      <ExternalLink className="size-4" />
                    </a>
                  </Button>
                </div>

                {/* Tracking Reference Input */}
                <div className="bg-secondary/40 p-5 rounded-xl border border-border space-y-3">
                  <h4 className="font-bold text-foreground text-xs uppercase tracking-wider">
                    Record Application for Integrated Tracking
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Once you submit your application on the portal above, enter the generated reference/token number to receive status updates here:
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      type="text"
                      placeholder="e.g. PMK-TN-2026-90218 or DL-TN-01-XXXX"
                      value={manualRefInput}
                      onChange={e => setManualRefInput(e.target.value)}
                      className="flex-1 font-mono text-xs"
                      aria-label="External application reference number"
                    />
                    <Button
                      onClick={handleRecordExternalReference}
                      disabled={!manualRefInput.trim()}
                      className="shrink-0"
                    >
                      Record &amp; Track
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              /* MODE A: Native GovAI 4-Step Application Wizard */
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Stepper Wizard Bar */}
                <div className="px-6 py-3 bg-secondary/50 border-b border-border flex items-center justify-between text-xs shrink-0 gap-3">
                  <div className="flex items-center gap-1 sm:gap-2">
                    {[
                      { num: 1, label: 'Applicant' },
                      { num: 2, label: 'Eligibility' },
                      { num: 3, label: 'Documents' },
                      { num: 4, label: 'Review & DBT' }
                    ].map(s => (
                      <div key={s.num} className="flex items-center gap-1">
                        <span className={cn(
                          'grid size-5 place-items-center rounded-full text-[10px] font-bold transition-colors',
                          step === s.num
                            ? 'bg-primary text-primary-foreground'
                            : step > s.num
                            ? 'bg-success text-success-foreground'
                            : 'bg-muted text-muted-foreground'
                        )}>
                          {step > s.num ? '✓' : s.num}
                        </span>
                        <span className={cn(
                          'text-[11px] font-semibold hidden md:inline',
                          step === s.num ? 'text-primary font-bold' : 'text-muted-foreground'
                        )}>
                          {s.label}
                        </span>
                        {s.num < 4 && <span className="text-muted-foreground/50 mx-1">›</span>}
                      </div>
                    ))}
                  </div>

                  <span className="text-[11px] font-bold text-primary shrink-0">
                    Step {step} of 4
                  </span>
                </div>

                {/* Form Content */}
                <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs sm:text-sm">
                  {/* Step 1: Personal & Demographic Info */}
                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="p-3 bg-success/10 rounded-xl border border-success/25 text-xs text-success flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>Pre-verified from DigiLocker &amp; Aadhaar database</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Full Applicant Name</label>
                          <input
                            type="text"
                            value={formData.applicantName}
                            onChange={e => setFormData({ ...formData, applicantName: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-xs font-semibold outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Aadhaar UID Number</label>
                          <input
                            type="text"
                            disabled
                            value={formData.aadhaarNumber}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-muted text-xs font-mono text-muted-foreground"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">District</label>
                          <select
                            value={formData.district}
                            onChange={e => setFormData({ ...formData, district: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-xs font-semibold outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                          >
                            {['Madurai', 'Chennai', 'Coimbatore', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Thanjavur'].map(d => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Taluk & Ward</label>
                          <input
                            type="text"
                            value={formData.taluk}
                            onChange={e => setFormData({ ...formData, taluk: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-xs font-semibold outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Smart Ration Card No</label>
                          <input
                            type="text"
                            value={formData.rationCardNumber}
                            onChange={e => setFormData({ ...formData, rationCardNumber: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-xs font-mono outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Mobile (Linked with Aadhaar)</label>
                          <input
                            type="text"
                            value={formData.mobileNumber}
                            onChange={e => setFormData({ ...formData, mobileNumber: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-xs font-mono outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Scheme Eligibility Questions */}
                  {step === 2 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Community Category</label>
                          <select
                            value={formData.communityCategory}
                            onChange={e => setFormData({ ...formData, communityCategory: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-xs font-semibold outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                          >
                            {['BC', 'MBC / DNC', 'SC', 'ST', 'OC / General'].map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-foreground mb-1">Total Family Annual Income (₹)</label>
                          <input
                            type="text"
                            value={formData.annualIncome}
                            onChange={e => setFormData({ ...formData, annualIncome: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background text-foreground text-xs font-semibold outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                          />
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-primary/10 border border-primary/25 space-y-3">
                        <span className="text-xs font-bold text-primary block">Statutory Eligibility Self-Declaration:</span>
                        <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
                          <input type="checkbox" defaultChecked className="mt-0.5 rounded text-primary" />
                          <span>I am a permanent resident of Tamil Nadu residing at the given address for more than 5 years.</span>
                        </label>
                        <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
                          <input type="checkbox" defaultChecked className="mt-0.5 rounded text-primary" />
                          <span>No member of my household is an income-tax assessee or regular Government employee.</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Document Attachments from Vault */}
                  {step === 3 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-foreground text-xs">Attach from "My Documents" Citizen Vault</h4>
                          <p className="text-[11px] text-muted-foreground">Select verified documents to automatically bind with this application</p>
                        </div>
                        <span className="text-xs font-bold text-primary">{attachedDocs.length} Selected</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {INITIAL_CITIZEN_VAULT.map(doc => {
                          const isAttached = attachedDocs.includes(doc.title);
                          return (
                            <div
                              key={doc.id}
                              onClick={() => toggleAttachVaultDoc(doc.title)}
                              className={cn(
                                'p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2',
                                isAttached
                                  ? 'bg-primary/10 border-primary/30 shadow-[var(--shadow-xs)]'
                                  : 'bg-card border-border hover:border-primary/35'
                              )}
                            >
                              <div className="flex items-center gap-2.5 truncate">
                                <FileText className={cn('w-4 h-4 shrink-0', isAttached ? 'text-primary' : 'text-muted-foreground')} />
                                <div className="truncate">
                                  <span className="font-bold text-xs text-foreground block truncate">{doc.title}</span>
                                  <span className="text-[10px] text-muted-foreground font-mono block">{doc.documentNumber}</span>
                                </div>
                              </div>
                              <span className={cn(
                                'grid size-5 place-items-center rounded-md text-xs shrink-0',
                                isAttached ? 'bg-primary text-primary-foreground' : 'border border-input'
                              )}>
                                {isAttached && '✓'}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Manual Upload Option */}
                      <div className="border-2 border-dashed border-border rounded-xl p-4 text-center hover:bg-secondary/50 hover:border-primary/40 transition-colors cursor-pointer">
                        <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
                        <span className="text-xs font-bold text-foreground block">Or upload supplementary document</span>
                        <span className="text-[10px] text-muted-foreground">PDF, JPG up to 2MB</span>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Review, DBT Bank Account & DPDP Consent */}
                  {step === 4 && (
                    <div className="space-y-4">
                      {/* DBT Bank Account Box */}
                      <div className="p-4 rounded-xl bg-info/10 border border-info/25 space-y-2">
                        <div className="flex items-center gap-2">
                          <Landmark className="w-4 h-4 text-info" />
                          <h4 className="font-bold text-xs text-info uppercase tracking-wider">
                            Direct Benefit Transfer (DBT) Bank Account
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] text-muted-foreground">Account Number:</span>
                            <p className="font-mono font-bold text-foreground">{formData.bankAccountNumber}</p>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground">Branch &amp; IFSC:</span>
                            <p className="font-semibold text-foreground">{formData.bankIfsc}</p>
                          </div>
                        </div>
                        <div className="text-[11px] text-success font-medium flex items-center gap-1.5 pt-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>NPCI Aadhaar Seeding: Active &amp; Verified</span>
                        </div>
                      </div>

                      {/* DPDP 2023 Consent */}
                      <div className="p-4 rounded-xl bg-secondary/40 border border-border space-y-2 text-xs">
                        <div className="flex items-center gap-1.5 text-foreground font-bold">
                          <Lock className="w-3.5 h-3.5 text-primary" />
                          <span>Digital Personal Data Protection (DPDP) Act, 2023 Consent</span>
                        </div>
                        <label className="flex items-start gap-2.5 text-muted-foreground cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.dpdpConsent}
                            onChange={e => setFormData({ ...formData, dpdpConsent: e.target.checked })}
                            className="mt-0.5 size-4 shrink-0 rounded accent-[var(--primary)]"
                          />
                          <span className="leading-relaxed">
                            I give voluntary consent to the Government of Tamil Nadu to process my Aadhaar and socio-economic demographic attributes strictly for this scheme disbursement and grievance adjudication.
                          </span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="px-6 py-4 bg-secondary/40 border-t border-border flex items-center justify-between gap-3 shrink-0">
                  {step > 1 ? (
                    <Button variant="outline" onClick={() => setStep(prev => prev - 1)}>
                      <ArrowLeft className="size-3.5" />
                      <span>Back</span>
                    </Button>
                  ) : <div />}

                  <div className="flex items-center gap-2">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>

                    {step < 4 ? (
                      <Button onClick={() => setStep(prev => prev + 1)}>
                        <span>Next Step</span>
                        <ArrowRight className="size-3.5" />
                      </Button>
                    ) : (
                      <Button
                        variant="gradient"
                        onClick={handleSubmitNative}
                        disabled={isSubmitting || !formData.dpdpConsent}
                      >
                        <Sparkles className="size-3.5" />
                        <span>{isSubmitting ? 'Submitting...' : 'Submit Application'}</span>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
