import React from 'react';
import { 
  X, CheckCircle2, ExternalLink, ShieldCheck, FileText, 
  HelpCircle, Phone, Calendar, ArrowRight, Landmark, Sparkles, AlertCircle
} from 'lucide-react';
import { GovScheme } from '../types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SchemeDetailsModalProps {
  scheme: GovScheme | null;
  language: 'en' | 'ta';
  onClose: () => void;
  onApply: (scheme: GovScheme) => void;
  onOpenChecklist?: (schemeTitle: string) => void;
}

export const SchemeDetailsModal: React.FC<SchemeDetailsModalProps> = ({
  scheme,
  language,
  onClose,
  onApply,
  onOpenChecklist
}) => {
  if (!scheme) return null;
  const isTamil = language === 'ta';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md animate-fade-in">
      <div
        className="bg-card rounded-2xl shadow-[var(--shadow-lg)] border border-border w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-scale-in"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Top Header */}
        <div className="relative px-6 py-5 text-white flex items-start justify-between gap-4 overflow-hidden shrink-0">
          <div
            className="absolute inset-0 -z-10"
            style={{ background: 'linear-gradient(125deg, oklch(0.22 0.06 282) 0%, var(--primary) 68%, color-mix(in oklab, var(--accent) 50%, var(--primary)) 100%)' }}
          />
          <div className="absolute inset-0 -z-10 bg-mesh opacity-55" aria-hidden="true" />

          <div className="space-y-1.5 max-w-2xl relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 uppercase tracking-wide">
                {scheme.category}
              </span>
              <span className={cn(
                'text-[10px] font-bold px-2.5 py-0.5 rounded-full',
                scheme.classification?.includes('Central')
                  ? 'bg-accent text-accent-foreground'
                  : 'bg-success text-success-foreground'
              )}>
                {scheme.classification || 'Tamil Nadu State Government Scheme'}
              </span>
              <span className="flex items-center gap-1 text-[10px] font-medium bg-white/12 px-2 py-0.5 rounded-full border border-white/25">
                <ShieldCheck className="w-3 h-3" />
                Verified Portal
              </span>
            </div>

            <h2 className="font-heading text-xl sm:text-2xl font-black tracking-tight leading-snug">
              {isTamil && scheme.titleTa ? scheme.titleTa : scheme.titleEn}
            </h2>
            {isTamil && scheme.titleTa && (
              <p className="text-xs text-white/70 font-medium">
                {scheme.titleEn}
              </p>
            )}
            <p className="text-xs text-white/75 flex items-center gap-1.5 pt-0.5">
              <Landmark className="w-3.5 h-3.5 shrink-0" />
              <span>{scheme.department}</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="relative grid size-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/12 transition-colors hover:bg-white/25"
            aria-label="Close details"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-foreground text-xs sm:text-sm">
          {/* Key Benefit Highlights Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-primary/10 border border-primary/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                {isTamil ? 'நிதி உதவி & பயன்' : 'Financial Assistance & Benefit'}
              </span>
              <div className="text-lg sm:text-xl font-extrabold text-primary">
                {scheme.financialAssistance || 'Welfare Subsidy / Cashless Benefit'}
              </div>
              {scheme.paymentFrequency && (
                <p className="text-xs text-primary font-medium">
                  {isTamil ? 'வழங்கும் முறை:' : 'Frequency:'} {scheme.paymentFrequency}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {scheme.applicationFee === 0 && (
                <Badge variant="success" className="px-3 py-1 rounded-xl text-xs">
                  {isTamil ? 'கட்டணம்: இலவசம் (₹0)' : 'Fee: Free of Cost (₹0)'}
                </Badge>
              )}
              {scheme.deadline && (
                <Badge variant="info" className="px-3 py-1 rounded-xl text-xs">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{scheme.deadline}</span>
                </Badge>
              )}
            </div>
          </div>

          {/* Detailed Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              {isTamil ? 'திட்டத்தின் நோக்கம் & விளக்கம்' : 'Scheme Overview & Objective'}
            </h3>
            <p className="text-xs sm:text-sm text-foreground leading-relaxed bg-secondary/40 p-4 rounded-xl border border-border">
              {isTamil && scheme.benefitTa ? scheme.benefitTa : scheme.benefitEn}
            </p>
          </div>

          {/* Demographic & Eligibility Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs items-stretch">
            <div className="bg-secondary/40 p-3 rounded-xl border border-border">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">Target Group</span>
              <span className="font-semibold text-foreground mt-0.5 block">{scheme.targetGroup || 'All Eligible Citizens'}</span>
            </div>

            <div className="bg-secondary/40 p-3 rounded-xl border border-border">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">Age Criteria</span>
              <span className="font-semibold text-foreground mt-0.5 block">
                {scheme.ageMin ? `${scheme.ageMin} yrs` : 'No min'} {scheme.ageMax ? `to ${scheme.ageMax} yrs` : '+'}
              </span>
            </div>

            <div className="bg-secondary/40 p-3 rounded-xl border border-border">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">Annual Income Limit</span>
              <span className="font-semibold text-foreground mt-0.5 block">
                {scheme.incomeMax ? `Up to ₹${scheme.incomeMax.toLocaleString('en-IN')}` : 'No ceiling / Category based'}
              </span>
            </div>

            <div className="bg-secondary/40 p-3 rounded-xl border border-border">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">Residence</span>
              <span className="font-semibold text-foreground mt-0.5 block">
                {scheme.residenceRequirement || 'Resident of Tamil Nadu'}
              </span>
            </div>
          </div>

          {/* Detailed Eligibility Checklist */}
          {scheme.eligibilityCriteria && scheme.eligibilityCriteria.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span>{isTamil ? 'முழுமையான தகுதி வரம்புகள்' : 'Detailed Eligibility Criteria'}</span>
              </h3>
              <div className="bg-success/10 rounded-xl p-4 border border-success/25 space-y-2">
                {scheme.eligibilityCriteria.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Required Documents Section with Quick Checklist Button */}
          {scheme.requiredDocuments && scheme.requiredDocuments.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-primary" />
                  <span>{isTamil ? 'தேவைப்படும் ஆவணங்கள்' : 'Required Documents & Proofs'}</span>
                </h3>
                {onOpenChecklist && (
                  <Button
                    variant="link"
                    size="xs"
                    onClick={() => {
                      onClose();
                      onOpenChecklist(scheme.titleEn);
                    }}
                  >
                    <span>{isTamil ? 'ஆவண சரிபார்ப்பு பட்டியல் திறக்க' : 'Open Document Checklist Generator'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-stretch">
                {scheme.requiredDocuments.map((doc, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-secondary/40 border border-border text-xs text-foreground">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[10px] shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-medium">{doc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Application Procedure & G.O. Reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs items-stretch">
            {scheme.applicationProcedure && (
              <div className="bg-secondary/40 p-4 rounded-xl border border-border space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase block">Application Procedure</span>
                <p className="text-foreground leading-relaxed">{scheme.applicationProcedure}</p>
              </div>
            )}

            <div className="bg-secondary/40 p-4 rounded-xl border border-border space-y-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">Official References & Support</span>
              {scheme.governmentOrder && (
                <div className="text-foreground">
                  <strong>G.O. Reference: </strong>
                  {scheme.governmentOrder}
                </div>
              )}
              {scheme.helplineNumber && (
                <div className="flex items-center gap-1.5 text-primary font-bold">
                  <Phone className="w-3.5 h-3.5" />
                  <span>Helpline: {scheme.helplineNumber}</span>
                </div>
              )}
              {scheme.lastVerifiedDate && (
                <div className="text-[10px] text-muted-foreground">
                  Last verified by GovAI Nexus: {scheme.lastVerifiedDate}
                </div>
              )}
            </div>
          </div>

          {/* FAQs Accordion/List if present */}
          {scheme.faqs && scheme.faqs.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-info" />
                <span>Frequently Asked Questions</span>
              </h3>
              <div className="space-y-2">
                {scheme.faqs.map((f, i) => (
                  <div key={i} className="bg-secondary/40 p-3 rounded-xl border border-border space-y-1">
                    <p className="font-bold text-foreground text-xs">{f.q}</p>
                    <p className="text-xs text-muted-foreground">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Footer Actions */}
        <div className="px-6 py-4 bg-secondary/40 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {scheme.officialInfoUrl && (
              <a
                href={scheme.officialInfoUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary underline flex items-center gap-1 text-[11px]"
              >
                <span>Department Portal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {scheme.officialApplyUrl && (
              <Button asChild variant="outline" className="flex-1 sm:flex-initial">
                <a href={scheme.officialApplyUrl} target="_blank" rel="noreferrer">
                  <span>Official Govt Portal</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </Button>
            )}

            <Button
              variant="gradient"
              className="flex-1 sm:flex-initial"
              onClick={() => {
                onClose();
                onApply(scheme);
              }}
            >
              <Sparkles className="size-3.5" />
              <span>{isTamil ? 'இப்போதே விண்ணப்பிக்கவும் (Apply Here)' : 'Apply Here (GovAI Unified)'}</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
