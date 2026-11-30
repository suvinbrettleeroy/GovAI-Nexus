import React, { useState } from 'react';
import {
  Search, ExternalLink, Sparkles, ArrowRight, RefreshCw
} from 'lucide-react';
import { MASTER_LICENCES } from '../../data/govDirectoryData';
import { GovLicence } from '../../types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface LicencesDirectoryPageProps {
  language: 'en' | 'ta';
  onApplyLicence: (licence: GovLicence) => void;
  onOpenAI: () => void;
}

export const LicencesDirectoryPage: React.FC<LicencesDirectoryPageProps> = ({
  language,
  onApplyLicence,
  onOpenAI
}) => {
  const isTamil = language === 'ta';
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    'All',
    'Business & Professional Licences',
    'Construction & Local Body Permits',
    'Transport & Vehicle Licences'
  ];

  const filteredLicences = MASTER_LICENCES.filter(lic => {
    const matchesCat = selectedCategory === 'All' || lic.category === selectedCategory;
    const matchesSearch = !searchQuery ||
      lic.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lic.titleTa.includes(searchQuery) ||
      lic.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lic.issuingAuthority.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-8 space-y-8">
      {/* Banner */}
      <header className="relative overflow-hidden rounded-2xl p-8 sm:p-10 text-white shadow-[var(--shadow-lg)] flex flex-col md:flex-row items-center justify-between gap-6 animate-fade-up">
        <div
          className="absolute inset-0 -z-10"
          style={{ background: 'linear-gradient(125deg, oklch(0.22 0.06 282) 0%, var(--primary) 62%, oklch(0.52 0.19 320) 100%)' }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 -z-10 bg-mesh opacity-55" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-accent/30 blur-3xl animate-aurora"
          aria-hidden="true"
        />

        <div className="relative space-y-3 max-w-2xl text-center md:text-left">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider border border-white/25 bg-white/12 px-3 py-1 rounded-full backdrop-blur-sm">
            {isTamil ? 'அரசு உரிமங்கள் & அனுமதிகள்' : 'Government Licences & Permits Directory'}
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isTamil ? 'வணிகம் & கட்டுமான உரிமங்கள்' : 'Business, Trade & Statutory Permits'}
          </h1>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            {isTamil
              ? 'வணிகத் தொழில் உரிமம், உணவுப் பாதுகாப்பு (FSSAI), உத்யம் குறுந்தொழில் மற்றும் கட்டிட திட்ட அனுமதி ஆகியவற்றை ஒற்றைச் சாளர முறையில் எளிதாக பெறுங்கள்.'
              : 'End-to-end directory of municipal trade licenses, FSSAI food business registration, MSME Udyam certificates, building approvals, and renewal timelines.'}
          </p>
        </div>

        <Button
          variant="accent"
          size="lg"
          onClick={onOpenAI}
          className="relative shrink-0 text-xs shadow-[var(--shadow-md)]"
        >
          <Sparkles className="size-4" />
          <span>{isTamil ? 'AI உரிம ஆலோசகர்' : 'Ask AI Licence Advisor'}</span>
        </Button>
      </header>

      {/* Filter and Search Bar */}
      <Card variant="default" className="p-4 sm:p-6 space-y-4 animate-fade-up">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder={isTamil ? 'உரிமத்தின் பெயர் அல்லது துறை மூலம் தேடவும்...' : 'Search by licence name (e.g. Trade License, FSSAI, Building Plan, MSME)...'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 text-xs sm:text-sm rounded-xl"
              aria-label={isTamil ? 'உரிமங்களைத் தேடு' : 'Search licences'}
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
            <span className="font-bold text-foreground tabular-nums">{filteredLicences.length}</span> licences listed
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 outline-none',
                'focus-visible:ring-[3px] focus-visible:ring-ring/40 active:scale-95',
                selectedCategory === cat
                  ? 'bg-primary text-primary-foreground shadow-glow'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/70 hover:text-foreground'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Licences Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {filteredLicences.map((lic, i) => (
          <Card
            key={lic.id}
            variant="default"
            interactive
            className="group relative overflow-hidden h-full flex flex-col animate-fade-up"
            style={{ animationDelay: `${Math.min(i * 45, 360)}ms` }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,var(--primary),var(--accent))] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            <CardContent className="p-6 flex flex-col justify-between gap-5 flex-1">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="secondary">{lic.category}</Badge>
                  <Badge variant="info" className="shrink-0">Validity: {lic.validityPeriod}</Badge>
                </div>

                <div>
                  <h3 className="font-heading font-extrabold text-lg text-foreground group-hover:text-primary transition-colors">
                    {isTamil ? lic.titleTa : lic.titleEn}
                  </h3>
                  {isTamil && (
                    <p className="text-xs text-muted-foreground font-medium">{lic.titleEn}</p>
                  )}
                  <p className="text-xs text-primary font-semibold mt-1">
                    {lic.issuingAuthority} · {lic.department}
                  </p>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {lic.purpose}
                </p>

                {/* Eligibility & Audience */}
                <div className="bg-secondary/50 rounded-xl p-4 border border-border space-y-2 text-xs">
                  <div>
                    <strong className="text-foreground">Target Audience: </strong>
                    <span className="text-muted-foreground">{lic.targetAudience}</span>
                  </div>
                  <div>
                    <strong className="text-foreground">Eligibility Norms: </strong>
                    <span className="text-muted-foreground">{lic.eligibility}</span>
                  </div>
                  <div>
                    <strong className="text-foreground">Application Fee: </strong>
                    <span className="text-success font-bold">{lic.applicationFee}</span>
                  </div>
                </div>

                {/* Renewal Process & Required Documents */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-foreground font-bold">
                    <RefreshCw className="size-3.5 text-primary" />
                    <span>Renewal Timeline &amp; Procedure:</span>
                  </div>
                  <p className="text-muted-foreground text-[11px] leading-relaxed pl-5">
                    {lic.renewalProcess}
                  </p>

                  <div className="pt-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                      Documents Needed:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {lic.requiredDocuments.map((doc, idx) => (
                        <Badge key={idx} variant="outline" className="font-medium">
                          {doc}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-border flex items-center justify-between gap-3 mt-auto">
                {lic.officialApplyUrl && (
                  <Button variant="outline" size="default" asChild>
                    <a href={lic.officialApplyUrl} target="_blank" rel="noreferrer" className="text-xs">
                      <span>Official Portal</span>
                      <ExternalLink className="size-3.5" />
                    </a>
                  </Button>
                )}

                <Button
                  variant="gradient"
                  size="default"
                  onClick={() => onApplyLicence(lic)}
                  className="flex-1 text-xs"
                >
                  <span>Apply Online</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
