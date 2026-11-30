import React, { useState } from 'react';
import {
  Search, Filter, CheckCircle2, ArrowRight, X
} from 'lucide-react';
import { TN_SERVICES } from '../../data/mockData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface ServicesPageProps {
  language: 'en' | 'ta';
  onApplyService: (serviceName: string) => void;
  onOpenAI: () => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ language, onApplyService, onOpenAI }) => {
  const isTamil = language === 'ta';
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedServiceDetail, setSelectedServiceDetail] = useState<any | null>(null);

  const categories = [
    'All',
    'Certificates & Records',
    'Citizen Welfare',
    'Land & Property',
    'Licenses & Permits',
    'Business & Industry',
    'Agriculture & Rural'
  ];

  const filteredServices = TN_SERVICES.filter(service => {
    const matchesCat = selectedCategory === 'All' || service.category === selectedCategory;
    const matchesSearch = !searchQuery ||
      service.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.titleTa.includes(searchQuery) ||
      service.descEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.department.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-8 space-y-8">
      {/* Header Banner */}
      <header className="space-y-3 animate-fade-up">
        <Badge variant="secondary" className="uppercase tracking-wider">
          {isTamil ? 'அரசு சேவைகள் கையேடு' : 'Service Directory'}
        </Badge>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          {isTamil ? 'அரசு சேவைகள் ' : 'Government Services '}
          <span className="text-gradient">{isTamil ? 'பட்டியல்' : 'Catalog'}</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
          {isTamil
            ? 'அனைத்து அரசுத் துறைகளின் சேவைகள், தகுதி வரம்புகள், தேவையான ஆவணங்கள் மற்றும் கட்டண விவரங்களை அறிந்து உடனடியாக விண்ணப்பியுங்கள்.'
            : 'Access official service specifications, statutory SLA timelines, required documentation, and direct online application procedures.'}
        </p>
      </header>

      {/* Search and Filters Bar */}
      <Card variant="glass" className="glass-sheen p-4 sm:p-6 space-y-4 animate-fade-up">
        <div className="relative">
          <Search className="size-5 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isTamil ? 'சேவைகள் அல்லது துறைகளைத் தேடுங்கள்...' : 'Search across 500+ services by name, department, or keyword...'}
            className="h-12 pl-12 pr-4 rounded-xl text-sm"
            aria-label={isTamil ? 'சேவைகளைத் தேடு' : 'Search services'}
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-muted-foreground font-semibold mr-1 flex items-center gap-1">
            <Filter className="size-3.5" />
            <span>Category:</span>
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={cn(
                'px-3 py-1.5 rounded-lg font-semibold transition-all duration-200 outline-none',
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

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {filteredServices.map((service, i) => (
          <Card
            key={service.id}
            variant="default"
            interactive
            className="group relative overflow-hidden h-full flex flex-col animate-fade-up"
            style={{ animationDelay: `${Math.min(i * 45, 360)}ms` }}
          >
            {/* accent top-edge */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,var(--primary),var(--accent))] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            <CardContent className="p-6 flex flex-col justify-between gap-4 flex-1">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="secondary" className="uppercase tracking-wider">
                    {service.department}
                  </Badge>
                  <span className="text-[10px] font-semibold text-muted-foreground shrink-0 pt-1">
                    {service.category}
                  </span>
                </div>

                <h3 className="font-heading font-bold text-base text-foreground transition-colors group-hover:text-primary">
                  {isTamil ? service.titleTa : service.titleEn}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {isTamil ? service.descTa : service.descEn}
                </p>
              </div>

              <div className="pt-3 border-t border-border space-y-3 mt-auto">
                <div className="grid grid-cols-2 gap-2 text-xs bg-secondary/50 p-2.5 rounded-xl">
                  <div>
                    <span className="text-[10px] text-muted-foreground block font-medium">Statutory SLA</span>
                    <span className="font-bold text-foreground tabular-nums">{service.slaDays} Working Days</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block font-medium">Govt Fee</span>
                    <span className="font-bold text-success tabular-nums">
                      {service.fee === 0 ? 'Free' : `₹ ${service.fee}`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedServiceDetail(service)}
                    className="flex-1"
                  >
                    View Details
                  </Button>
                  <Button
                    variant="gradient"
                    size="sm"
                    onClick={() => onApplyService(service.titleEn)}
                    className="flex-1"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="size-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Service Details Modal */}
      {selectedServiceDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={selectedServiceDetail.titleEn}
        >
          <div
            className="absolute inset-0 bg-[oklch(0.14_0.04_280/0.62)] backdrop-blur-md"
            onClick={() => setSelectedServiceDetail(null)}
            aria-hidden="true"
          />
          <Card
            variant="elevated"
            className="relative max-w-xl w-full max-h-[92vh] overflow-y-auto rounded-2xl p-6 sm:p-8 space-y-6 animate-scale-in"
          >
            <div className="flex justify-between items-start gap-3">
              <div className="min-w-0">
                <span className="text-xs font-bold text-primary uppercase tracking-wider">
                  {selectedServiceDetail.department}
                </span>
                <h2 className="font-heading text-xl font-extrabold text-foreground mt-1">
                  {isTamil ? selectedServiceDetail.titleTa : selectedServiceDetail.titleEn}
                </h2>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSelectedServiceDetail(null)}
                aria-label={isTamil ? 'மூடு' : 'Close'}
                className="shrink-0 rounded-full"
              >
                <X className="size-4" />
              </Button>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {isTamil ? selectedServiceDetail.descTa : selectedServiceDetail.descEn}
            </p>

            <div className="space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-foreground">
                Mandatory Proof Documents:
              </h3>
              <ul className="space-y-1.5 text-xs text-foreground">
                {selectedServiceDetail.documents?.map((doc: string, i: number) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-success shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl border border-primary/20 bg-primary/8 flex items-center justify-between text-xs">
              <div>
                <span className="block text-[10px] text-primary font-bold uppercase tracking-wider">Processing SLA</span>
                <span className="font-extrabold text-base text-foreground tabular-nums">
                  {selectedServiceDetail.slaDays} Days
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-primary font-bold uppercase tracking-wider">Official Fee</span>
                <span className="font-extrabold text-base text-success tabular-nums">
                  {selectedServiceDetail.fee === 0 ? 'Free of Cost' : `₹ ${selectedServiceDetail.fee}`}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch gap-3 pt-2">
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  setSelectedServiceDetail(null);
                  onOpenAI();
                }}
                className="flex-1 text-xs"
              >
                Ask AI Assistant
              </Button>
              <Button
                variant="gradient"
                size="lg"
                onClick={() => {
                  const title = selectedServiceDetail.titleEn;
                  setSelectedServiceDetail(null);
                  onApplyService(title);
                }}
                className="flex-1 text-xs"
              >
                Proceed to Apply
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
