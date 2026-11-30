import React, { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface TransparencyPageProps {
  language: 'en' | 'ta';
}

export const TransparencyPage: React.FC<TransparencyPageProps> = ({ language }) => {
  const isTamil = language === 'ta';
  const [activeTab, setActiveTab] = useState<'datasets' | 'budgets' | 'performance' | 'projects'>('budgets');

  const capitalProjects = [
    { title: 'Chennai Metro Rail Phase II Expansion', budget: '₹ 63,246 Cr', progress: 68, status: 'On Track', dept: 'Special Initiatives' },
    { title: 'Tamil Nadu Smart e-Sevai Cloud Infrastructure', budget: '₹ 840 Cr', progress: 92, status: 'Completed', dept: 'IT & Digital Services' },
    { title: 'Cauvery-Vaigai-Gundar River Linkage Project', budget: '₹ 14,400 Cr', progress: 54, status: 'Active', dept: 'Water Resources' },
    { title: 'Chief Minister Rural Road Connectivity Mission', budget: '₹ 4,000 Cr', progress: 85, status: 'On Track', dept: 'Rural Development' }
  ];

  const departmentPerformance = [
    { dept: 'Revenue & Disaster Management', volume: '14.2 Lakh', slaCompliance: '94.8%', avgDays: 4.1 },
    { dept: 'Social Welfare & Women Empowerment', volume: '22.8 Lakh', slaCompliance: '97.2%', avgDays: 3.2 },
    { dept: 'Commercial Taxes & Registration', volume: '8.4 Lakh', slaCompliance: '91.6%', avgDays: 2.8 },
    { dept: 'Agriculture & Farmers Welfare', volume: '11.5 Lakh', slaCompliance: '93.4%', avgDays: 5.0 },
    { dept: 'School & Higher Education', volume: '16.9 Lakh', slaCompliance: '98.1%', avgDays: 2.1 }
  ];

  const publicDatasets = [
    { name: 'Tamil Nadu Administrative District Boundary & Taluk Geospatial Layers', format: 'GeoJSON / CSV', size: '14.2 MB', records: '38 Districts' },
    { name: 'Monthly Welfare Scheme Disbursement Summary 2024-2026', format: 'CSV / JSON', size: '28.6 MB', records: '1.2 Cr Rows' },
    { name: 'State Government Service Delivery & SLA Turnaround Telemetry', format: 'CSV / API', size: '52.1 MB', records: '4.8 Cr Records' }
  ];

  const headlineMetrics = [
    {
      label: 'Statewide Capital Works Budget',
      tag: 'FY 2025-26',
      tagTone: 'text-success',
      value: '₹ 82,486 Cr',
      valueTone: 'text-foreground',
      pct: 74,
      bar: 'bg-[linear-gradient(90deg,var(--success),var(--chart-2))]',
      left: 'Disbursed: ₹ 61,040 Cr',
      right: '74% Utilized',
      rightTone: 'text-success',
    },
    {
      label: 'Citizen Service SLA Compliance',
      tag: 'State Target: 90%',
      tagTone: 'text-primary',
      value: '95.4%',
      valueTone: 'text-primary',
      pct: 95.4,
      bar: 'bg-primary',
      left: 'Processed: 73.8 Lakh apps',
      right: '+5.4% vs SLA',
      rightTone: 'text-primary',
    },
    {
      label: 'Direct Benefit Transfer (DBT)',
      tag: '100% Aadhaar-Linked',
      tagTone: 'text-info',
      value: '₹ 24,190 Cr',
      valueTone: 'text-info',
      pct: 100,
      bar: 'bg-info',
      left: 'Direct to Bank Account',
      right: 'Zero Leakage',
      rightTone: 'text-info',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-8 space-y-8">
      {/* Header */}
      <header className="space-y-3 animate-fade-up">
        <Badge variant="success" className="uppercase tracking-wider">
          {isTamil ? 'திறந்த ஆளுகை & வெளிப்படைத்தன்மை' : 'Open Governance & Public Auditing'}
        </Badge>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          {isTamil ? 'வெளிப்படைத்தன்மை & ' : 'State Transparency & '}
          <span className="text-gradient">{isTamil ? 'திறந்த தரவு தளம்' : 'Open Data Portal'}</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
          {isTamil
            ? 'அரசு நிதி ஒதுக்கீடுகள், திட்ட முன்னேற்றங்கள், துறை செயல்திறன் தரவரிசை மற்றும் பொதுத் தரவுத் தொகுப்புகளை நிகழ்நேரத்தில் பார்வையிடுங்கள்.'
            : 'Access real-time public expenditure audits, capital infrastructure milestones, department SLA league tables, and downloadable open datasets.'}
        </p>
      </header>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {headlineMetrics.map((m, i) => (
          <Card
            key={m.label}
            variant="glass"
            className="glass-sheen p-6 space-y-2 h-full animate-fade-up"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <div className="flex justify-between items-center gap-2 text-xs text-muted-foreground font-medium">
              <span>{m.label}</span>
              <span className={cn('font-bold shrink-0', m.tagTone)}>{m.tag}</span>
            </div>
            <div className={cn('font-heading text-3xl font-extrabold tabular-nums', m.valueTone)}>{m.value}</div>
            <div
              className="w-full bg-secondary h-2.5 rounded-full overflow-hidden mt-3"
              role="progressbar"
              aria-valuenow={m.pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={m.label}
            >
              <div className={cn('h-full rounded-full transition-[width] duration-700', m.bar)} style={{ width: `${m.pct}%` }} />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground pt-1">
              <span>{m.left}</span>
              <span className={cn('font-bold', m.rightTone)}>{m.right}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3 text-xs">
        {[
          { id: 'budgets', label: 'Expenditures & Capital Budgets' },
          { id: 'projects', label: 'Major State Projects Tracking' },
          { id: 'performance', label: 'Department SLA League Table' },
          { id: 'datasets', label: 'Open Data Repositories' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            aria-pressed={activeTab === tab.id}
            className={cn(
              'px-4 py-2 rounded-xl font-semibold transition-all duration-200 outline-none',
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

      {/* Tab 1: Major Projects */}
      {activeTab === 'projects' && (
        <div className="space-y-4 animate-fade-in">
          <Card variant="default" className="rounded-2xl divide-y divide-border overflow-hidden p-0">
            {capitalProjects.map((proj, i) => (
              <div key={i} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-xl">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{proj.dept}</span>
                  <h3 className="font-heading font-bold text-base text-foreground">{proj.title}</h3>
                  <div className="text-xs text-muted-foreground">
                    Total Sanctioned Outlay: <strong className="text-foreground">{proj.budget}</strong>
                  </div>
                </div>

                <div className="w-full md:w-64 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-muted-foreground">Physical Milestone</span>
                    <span className="font-bold text-success tabular-nums">{proj.progress}%</span>
                  </div>
                  <div
                    className="w-full bg-secondary h-2.5 rounded-full overflow-hidden"
                    role="progressbar"
                    aria-valuenow={proj.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${proj.title} progress`}
                  >
                    <div className="bg-success h-full rounded-full transition-[width] duration-700" style={{ width: `${proj.progress}%` }} />
                  </div>
                  <Badge variant="success">{proj.status}</Badge>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* Tab 2: Budgets & Expenditures */}
      {activeTab === 'budgets' && (
        <Card variant="default" className="p-6 space-y-4 animate-fade-in">
          <h2 className="font-heading font-bold text-base text-foreground">
            Tamil Nadu State Sector Allocations (2025-26)
          </h2>
          <p className="text-xs text-muted-foreground">
            Audited public budget expenditures published under the Open State Fiscal Framework:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 items-stretch">
            {[
              { sector: 'School & Higher Education', alloc: '₹ 44,042 Cr', share: '17.2%' },
              { sector: 'Health & Family Welfare', alloc: '₹ 20,181 Cr', share: '7.9%' },
              { sector: 'Agriculture & Allied Sectors', alloc: '₹ 42,281 Cr', share: '16.5%' },
              { sector: 'Social Welfare & Women', alloc: '₹ 18,940 Cr', share: '7.4%' }
            ].map((sec, i) => (
              <div
                key={i}
                className="p-4 rounded-xl bg-secondary/50 border border-border space-y-1.5 h-full flex flex-col elevate"
              >
                <span className="text-xs text-muted-foreground font-medium block">{sec.sector}</span>
                <span className="font-heading text-xl font-extrabold text-foreground block tabular-nums">{sec.alloc}</span>
                <Badge variant="secondary" className="mt-auto w-fit">{sec.share} of Total Budget</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 3: Performance League Table */}
      {activeTab === 'performance' && (
        <Card variant="default" className="rounded-2xl overflow-x-auto p-0 animate-fade-in">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Department SLA league table</caption>
            <thead className="bg-secondary/60 border-b border-border text-muted-foreground uppercase tracking-wider font-semibold">
              <tr>
                <th scope="col" className="py-3 px-6">Department Name</th>
                <th scope="col" className="py-3 px-6">Applications Processed</th>
                <th scope="col" className="py-3 px-6">SLA Compliance Rate</th>
                <th scope="col" className="py-3 px-6">Average Processing Time</th>
                <th scope="col" className="py-3 px-6">Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-foreground">
              {departmentPerformance.map((dept, i) => (
                <tr key={i} className="transition-colors hover:bg-secondary/40">
                  <td className="py-3.5 px-6 font-bold text-foreground">{dept.dept}</td>
                  <td className="py-3.5 px-6 font-medium tabular-nums">{dept.volume}</td>
                  <td className="py-3.5 px-6 font-bold text-success tabular-nums">{dept.slaCompliance}</td>
                  <td className="py-3.5 px-6 tabular-nums">{dept.avgDays} Days</td>
                  <td className="py-3.5 px-6">
                    <span className="size-6 rounded-full bg-primary/12 text-primary font-bold text-xs flex items-center justify-center tabular-nums">
                      #{i + 1}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Tab 4: Open Datasets */}
      {activeTab === 'datasets' && (
        <div className="space-y-4 animate-fade-in">
          <Card variant="default" className="rounded-2xl divide-y divide-border overflow-hidden p-0">
            {publicDatasets.map((data, i) => (
              <div key={i} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="size-4 text-success" />
                    <Badge variant="success">{data.format}</Badge>
                    <span className="text-xs text-muted-foreground">• {data.size}</span>
                  </div>
                  <h3 className="font-heading font-bold text-sm text-foreground">{data.name}</h3>
                  <p className="text-xs text-muted-foreground">Records count: {data.records}</p>
                </div>

                <Button
                  variant="outline"
                  size="default"
                  className="self-start sm:self-auto shrink-0 text-xs"
                  onClick={() => {
                    const csv = `GovAI Nexus Open Data Export\n\nDataset: ${data.name}\nFormat: ${data.format}\nSize: ${data.size}\nRecords: ${data.records}\n\nThis is a sample open data export from the Tamil Nadu Transparency Portal.\nFull datasets are available at data.tn.gov.in\n`;
                    const blob = new Blob([csv], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${data.name.replace(/\s+/g, '_')}_export.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download className="size-4" />
                  <span>Download Open Data</span>
                </Button>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};
