import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { 
  Building2, User, MapPin, Briefcase, Users, Calendar, 
  FileText, Hourglass, RefreshCw, CheckCircle2, XCircle, Clock, 
  Award, TrendingUp, BarChart2, PieChart, ShieldAlert, AlertTriangle, 
  ChevronRight, ExternalLink, ArrowRight, Bell, Sparkles, MessageSquare, 
  HelpCircle, Check, Filter, Layers, Share2, Megaphone, Gauge, FileSpreadsheet
} from 'lucide-react';
import { OfficerPage } from '../../types';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';
import officerImg from '../../assets/images/officer_ias_portrait_1793721647657.jpg';

interface OfficerDashboardViewProps {
  isTamil: boolean;
  onNavigate: (page: OfficerPage) => void;
  onOpenAIAssistant: () => void;
  onQuickAction: (actionKey: string) => void;
}

export const OfficerDashboardView: React.FC<OfficerDashboardViewProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onQuickAction
}) => {
  const [trendRange, setTrendRange] = useState('Last 30 Days');
  const [liveKPIs, setLiveKPIs] = useState<Awaited<ReturnType<typeof apiService.getOfficerDashboard>>>(null);

  useEffect(() => {
    apiService.getOfficerDashboard().then(data => { if (data) setLiveKPIs(data); }).catch(() => {});
  }, []);

  // 8 Department KPI cards matching image_12cc6b00.png
  const kpis = [
    {
      title: isTamil ? 'மொத்த விண்ணப்பங்கள்' : 'Total Applications',
      count: liveKPIs ? liveKPIs.total_applications.toLocaleString() : '—',
      icon: <FileText className="w-5 h-5 text-primary" />,
      bgIcon: 'bg-primary/12',
      action: 'applications'
    },
    {
      title: isTamil ? 'நிலுவையில் உள்ளவை' : 'Pending',
      count: liveKPIs ? liveKPIs.pending.toLocaleString() : '—',
      icon: <Hourglass className="w-5 h-5 text-warning" />,
      bgIcon: 'bg-warning/12',
      action: 'applications'
    },
    {
      title: isTamil ? 'செயலாக்கத்தில் உள்ளவை' : 'Under Process',
      count: liveKPIs ? liveKPIs.under_review.toLocaleString() : '—',
      icon: <RefreshCw className="w-5 h-5 text-success" />,
      bgIcon: 'bg-success/12',
      action: 'applications'
    },
    {
      title: isTamil ? 'ஒப்புதல் பெற்றவை' : 'Approved',
      count: liveKPIs ? liveKPIs.approved.toLocaleString() : '—',
      icon: <CheckCircle2 className="w-5 h-5 text-info" />,
      bgIcon: 'bg-info/12',
      action: 'applications'
    },
    {
      title: isTamil ? 'நிராகரிக்கப்பட்டவை' : 'Rejected',
      count: liveKPIs ? liveKPIs.rejected.toLocaleString() : '—',
      icon: <XCircle className="w-5 h-5 text-destructive" />,
      bgIcon: 'bg-destructive/12',
      action: 'applications'
    },
    {
      title: isTamil ? 'தாமதமானது (SLA)' : 'Delayed (SLA)',
      count: liveKPIs ? liveKPIs.delayed_sla.toLocaleString() : '—',
      icon: <Clock className="w-5 h-5 text-primary" />,
      bgIcon: 'bg-primary/12',
      action: 'applications'
    },
    {
      title: isTamil ? 'செயலில் உள்ள ஊழியர்கள்' : 'Active Employees',
      count: liveKPIs ? liveKPIs.active_employees.toLocaleString() : '—',
      icon: <Users className="w-5 h-5 text-info" />,
      bgIcon: 'bg-info/12',
      action: 'employees'
    },
    {
      title: isTamil ? 'SLA இணக்கம்' : 'SLA Compliance',
      count: liveKPIs ? `${liveKPIs.sla_compliance_pct}%` : '—',
      icon: <Award className="w-5 h-5 text-warning" />,
      bgIcon: 'bg-warning/12',
      action: 'reports'
    }
  ];

  // Grouped Bar chart data for Application Processing Trend
  const trendBars = [
    { date: 'Oct 02', received: 140, processed: 180, approved: 120, rejected: 10 },
    { date: 'Oct 05', received: 190, processed: 230, approved: 140, rejected: 15 },
    { date: 'Oct 08', received: 210, processed: 260, approved: 150, rejected: 12 },
    { date: 'Oct 11', received: 240, processed: 280, approved: 160, rejected: 14 },
    { date: 'Oct 14', received: 220, processed: 270, approved: 155, rejected: 18 },
    { date: 'Oct 17', received: 250, processed: 290, approved: 165, rejected: 16 },
    { date: 'Oct 20', received: 230, processed: 275, approved: 160, rejected: 12 },
    { date: 'Oct 23', received: 260, processed: 310, approved: 175, rejected: 20 },
    { date: 'Oct 29', received: 280, processed: 350, approved: 190, rejected: 22 }
  ];

  // Service-wise Performance Table matching image_12cc6b00.png
  const servicePerformance = [
    { name: 'Income Certificate', received: '1,320', processed: '1,156', pending: '164', sla: '95.1%' },
    { name: 'Community Certificate', received: '1,083', processed: '982', pending: '101', sla: '93.7%' },
    { name: 'Nativity Certificate', received: '742', processed: '690', pending: '52', sla: '94.3%' },
    { name: 'Patta / Land Service', received: '676', processed: '598', pending: '78', sla: '91.8%' },
    { name: 'Smart Family Card', received: '522', processed: '481', pending: '41', sla: '96.2%' }
  ];

  // Recent Department Activities
  const recentActivities = [
    { time: '10:35 AM', activity: 'Application Approved', details: 'APP20261028934 – Income Certificate', by: 'JA. Meenakshi', icon: 'check' },
    { time: '10:02 AM', activity: 'Application Reassigned', details: 'APP20261028721 – To Uthiramerur Office', by: 'You', icon: 'reassign' },
    { time: '09:48 AM', activity: 'Document Verification Completed', details: 'APP20261028317 – Community Certificate', by: 'SA. Karthik', icon: 'verify' },
    { time: '09:20 AM', activity: 'SLA Alert Triggered', details: '28 applications exceeding 3 days', by: 'System', icon: 'alert' },
    { time: '08:55 AM', activity: 'Department Notice Published', details: 'G.O. Ms. No. 214 – Service Guideline Update', by: 'You', icon: 'notice' }
  ];

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. TOP ROW: WELCOME BANNER + FLOATING ASK GOVAI CARD                       */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Welcome Panorama Banner (Col 1-9) */}
        <div className="lg:col-span-9 relative rounded-3xl overflow-hidden shadow-sm border border-border bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#312E81] text-white p-6 flex flex-col justify-between min-h-[170px]">
          {/* Background Panorama Image Overlay */}
          <div className="absolute inset-0 opacity-30 mix-blend-overlay pointer-events-none">
            <img src={heroBgImg} alt="Tamil Nadu Heritage" className="w-full h-full object-cover object-center" />
          </div>

          <div className="relative z-10 flex items-start gap-4">
            {/* Officer Portrait */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-background/80 shadow-md shrink-0 bg-secondary">
              <img src={officerImg} alt="Dr. R. Vijayakumar, IAS" className="w-full h-full object-cover" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Welcome, Dr. R. Vijayakumar, IAS
              </h2>
              <p className="text-xs sm:text-sm text-primary-foreground/80 max-w-2xl font-medium leading-relaxed">
                Monitor department operations, supervise service delivery and make informed administrative decisions.
              </p>
            </div>
          </div>
        </div>

        {/* Ask GovAI (Officer) Card (Col 10-12) */}
        <div className="lg:col-span-3 bg-card rounded-3xl p-5 border border-primary/25 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/12 p-1 shrink-0 overflow-hidden border border-primary/25">
              <img src={botMascotImg} alt="Ask GovAI" className="w-full h-full object-cover" />
            </div>
            <div>
              <h3 className="font-extrabold text-foreground text-sm">Ask GovAI (Officer)</h3>
              <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                Get application insights, delay analysis, workload trends, policy guidance and more.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenAIAssistant}
            className="w-full mt-3 py-2 px-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary)] hover:from-purple-700 hover:to-purple-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <span>Ask a Question</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. DEPARTMENT INFORMATION STRIP (6 BADGES)                                */}
      {/* ========================================================================= */}
      <div className="bg-card rounded-2xl border border-border shadow-2xs p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 divide-y sm:divide-y-0 sm:divide-x divide-border/60 text-xs">
        <div className="flex items-center gap-2.5 px-3 py-1">
          <div className="w-8 h-8 rounded-xl bg-primary/8 text-primary flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground/70 block font-medium">Department</span>
            <span className="font-bold text-foreground">Revenue Department</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-3 py-1">
          <div className="w-8 h-8 rounded-xl bg-info/10 text-info flex items-center justify-center shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground/70 block font-medium">Designation</span>
            <span className="font-bold text-foreground">District Officer</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-3 py-1">
          <div className="w-8 h-8 rounded-xl bg-info/10 text-info flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground/70 block font-medium">Jurisdiction</span>
            <span className="font-bold text-foreground">Kanchipuram District</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-3 py-1">
          <div className="w-8 h-8 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground/70 block font-medium">Office</span>
            <span className="font-bold text-foreground">District Collectorate</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-3 py-1">
          <div className="w-8 h-8 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground/70 block font-medium">Offices</span>
            <span className="font-bold text-foreground">12 (1 District, 7 Taluk, 4 Others)</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-3 py-1">
          <div className="w-8 h-8 rounded-xl bg-primary/8 text-primary flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground/70 block font-medium">Reporting Period</span>
            <span className="font-bold text-foreground">Oct 01 – Oct 31, 2026</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. EIGHT KPI CARDS                                                         */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {kpis.map((kpi, idx) => (
          <div 
            key={idx}
            onClick={() => onNavigate(kpi.action as OfficerPage)}
            className="bg-card rounded-2xl p-3.5 border border-border shadow-2xs hover:shadow-xs hover:border-primary/35 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className={`w-8 h-8 rounded-xl ${kpi.bgIcon} flex items-center justify-center`}>
                {kpi.icon}
              </div>
            </div>
            <div className="mt-2.5">
              <h3 className="text-xl font-black text-foreground tracking-tight">{kpi.count}</h3>
              <p className="text-[11px] font-semibold text-muted-foreground truncate mt-0.5">{kpi.title}</p>
            </div>
            {/* No period-over-period deltas: the platform does not retain the
                historical snapshots needed to compute them. */}
          </div>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* 4. MIDDLE ROW: BAR CHART + DONUT CHART + DISTRICT MAP + ALERTS & ACTIONS  */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side: Charts & Map (Col 1-8) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Top of Left Side: Processing Trend Bar Chart */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <h4 className="font-extrabold text-sm text-foreground">Application Processing Trend</h4>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-3 text-xs font-semibold">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[var(--chart-1)]"></span> Received</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[var(--chart-6)]"></span> Processed</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[var(--chart-5)]"></span> Approved</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[var(--chart-4)]"></span> Rejected</span>
                </div>
                <select 
                  value={trendRange} 
                  onChange={(e) => setTrendRange(e.target.value)}
                  className="text-xs font-semibold bg-secondary/50 border border-border rounded-xl px-2.5 py-1 text-foreground/90 focus:outline-hidden"
                >
                  <option>Last 30 Days</option>
                  <option>Last 7 Days</option>
                  <option>Last 3 Months</option>
                </select>
              </div>
            </div>

            {/* Simulated Grouped Bar Chart Visualization */}
            <div className="pt-2">
              <div className="h-44 flex items-end justify-between gap-2 border-b border-border/60 pb-2">
                {trendBars.map((item, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full flex items-end justify-center gap-0.5 sm:gap-1 h-36">
                      <div className="w-1.5 sm:w-2 bg-[var(--chart-1)] rounded-t-xs" style={{ height: `${(item.received / 350) * 100}%` }}></div>
                      <div className="w-1.5 sm:w-2 bg-[var(--chart-6)] rounded-t-xs" style={{ height: `${(item.processed / 350) * 100}%` }}></div>
                      <div className="w-1.5 sm:w-2 bg-[var(--chart-5)] rounded-t-xs" style={{ height: `${(item.approved / 350) * 100}%` }}></div>
                      <div className="w-1 sm:w-1.5 bg-[var(--chart-4)] rounded-t-xs" style={{ height: `${(item.rejected / 350) * 100}%` }}></div>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-medium truncate">{item.date}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground/70 pt-1 font-mono">
                <span>0</span>
                <span>100</span>
                <span>200</span>
                <span>300</span>
                <span>400</span>
                <span>500</span>
              </div>
            </div>
          </div>

          {/* Bottom of Left Side: Status Donut Chart & District Performance Map (Grid 2 cols) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Status Overview Donut Chart */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4 text-primary" />
                <h4 className="font-extrabold text-sm text-foreground">Application Status Distribution</h4>
              </div>

              <div className="flex items-center gap-4">
                {/* SVG Donut Ring */}
                <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="38" stroke="var(--muted)" strokeWidth="16" fill="transparent" />
                    {/* Approved 44.8% */}
                    <circle cx="50" cy="50" r="38" stroke="var(--chart-5)" strokeWidth="16" strokeDasharray="107 238" strokeDashoffset="0" fill="transparent" />
                    {/* Pending 20.9% */}
                    <circle cx="50" cy="50" r="38" stroke="var(--chart-1)" strokeWidth="16" strokeDasharray="50 238" strokeDashoffset="-107" fill="transparent" />
                    {/* Under Review 12.6% */}
                    <circle cx="50" cy="50" r="38" stroke="var(--chart-6)" strokeWidth="16" strokeDasharray="30 238" strokeDashoffset="-157" fill="transparent" />
                    {/* Doc Verification 10.4% */}
                    <circle cx="50" cy="50" r="38" stroke="var(--chart-2)" strokeWidth="16" strokeDasharray="25 238" strokeDashoffset="-187" fill="transparent" />
                    {/* Additional Docs 5.1% */}
                    <circle cx="50" cy="50" r="38" stroke="var(--chart-3)" strokeWidth="16" strokeDasharray="12 238" strokeDashoffset="-212" fill="transparent" />
                    {/* Rejected 3.7% */}
                    <circle cx="50" cy="50" r="38" stroke="var(--destructive)" strokeWidth="16" strokeDasharray="9 238" strokeDashoffset="-224" fill="transparent" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-base font-black text-foreground leading-none">6,842</span>
                    <span className="text-[10px] text-muted-foreground/70 font-semibold mt-0.5">Total</span>
                  </div>
                </div>

                {/* Legend list */}
                <div className="flex-1 space-y-1 text-[11px] text-foreground/90">
                  <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--primary)]"></span> Pending</span><span className="font-bold text-foreground">20.9%</span></div>
                  <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--chart-6)]"></span> Assigned</span><span className="font-bold text-foreground">8.7%</span></div>
                  <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--chart-6)]"></span> Under Review</span><span className="font-bold text-foreground">12.6%</span></div>
                  <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--chart-2)]"></span> Doc. Verification</span><span className="font-bold text-foreground">10.4%</span></div>
                  <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--chart-3)]"></span> Additional Docs</span><span className="font-bold text-foreground">5.1%</span></div>
                  <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--chart-3)]"></span> Ready for Approval</span><span className="font-bold text-foreground">4.3%</span></div>
                  <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--chart-5)]"></span> Approved</span><span className="font-bold text-foreground">44.8%</span></div>
                  <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-destructive"></span> Rejected</span><span className="font-bold text-foreground">3.7%</span></div>
                </div>
              </div>
            </div>

            {/* District-wise Performance (Map / Taluk Grid) */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-xs space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <h4 className="font-extrabold text-sm text-foreground">District-wise Performance</h4>
                </div>
                <button 
                  onClick={() => onNavigate('workload')}
                  className="text-muted-foreground/70 hover:text-primary transition-colors"
                  title="Drill-down to Taluks"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>

              {/* Map Illustration of Kanchipuram Taluks */}
              <div className="flex items-center justify-between gap-4 py-1">
                <div className="w-36 h-28 relative flex items-center justify-center">
                  <svg className="w-full h-full text-primary" viewBox="0 0 120 100" fill="none">
                    {/* SVG silhouette representation of Kanchipuram District taluks */}
                    <path d="M20 30 Q35 15 60 20 T95 35 Q105 55 90 75 T50 85 Q25 80 15 55 Z" fill="color-mix(in oklab, var(--chart-1) 28%, transparent)" stroke="var(--chart-1)" strokeWidth="2" />
                    <path d="M40 25 L65 50 L45 75 Z" fill="var(--chart-1)" opacity="0.7" />
                    <path d="M65 50 L90 40 L85 70 Z" fill="var(--chart-1)" opacity="0.8" />
                    <circle cx="55" cy="45" r="3" fill="var(--card)" />
                    <text x="50" y="60" fontSize="8" fontWeight="bold" fill="var(--foreground)">Kanchi</text>
                  </svg>
                </div>

                <div className="space-y-1.5 text-[10px]">
                  <span className="font-bold text-foreground block text-xs mb-1">SLA Compliance</span>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-xs bg-[var(--chart-1)]"></span> ≥ 95% (Kanchipuram, Walajabad)</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-xs bg-[color-mix(in_oklab,var(--chart-1)_72%,transparent)]"></span> 90% – 95% (Sriperumbudur)</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-xs bg-[var(--chart-1)]"></span> 85% – 90% (Uthiramerur)</div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-xs bg-[color-mix(in_oklab,var(--chart-1)_28%,transparent)]"></span> &lt; 85% (Kundrathur)</div>
                </div>
              </div>

              <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-medium">Uthiramerur Taluk</span>
                <span className="font-extrabold text-warning bg-warning/10 px-2 py-0.5 rounded-full border border-warning/25">
                  91.4% SLA
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Critical Alerts + Quick Actions (Col 9-12) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Critical Alerts (5) */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-border/60 pb-2">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-destructive" />
                <h4 className="font-extrabold text-sm text-foreground">Critical Alerts (5)</h4>
              </div>
              <button 
                onClick={() => onNavigate('notifications')}
                className="text-xs font-bold text-primary hover:text-primary flex items-center gap-0.5"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-destructive/70 border border-destructive/25 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-950">42 applications breached SLA</span>
                    <span className="text-[10px] text-muted-foreground/70">5 min ago</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">(Income Certificate, Patta Service)</p>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-warning/70 border border-warning/25 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-950">High workload in Uthiramerur Taluk</span>
                    <span className="text-[10px] text-muted-foreground/70">12 min ago</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">(↑ 38% from last week)</p>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-primary/70 border border-primary/25 flex items-start gap-2.5">
                <Users className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary">Workload imbalance detected</span>
                    <span className="text-[10px] text-muted-foreground/70">25 min ago</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">(3 employees &gt; 200 applications)</p>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-info/70 border border-info/25 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-info shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-950">Unusual application pattern detected</span>
                    <span className="text-[10px] text-muted-foreground/70">40 min ago</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">(Multiple similar submissions)</p>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-secondary/50 border border-border flex items-start gap-2.5">
                <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground">28 grievances overdue</span>
                    <span className="text-[10px] text-muted-foreground/70">1 hr ago</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">(Resolution &gt; SLA)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions (8 Buttons Grid matching image_12cc6b00.png) */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-xs space-y-3">
            <h4 className="font-extrabold text-sm text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Quick Actions</span>
            </h4>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { title: 'View Applications', icon: <FileText className="w-4 h-4 text-primary" />, action: 'applications' },
                { title: 'Assign / Reassign', icon: <Users className="w-4 h-4 text-info" />, action: 'workload' },
                { title: 'Manage Employees', icon: <User className="w-4 h-4 text-success" />, action: 'employees' },
                { title: 'Generate Report', icon: <BarChart2 className="w-4 h-4 text-warning" />, action: 'reports' },
                { title: 'Monitor Workload', icon: <Gauge className="w-4 h-4 text-info" />, action: 'workload' },
                { title: 'View Analytics', icon: <TrendingUp className="w-4 h-4 text-sky-600" />, action: 'predictive' },
                { title: 'Review Anomalies', icon: <ShieldAlert className="w-4 h-4 text-destructive" />, action: 'fraud-alerts' },
                { title: 'Department Announcement', icon: <Megaphone className="w-4 h-4 text-primary" />, action: 'announcements' }
              ].map((btn, i) => (
                <button
                  key={i}
                  onClick={() => onQuickAction(btn.action)}
                  className="p-3 bg-secondary/50 hover:bg-primary/70 border border-border hover:border-primary/25 rounded-xl flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer font-bold text-foreground/90 hover:text-primary"
                >
                  {btn.icon}
                  <span className="text-[11px] leading-tight">{btn.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. LOWER ROW: SERVICE PERFORMANCE + RECENT WORKLOAD + ACTIVITIES + INSIGHTS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Service-wise Performance Table (Col 1-5) */}
        <div className="lg:col-span-5 bg-card rounded-2xl p-5 border border-border shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-primary" />
              <h4 className="font-extrabold text-sm text-foreground">Service-wise Performance (Top 5)</h4>
            </div>
            <button 
              onClick={() => onNavigate('departments')}
              className="text-xs font-bold text-primary hover:text-primary flex items-center gap-0.5"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-muted-foreground/70 font-bold border-b border-border/60 text-[10px] uppercase">
                <th className="pb-2">Service</th>
                <th className="pb-2 text-right">Received</th>
                <th className="pb-2 text-right">Processed</th>
                <th className="pb-2 text-right">Pending</th>
                <th className="pb-2 text-right">SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {servicePerformance.map((row, idx) => (
                <tr key={idx} className="hover:bg-secondary/80 transition-colors">
                  <td className="py-2.5 font-bold text-foreground flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="truncate max-w-[120px]">{row.name}</span>
                  </td>
                  <td className="py-2.5 text-right font-medium text-muted-foreground">{row.received}</td>
                  <td className="py-2.5 text-right font-medium text-muted-foreground">{row.processed}</td>
                  <td className="py-2.5 text-right font-medium text-muted-foreground">{row.pending}</td>
                  <td className="py-2.5 text-right">
                    <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-success/12 text-success">
                      {row.sla}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Workload / Decisions Tracker (Col 6-12) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Recent Decisions / Progress Bar */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-primary" />
                <h4 className="font-extrabold text-sm text-foreground">Recent Decisions & Workload Intake</h4>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="bg-secondary/50 p-2.5 rounded-xl border border-border/60">
                <span className="text-lg font-black text-foreground block">3,214</span>
                <span className="text-[10px] font-bold text-muted-foreground">Assigned</span>
              </div>
              <div className="bg-success/10 p-2.5 rounded-xl border border-emerald-100">
                <span className="text-lg font-black text-success block">2,576</span>
                <span className="text-[10px] font-bold text-success">Completed</span>
              </div>
              <div className="bg-warning/10 p-2.5 rounded-xl border border-amber-100">
                <span className="text-lg font-black text-warning block">638</span>
                <span className="text-[10px] font-bold text-warning">Pending</span>
              </div>
              <div className="bg-destructive/10 p-2.5 rounded-xl border border-rose-100">
                <span className="text-lg font-black text-destructive block">186</span>
                <span className="text-[10px] font-bold text-destructive">Overdue</span>
              </div>
            </div>

            {/* Segmented Progress Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="w-full bg-secondary h-3 rounded-full flex overflow-hidden">
                <div className="bg-[var(--chart-5)] h-full" style={{ width: '58.8%' }} title="Completed (58.8%)"></div>
                <div className="bg-[var(--chart-6)] h-full" style={{ width: '26.6%' }} title="In Process (26.6%)"></div>
                <div className="bg-[var(--chart-3)] h-full" style={{ width: '10.2%' }} title="Pending (10.2%)"></div>
                <div className="bg-destructive h-full" style={{ width: '4.4%' }} title="Overdue (2.7%)"></div>
              </div>
              <div className="flex flex-wrap items-center justify-between text-[10px] text-muted-foreground font-medium">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[var(--chart-5)]"></span> Completed (58.8%)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[var(--chart-6)]"></span> In Process (26.6%)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[var(--chart-3)]"></span> Pending (10.2%)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-destructive"></span> Overdue (2.7%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. BOTTOM ROW: RECENT ACTIVITIES + PREDICTIVE INSIGHTS + CITIZEN FEEDBACK */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Department Activities (Col 1-6) */}
        <div className="lg:col-span-6 bg-card rounded-2xl p-5 border border-border shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-primary" />
              <h4 className="font-extrabold text-sm text-foreground">Recent Department Activities</h4>
            </div>
            <button 
              onClick={() => onNavigate('applications')}
              className="text-xs font-bold text-primary hover:text-primary flex items-center gap-0.5"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-muted-foreground/70 font-bold border-b border-border/60 text-[10px] uppercase">
                <th className="pb-2">Time</th>
                <th className="pb-2">Activity</th>
                <th className="pb-2">Details</th>
                <th className="pb-2 text-right">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {recentActivities.map((act, i) => (
                <tr key={i} className="hover:bg-secondary/50 transition-colors">
                  <td className="py-2.5 font-mono text-[11px] text-muted-foreground/70">{act.time}</td>
                  <td className="py-2.5 font-bold text-foreground">{act.activity}</td>
                  <td className="py-2.5 text-muted-foreground truncate max-w-[170px]">{act.details}</td>
                  <td className="py-2.5 text-right font-medium text-primary">{act.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Predictive Insights & Citizen Feedback (Col 7-12) */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Predictive Insights (Next 30 Days) */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-xs space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h4 className="font-extrabold text-sm text-foreground">Predictive Insights (Next 30 Days)</h4>
              </div>

              <div className="space-y-2 mt-3 text-xs">
                <div 
                  onClick={() => onNavigate('predictive')}
                  className="p-2.5 rounded-xl bg-primary/70 border border-primary/25 hover:bg-primary/12 transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <p className="text-[11px] text-primary font-medium">Application demand may increase by ~18% (Income & Community Certificate).</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0" />
                </div>

                <div 
                  onClick={() => onNavigate('predictive')}
                  className="p-2.5 rounded-xl bg-warning/70 border border-amber-100 hover:bg-warning/12 transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-950 font-medium">~142 applications are at risk of SLA delay.</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-warning shrink-0" />
                </div>

                <div 
                  onClick={() => onNavigate('predictive')}
                  className="p-2.5 rounded-xl bg-info/70 border border-blue-100 hover:bg-info/12 transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-start gap-2">
                    <Users className="w-4 h-4 text-info shrink-0 mt-0.5" />
                    <p className="text-[11px] text-blue-950 font-medium">Workload surge expected in Uthiramerur & Kanchipuram Taluks.</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-info shrink-0" />
                </div>
              </div>
            </div>
          </div>

          {/* Citizen Feedback & Grievances */}
          <div className="bg-card rounded-2xl p-5 border border-border shadow-xs space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                <h4 className="font-extrabold text-sm text-foreground">Citizen Feedback & Grievances</h4>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="p-3 bg-warning/60 rounded-xl border border-amber-100">
                  <div className="flex items-center gap-1.5 text-warning font-black text-base">
                    <span>★ 4.3 / 5</span>
                  </div>
                  <span className="text-[10px] font-bold text-foreground/90 block mt-1">Avg. Service Rating</span>
                  <span className="text-[10px] text-success font-bold">↑ +0.2 this month</span>
                </div>

                <div className="p-3 bg-primary/60 rounded-xl border border-primary/25">
                  <div className="flex items-center gap-1.5 text-primary font-black text-base">
                    <span>268</span>
                  </div>
                  <span className="text-[10px] font-bold text-foreground/90 block mt-1">Total Grievances</span>
                  <span className="text-[10px] text-warning font-bold">46 Pending review</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="p-2.5 bg-success/10 rounded-xl border border-emerald-100 flex items-center gap-2">
                  <span className="text-lg">😊</span>
                  <div>
                    <span className="font-black text-success text-sm">86%</span>
                    <span className="text-[10px] text-muted-foreground block leading-tight">Positive</span>
                  </div>
                </div>

                <div className="p-2.5 bg-destructive/10 rounded-xl border border-rose-100 flex items-center gap-2">
                  <span className="text-lg">☹️</span>
                  <div>
                    <span className="font-black text-destructive text-sm">14%</span>
                    <span className="text-[10px] text-muted-foreground block leading-tight">Negative</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => onNavigate('grievances')}
              className="w-full mt-2 py-1.5 text-xs text-primary hover:text-primary font-bold text-center hover:underline cursor-pointer"
            >
              Open Grievance Desk →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
