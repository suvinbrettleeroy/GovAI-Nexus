import React, { useState } from 'react';
import {
  Award, ArrowRight, Sparkles,
  Search, HelpCircle, Landmark
} from 'lucide-react';
import { TN_SCHEMES } from '../../data/mockData';
import { GovScheme } from '../../types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface SchemesPageProps {
  language: 'en' | 'ta';
  onEnrollScheme: (schemeName: string) => void;
  onSelectScheme?: (scheme: GovScheme) => void;
  onOpenAI: () => void;
}

export const SchemesPage: React.FC<SchemesPageProps> = ({
  language,
  onEnrollScheme,
  onSelectScheme,
  onOpenAI
}) => {
  const isTamil = language === 'ta';
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedClassification, setSelectedClassification] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showEligibilityQuiz, setShowEligibilityQuiz] = useState<boolean>(false);

  const categories = [
    'All',
    'Women Empowerment & Family Welfare',
    'Students & Higher Education',
    'Farmers & Agriculture',
    'Senior Citizens, Widows & Social Security',
    'Healthcare & Nutrition',
    'Housing & Rural Development',
    'Employment, Entrepreneurship & Skills',
    'Differently Abled Welfare',
    'Other Citizen Welfare Schemes'
  ];

  const quickFilters = [
    { emoji: '👩', cat: 'Women Empowerment & Family Welfare', label: 'Women & Family (KMUT, Vidiyal Payanam, CM Girl Child)' },
    { emoji: '🎓', cat: 'Students & Higher Education', label: 'Students & Youth (Pudhumai Penn, Tamil Pudhalvan, Naan Mudhalvan)' },
    { emoji: '🌾', cat: 'Farmers & Agriculture', label: 'Farmers & Agri (Uzhavar Pathukapu, Micro Irrigation, PM-KISAN)' },
    { emoji: '🏥', cat: 'Healthcare & Nutrition', label: 'Healthcare (CMCHIS, Makkalai Thedi Maruthuvam, Innuyir Kappom)' },
    { emoji: '👴', cat: 'Senior Citizens, Widows & Social Security', label: 'Senior Citizens & Social Security (OAP, Destitute Widow Pension)' },
  ];

  const filteredSchemes = TN_SCHEMES.filter(s => {
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesClass = selectedClassification === 'All' ||
      (selectedClassification === 'State' && s.classification?.includes('State')) ||
      (selectedClassification === 'Central' && s.classification?.includes('Central'));

    const matchesSearch = !searchQuery ||
      s.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.titleTa && s.titleTa.includes(searchQuery)) ||
      (s.benefitEn && s.benefitEn.toLowerCase().includes(searchQuery.toLowerCase())) ||
      s.department.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCat && matchesClass && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-8 space-y-8">
      {/* Header Banner */}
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
            {isTamil ? 'தமிழ்நாடு சமூக நலத் திட்டங்கள் (9 பிரிவுகள்)' : '9 Master Welfare Scheme Categories'}
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isTamil ? 'அரசு நலத்திட்டங்கள் & பயன்கள்' : 'Schemes & Citizen Welfare Directory'}
          </h1>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            {isTamil
              ? 'கலைஞர் மகளிர் உரிமைத் தொகை, விடியல் பயணம், புதுமைப் பெண், தமிழ்ப் புதல்வன், உழவர் பாதுகாப்பு, முதலமைச்சரின் விரிவான மருத்துவக் காப்பீடு (CMCHIS) மற்றும் அனைத்து அரசு நலத்திட்டங்கள்.'
              : 'Verified directory of Tamil Nadu State and Central Government flagship welfare schemes with real application gateways, eligibility rules, and DBT financial benefits.'}
          </p>
        </div>

        <Button
          variant="accent"
          size="lg"
          onClick={() => setShowEligibilityQuiz(!showEligibilityQuiz)}
          aria-expanded={showEligibilityQuiz}
          className="relative shrink-0 text-xs shadow-[var(--shadow-md)]"
        >
          <Sparkles className="size-4" />
          <span>{isTamil ? 'விரைவு தகுதித் தேடல்' : 'Quick Eligibility Finder'}</span>
        </Button>
      </header>

      {/* Interactive Quick Eligibility Recommendation Bar */}
      {showEligibilityQuiz && (
        <Card variant="glass" className="glass-sheen p-6 space-y-4 animate-fade-up">
          <div className="flex justify-between items-center gap-3">
            <h2 className="font-heading font-bold text-base text-foreground flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <span>Demographic Scheme Quick Filters</span>
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setShowEligibilityQuiz(false)}>
              Close
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Click a demographic category below to view all corresponding state schemes:
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            {quickFilters.map((q) => (
              <button
                key={q.cat}
                onClick={() => setSelectedCategory(q.cat)}
                className={cn(
                  'px-3.5 py-2 rounded-xl border border-border bg-card text-foreground font-semibold text-left',
                  'transition-all duration-200 hover:border-primary/45 hover:bg-secondary active:scale-95',
                  'focus-visible:ring-[3px] focus-visible:ring-ring/40 outline-none'
                )}
              >
                <span aria-hidden="true">{q.emoji}</span> {q.label}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Filter and Search Bar */}
      <Card variant="default" className="p-4 sm:p-6 space-y-4 animate-fade-up">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="size-5 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isTamil ? 'திட்டங்களைத் தேடுங்கள் (எ.கா. மகளிர் உரிமை, புதுமைப் பெண்)...' : 'Search schemes by title, financial grant, or department...'}
              className="h-12 pl-12 pr-4 rounded-xl text-sm"
              aria-label={isTamil ? 'திட்டங்களைத் தேடு' : 'Search schemes'}
            />
          </div>

          {/* Classification Toggle */}
          <div className="flex items-center gap-1 p-1 bg-secondary/70 rounded-xl shrink-0">
            {[
              { id: 'All', label: 'All Schemes' },
              { id: 'State', label: 'Tamil Nadu State' },
              { id: 'Central', label: 'Central Govt' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setSelectedClassification(f.id)}
                aria-pressed={selectedClassification === f.id}
                className={cn(
                  'px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 outline-none',
                  'focus-visible:ring-[3px] focus-visible:ring-ring/40 active:scale-95',
                  selectedClassification === f.id
                    ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* 9 Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={cn(
                'px-3 py-1.5 rounded-lg font-semibold text-xs whitespace-nowrap transition-all duration-200 shrink-0 outline-none',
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

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {filteredSchemes.map((scheme, i) => (
          <Card
            key={scheme.id}
            variant="default"
            interactive
            className="group relative overflow-hidden h-full flex flex-col animate-fade-up"
            style={{ animationDelay: `${Math.min(i * 45, 360)}ms` }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,var(--primary),var(--accent))] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            <CardContent className="p-6 sm:p-7 flex flex-col justify-between gap-5 flex-1">
              <div className="space-y-3">
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <Badge variant="secondary">{scheme.category}</Badge>
                  <Badge variant={scheme.classification?.includes('Central') ? 'warning' : 'success'}>
                    {scheme.classification?.includes('Central') ? 'Central Govt Scheme' : 'Tamil Nadu State Scheme'}
                  </Badge>
                </div>

                <div>
                  <h3
                    onClick={() => onSelectScheme && onSelectScheme(scheme)}
                    className="font-heading font-extrabold text-lg text-foreground group-hover:text-primary transition-colors cursor-pointer"
                  >
                    {isTamil && scheme.titleTa ? scheme.titleTa : scheme.titleEn}
                  </h3>
                  {isTamil && scheme.titleTa && (
                    <p className="text-xs text-muted-foreground font-medium">{scheme.titleEn}</p>
                  )}
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                    <Landmark className="size-3.5 shrink-0" />
                    <span className="truncate">{scheme.department}</span>
                  </p>
                </div>

                {/* Financial Benefit Highlight */}
                <div className="p-4 rounded-xl border border-primary/20 bg-[linear-gradient(120deg,color-mix(in_oklab,var(--primary)_10%,transparent),color-mix(in_oklab,var(--accent)_8%,transparent))] space-y-1">
                  <span className="text-[10px] uppercase font-bold text-primary block tracking-wider">
                    {scheme.financialAssistance ? 'Financial Benefit & Grant' : 'Direct Citizen Benefit'}
                  </span>
                  <p className="font-extrabold text-sm sm:text-base leading-snug text-foreground">
                    {scheme.financialAssistance || (isTamil ? scheme.benefitTa : scheme.benefitEn)}
                  </p>
                  {scheme.paymentFrequency && (
                    <span className="text-[11px] text-primary font-medium block">
                      Mode: {scheme.paymentFrequency}
                    </span>
                  )}
                </div>

                <div className="text-xs text-muted-foreground space-y-1 pt-1">
                  <span className="font-bold text-foreground block">Eligible Target Group:</span>
                  <p className="leading-relaxed line-clamp-2">
                    {scheme.targetGroup || 'Residents meeting income criteria'}
                  </p>
                </div>

                {scheme.governmentOrder && (
                  <div className="text-[11px] text-muted-foreground">
                    <span className="font-semibold text-foreground">G.O.:</span> {scheme.governmentOrder}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3 mt-auto">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onSelectScheme ? onSelectScheme(scheme) : onEnrollScheme(scheme.titleEn)}
                >
                  <HelpCircle className="size-3.5 text-primary" />
                  <span>Guidelines &amp; Eligibility</span>
                </Button>

                <Button
                  variant="gradient"
                  size="sm"
                  onClick={() => onEnrollScheme(scheme.titleEn)}
                >
                  <span>Apply Online</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSchemes.length === 0 && (
        <Card variant="default" className="p-12 text-center space-y-3 animate-fade-up">
          <Award className="size-12 text-muted-foreground/40 mx-auto" />
          <h3 className="font-heading font-bold text-base text-foreground">No schemes found</h3>
          <p className="text-xs text-muted-foreground">
            Try choosing a different category or clearing search filters.
          </p>
          <div className="flex justify-center pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setSelectedCategory('All'); setSelectedClassification('All'); setSearchQuery(''); }}
            >
              Reset Filters
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
