import React, { useState } from 'react';
import {
  FileText, Search, Sparkles, ArrowRight, Clock, Building2
} from 'lucide-react';
import { MASTER_DOCUMENTS } from '../../data/govDirectoryData';
import { GovDocument } from '../../types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface DocumentsDirectoryPageProps {
  language: 'en' | 'ta';
  onOpenChecklist: (docTitle: string) => void;
  onApplyDoc: (doc: GovDocument) => void;
  onOpenAI: () => void;
}

export const DocumentsDirectoryPage: React.FC<DocumentsDirectoryPageProps> = ({
  language,
  onOpenChecklist,
  onApplyDoc,
  onOpenAI
}) => {
  const isTamil = language === 'ta';
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    'All',
    'Identity Documents',
    'Address & Residence Proof',
    'Revenue & Community Certificates',
    'Birth, Marriage & Family',
    'Educational Documents',
    'Land, Property & Agricultural Records',
    'Financial & Banking Documents',
    'Healthcare & Medical Records',
    'Employment & Skill Certificates',
    'Transport Documents'
  ];

  const filteredDocs = MASTER_DOCUMENTS.filter(d => {
    const matchesCat = selectedCategory === 'All' || d.category === selectedCategory;
    const matchesSearch = !searchQuery ||
      d.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.titleTa.includes(searchQuery) ||
      d.descEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.issuingAuthority.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-8 space-y-8">
      {/* Hero Banner */}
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
            {isTamil ? 'அரசு ஆவணங்கள் & சான்றிதழ்கள் பட்டியல்' : 'Government Certificates & Documents Directory'}
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isTamil ? 'அதிகாரப்பூர்வ ஆவணங்கள் & சான்றிதழ்கள்' : 'Certificates, Records & Vital Documents'}
          </h1>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            {isTamil
              ? 'சாதிச் சான்றிதழ், வருமானச் சான்றிதழ், பட்டா சிட்டா, பிறப்புச் சான்றிதழ் மற்றும் ஓட்டுநர் உரிமம் உள்ளிட்ட 10 பிரிவுகளின் கீழ் அனைத்து ஆவணங்களையும் அறியலாம்.'
              : 'Complete directory of 10 essential document categories with verified issuing authorities, statutory SLAs, requirements, and direct application links.'}
          </p>
        </div>

        <Button
          variant="accent"
          size="lg"
          onClick={onOpenAI}
          className="relative shrink-0 text-xs shadow-[var(--shadow-md)]"
        >
          <Sparkles className="size-4" />
          <span>{isTamil ? 'AI ஆவண வழிகாட்டி' : 'Ask AI Document Advisor'}</span>
        </Button>
      </header>

      {/* Filter and Search Bar */}
      <Card variant="default" className="p-4 sm:p-6 space-y-4 animate-fade-up">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder={isTamil ? 'சான்றிதழ் பெயர், துறை அல்லது நோக்கம் மூலம் தேடவும்...' : 'Search by certificate title, authority, or keyword (e.g. Community, Patta, Birth)...'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 text-xs sm:text-sm rounded-xl"
              aria-label={isTamil ? 'ஆவணங்களைத் தேடு' : 'Search documents'}
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
            <span className="font-bold text-foreground tabular-nums">{filteredDocs.length}</span> documents listed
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

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {filteredDocs.map((doc, i) => (
          <Card
            key={doc.id}
            variant="default"
            interactive
            className="group relative overflow-hidden h-full flex flex-col animate-fade-up"
            style={{ animationDelay: `${Math.min(i * 40, 320)}ms` }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,var(--primary),var(--accent))] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            <CardContent className="p-5 flex flex-col justify-between gap-4 flex-1">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="secondary">{doc.category}</Badge>
                  <Badge variant="success" className="shrink-0">
                    <Clock className="size-3" />
                    SLA: {doc.slaDays} Days
                  </Badge>
                </div>

                <div>
                  <h3 className="font-heading font-extrabold text-base text-foreground group-hover:text-primary transition-colors">
                    {isTamil ? doc.titleTa : doc.titleEn}
                  </h3>
                  {isTamil && (
                    <p className="text-[11px] text-muted-foreground font-medium">{doc.titleEn}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Building2 className="size-3.5 shrink-0" />
                  <span className="truncate">{doc.issuingAuthority}</span>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                  {isTamil ? doc.descTa : doc.descEn}
                </p>

                {/* Accepted Proofs Tags */}
                {doc.acceptedProofFor && doc.acceptedProofFor.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                      Valid Proof For:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {doc.acceptedProofFor.slice(0, 3).map((proof, idx) => (
                        <Badge key={idx} variant="outline" className="font-medium">
                          {proof}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Validity & Fee */}
                <div className="pt-2 border-t border-border grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-muted-foreground block text-[9px] uppercase font-bold tracking-wider">Validity:</span>
                    <span className="font-semibold text-foreground truncate block">{doc.validityPeriod}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[9px] uppercase font-bold tracking-wider">Govt Fee:</span>
                    <span className="font-bold text-success block truncate tabular-nums">
                      {typeof doc.fee === 'number' ? `₹${doc.fee}` : doc.fee}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-border flex items-center justify-between gap-2 mt-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenChecklist(doc.titleEn)}
                  className="flex-1 text-[11px]"
                >
                  <FileText className="size-3.5 text-primary" />
                  <span>Checklist</span>
                </Button>

                <Button
                  variant="gradient"
                  size="sm"
                  onClick={() => onApplyDoc(doc)}
                  className="flex-1 text-[11px]"
                >
                  <span>Apply</span>
                  <ArrowRight className="size-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDocs.length === 0 && (
        <Card variant="default" className="p-12 text-center space-y-3 animate-fade-up">
          <FileText className="size-12 text-muted-foreground/40 mx-auto" />
          <h3 className="font-heading font-bold text-base text-foreground">No documents match your query</h3>
          <p className="text-xs text-muted-foreground">Try adjusting your category filter or search keywords.</p>
          <div className="flex justify-center pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
            >
              Reset Filters
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
