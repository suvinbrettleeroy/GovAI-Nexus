import React, { useState } from 'react';
import {
  Download, Calendar, Search, Building2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface PublicInfoPageProps {
  language: 'en' | 'ta';
}

export const PublicInfoPage: React.FC<PublicInfoPageProps> = ({ language }) => {
  const isTamil = language === 'ta';
  const [activeTab, setActiveTab] = useState<'all' | 'gos' | 'notices' | 'policies' | 'press'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const documents = [
    {
      id: 'GO-2026-112',
      type: 'Government Order (G.O.)',
      typeTa: 'அரசாணை',
      category: 'gos',
      titleEn: 'G.O. (Ms) No. 112 - Revenue Citizen Services Standards 2026',
      titleTa: 'அரசாணை எண் 112 - வருவாய்த்துறை குடிமக்கள் சேவைத் தரநிலைகள் 2026',
      dept: 'Revenue & Disaster Management',
      date: '12 Jan 2026',
      fileSize: '1.4 MB PDF'
    },
    {
      id: 'GO-2026-49',
      type: 'Government Order (G.O.)',
      typeTa: 'அரசாணை',
      category: 'gos',
      titleEn: 'G.O. (Ms) No. 49 - Magalir Urimai Thogai Guidelines Revision',
      titleTa: 'அரசாணை எண் 49 - மகளிர் உரிமைத் தொகை வழிகாட்டு நெறிமுறைகள் திருத்தம்',
      dept: 'Social Welfare & Women Empowerment',
      date: '08 Jan 2026',
      fileSize: '2.1 MB PDF'
    },
    {
      id: 'POLICY-2025-04',
      type: 'State Policy Document',
      typeTa: 'கொள்கை ஆவணம்',
      category: 'policies',
      titleEn: 'Tamil Nadu Green Energy & Solar Rooftop Policy 2025-2030',
      titleTa: 'தமிழ்நாடு பசுமை ஆற்றல் & சூரிய கூரை மின் உற்பத்தி கொள்கை 2025-2030',
      dept: 'Energy Department',
      date: '18 Jan 2026',
      fileSize: '4.8 MB PDF'
    },
    {
      id: 'NOTICE-2026-03',
      type: 'Public Notice',
      typeTa: 'பொது அறிவிப்பு',
      category: 'notices',
      titleEn: 'Extension of Online Application Deadline for Uzhavar Pathukappu Thittam',
      titleTa: 'உழவர் பாதுகாப்புத் திட்ட விண்ணப்ப கால நீட்டிப்பு குறித்த அறிவிப்பு',
      dept: 'Agriculture & Farmers Welfare',
      date: '12 Jan 2026',
      fileSize: '820 KB PDF'
    },
    {
      id: 'PRESS-2026-09',
      type: 'Press Release',
      typeTa: 'செய்திக்குறிப்பு',
      category: 'press',
      titleEn: 'Statewide Launch of GovAI Nexus Mobile App across 38 Districts',
      titleTa: '38 மாவட்டங்களிலும் GovAI Nexus மொபைல் செயலி அதிகாரப்பூர்வ தொடக்கம்',
      dept: 'Information Technology & Digital Services',
      date: '15 Jan 2026',
      fileSize: '650 KB PDF'
    },
    {
      id: 'GO-2026-18',
      type: 'Government Order (G.O.)',
      typeTa: 'அரசாணை',
      category: 'gos',
      titleEn: 'G.O. (Ms) No. 18 - Tamil Nadu Digital Personal Data Protection Protocols',
      titleTa: 'அரசாணை எண் 18 - தமிழ்நாடு டிஜிட்டல் தனிநபர் தரவுப் பாதுகாப்பு நெறிமுறைகள்',
      dept: 'TNeGA / Law Department',
      date: '05 Jan 2026',
      fileSize: '3.2 MB PDF'
    }
  ];

  const filteredDocs = documents.filter(doc => {
    const matchesTab = activeTab === 'all' || doc.category === activeTab;
    const matchesSearch = !searchQuery || 
      doc.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.titleTa.includes(searchQuery) ||
      doc.dept.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-8 space-y-8">
      {/* Header */}
      <header className="space-y-3 animate-fade-up">
        <Badge variant="info" className="uppercase tracking-wider">
          {isTamil ? 'அரசு ஆவணக் களஞ்சியம்' : 'Official Gazette Repository'}
        </Badge>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          {isTamil ? 'பொதுத் தகவல் & ' : 'Public Information & '}
          <span className="text-gradient">{isTamil ? 'அரசாணைகள்' : 'Official Gazettes'}</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
          {isTamil
            ? 'தமிழ்நாடு அரசின் அரசாணைகள், கொள்கை ஆவணங்கள், சுற்றறிக்கைகள், செய்திக்குறிப்புகள் மற்றும் பொது அறிவிப்புகளைப் பதிவிறக்குங்கள்.'
            : 'Access official Government Orders (G.O.s), legislative circulars, policy notifications, press briefings, and statutory gazettes.'}
        </p>
      </header>

      {/* Search and Tabs */}
      <Card variant="glass" className="glass-sheen p-4 sm:p-6 space-y-4 animate-fade-up">
        <div className="relative">
          <Search className="size-5 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isTamil ? 'அரசாணை எண், தலைப்பு அல்லது துறையைத் தேடுங்கள்...' : 'Search G.O. number, title, policy topic, or department...'}
            className="h-12 pl-12 pr-4 rounded-xl text-sm"
            aria-label={isTamil ? 'ஆவணங்களைத் தேடு' : 'Search documents'}
          />
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          {[
            { id: 'all', label: 'All Documents' },
            { id: 'gos', label: 'Government Orders (G.O.s)' },
            { id: 'policies', label: 'Policies & Frameworks' },
            { id: 'notices', label: 'Public Notices' },
            { id: 'press', label: 'Press Releases' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              aria-pressed={activeTab === tab.id}
              className={cn(
                'px-3.5 py-1.5 rounded-lg font-semibold transition-all duration-200 outline-none',
                'focus-visible:ring-[3px] focus-visible:ring-ring/40 active:scale-95',
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground shadow-glow'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/70 hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Document Records List */}
      <Card variant="default" className="rounded-2xl divide-y divide-border overflow-hidden p-0 animate-fade-up">
        {filteredDocs.map((doc) => (
          <div
            key={doc.id}
            className="group p-6 transition-colors hover:bg-secondary/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="font-mono">{doc.id}</Badge>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  {isTamil ? doc.typeTa : doc.type}
                </span>
              </div>

              <h3 className="font-heading font-bold text-base text-foreground transition-colors group-hover:text-primary">
                {isTamil ? doc.titleTa : doc.titleEn}
              </h3>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Building2 className="size-3.5" />
                  <span>{doc.dept}</span>
                </span>
                <span aria-hidden="true">•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="size-3.5" />
                  <span>{doc.date}</span>
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="default"
              className="self-start sm:self-auto shrink-0 text-xs"
              onClick={() => {
                const content = `Government of Tamil Nadu\nOfficial Document\n${'='.repeat(50)}\n\nReference: ${doc.id}\nType: ${doc.type}\nTitle: ${doc.titleEn}\nDepartment: ${doc.dept}\nDate: ${doc.date}\nFile Size: ${doc.fileSize}\n\n${'='.repeat(50)}\n\nThis document is available for download from the GovAI Nexus Public Information Portal.\nFor the official signed copy, visit https://www.tn.gov.in/go\n`;
                const blob = new Blob([content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${doc.id}_${doc.titleEn.replace(/\s+/g, '_').substring(0, 60)}.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              <Download className="size-4" />
              <span>Download PDF ({doc.fileSize})</span>
            </Button>
          </div>
        ))}
      </Card>
    </div>
  );
};
