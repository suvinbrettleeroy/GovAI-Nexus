import React, { useEffect, useState } from 'react';
import {
  Crown, Users, Building2, Layers, Award,
  Cpu, Database, Shield, ShieldCheck,
  TrendingUp, AlertTriangle,
  Bell, ArrowRight,
  Sparkles, Settings,
  Activity, Network,
  HelpCircle, ChevronRight, BarChart2, CheckCircle
} from 'lucide-react';
import { AdminPage } from '../../types';
import { govApi } from '../../services/api';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const ACCENT = 'var(--portal-admin)';
const tint = (pct: number) => `color-mix(in oklab, ${ACCENT} ${pct}%, transparent)`;

interface AdminDashboardViewProps {
  isTamil: boolean;
  onNavigate: (page: AdminPage) => void;
  onOpenAIAssistant: () => void;
  onQuickAction: (actionKey: string) => void;
  displayName?: string;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onQuickAction,
  displayName = 'Super Administrator'
}) => {
  // Platform KPIs come from /analytics/admin. Until they arrive the tiles show
  // an em dash rather than a placeholder figure that could be mistaken for data.
  const [adminKpis, setAdminKpis] = useState<Awaited<ReturnType<typeof govApi.getAdminKpis>>>(null);
  const [officerKpis, setOfficerKpis] = useState<any | null>(null);
  const [catalogueStats, setCatalogueStats] = useState<any | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [a, o, c, logs] = await Promise.all([
        govApi.getAdminKpis().catch(() => null),
        govApi.getOfficerKpis().catch(() => null),
        govApi.getCatalogueStats().catch(() => null),
        govApi.getAuditLogs(6).catch(() => []),
      ]);
      if (cancelled) return;
      setAdminKpis(a);
      setOfficerKpis(o);
      setCatalogueStats(c);
      setAuditLogs(Array.isArray(logs) ? logs : []);
    })();
    return () => { cancelled = true; };
  }, []);

  const fmt = (v: number | undefined | null) =>
    typeof v === 'number' ? v.toLocaleString() : '—';

  // Derived from the live health check, not a published uptime figure — the
  // platform does not record uptime history.
  const healthPercent =
    adminKpis?.database_status === 'CONNECTED' && adminKpis?.system_health === 'OPTIMAL' ? 100 : 0;

  // Catalogue rows still awaiting departmental verification — real admin work.
  const unverifiedCount =
    (catalogueStats?.schemes?.unverified ?? 0) +
    (catalogueStats?.documents?.unverified ?? 0) +
    (catalogueStats?.licences?.unverified ?? 0);

  // Raised from observed state only. There is no alerting pipeline yet, so an
  // empty list means nothing is wrong that we can actually detect.
  const platformAlerts: Array<{ title: string; time: string; urgent: boolean }> = [];
  if (adminKpis && adminKpis.database_status !== 'CONNECTED') {
    platformAlerts.push({ title: 'Database unreachable', time: 'now', urgent: true });
  }
  if (adminKpis && adminKpis.system_health !== 'OPTIMAL') {
    platformAlerts.push({ title: `System health: ${adminKpis.system_health}`, time: 'now', urgent: true });
  }
  if ((officerKpis?.active_fraud_alerts ?? 0) > 0) {
    platformAlerts.push({
      title: `${officerKpis.active_fraud_alerts} fraud alert(s) awaiting investigation`,
      time: 'open', urgent: false,
    });
  }

  const kpis = [
    { title: 'Total Users', count: fmt(adminKpis?.total_users), trend: 'Registered accounts', trendTone: 'text-muted-foreground', icon: Users, chart: 'var(--chart-1)', action: 'users' },
    { title: 'Active Citizens', count: fmt(adminKpis?.active_citizens), trend: 'Active accounts', trendTone: 'text-muted-foreground', icon: Users, chart: 'var(--chart-3)', action: 'users' },
    { title: 'Active Staff', count: fmt(adminKpis?.active_employees), trend: 'Employees & officers', trendTone: 'text-muted-foreground', icon: Layers, chart: 'var(--chart-2)', action: 'users' },
    { title: 'Live Services', count: fmt(adminKpis?.active_services), trend: 'Published services', trendTone: 'text-success', icon: CheckCircle, chart: 'var(--chart-5)', action: 'services-manage' },
    { title: 'Open Grievances', count: fmt(officerKpis?.open_complaints_count), trend: 'Awaiting resolution', trendTone: 'text-warning', icon: AlertTriangle, chart: 'var(--chart-4)', action: 'security-audit' },
    { title: 'System Health', count: adminKpis?.system_health ?? '—', trend: adminKpis?.database_status ?? 'Checking…', trendTone: 'text-primary', icon: TrendingUp, chart: 'var(--chart-6)', action: 'system-config' },
  ];

  // The six portals this platform actually ships. Education/Agriculture/Health/
  // Business portals were listed here previously but do not exist.
  const portals = [
    { name: 'Public Website', chart: 'var(--chart-6)', icon: <Building2 className="w-4 h-4" /> },
    { name: 'Citizen Portal', chart: 'var(--chart-1)', icon: <Users className="w-4 h-4" /> },
    { name: 'Employee Portal', chart: 'var(--chart-2)', icon: <Layers className="w-4 h-4" /> },
    { name: 'Officer / HOD Portal', chart: 'var(--chart-3)', icon: <Shield className="w-4 h-4" /> },
    { name: 'AI & Analytics Centre', chart: 'var(--chart-5)', icon: <Award className="w-4 h-4" /> },
    { name: 'Super Admin Portal', chart: ACCENT, icon: <Crown className="w-4 h-4" /> },
  ];

  // Real audit-log entries; empty until they load rather than invented history.
  const recentActivities = auditLogs.map((log) => ({
    tone: 'bg-info',
    text: log.action || log.description || log.event_type || 'Platform activity',
    time: log.timestamp || log.created_at || '',
  }));

  // Simple line chart data points
  const chartPoints = [22, 28, 25, 35, 32, 42, 38, 48, 45, 52, 50, 58].map((v, i) => ({
    x: (i / 11) * 100,
    y: 100 - ((v / 60) * 100)
  }));
  const polyline = chartPoints.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="flex gap-5">
      {/* MAIN CONTENT (2/3) */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* HERO BANNER */}
        <Card
          variant="glass"
          className="relative overflow-hidden min-h-44 animate-fade-up"
          style={{ borderColor: tint(28) }}
        >
          <div className="absolute inset-y-0 right-0 w-3/5 opacity-80" aria-hidden="true">
            <img src={heroBgImg} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-card via-card/75 to-transparent" />
          </div>
          <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ background: ACCENT }} aria-hidden="true" />
          <div className="absolute -right-10 -top-16 size-48 rounded-full blur-3xl animate-aurora" style={{ background: tint(26) }} aria-hidden="true" />

          <div className="relative z-10 p-6">
            <p className="text-xs text-muted-foreground font-medium mb-1">
              {isTamil ? 'மீண்டும் வருக,' : 'Welcome back,'}
            </p>
            <h2 className="font-heading text-2xl font-bold text-foreground">
              <span style={{ color: ACCENT }}>{displayName}</span>
            </h2>
            <p className="text-sm text-muted-foreground mt-1 max-w-md leading-relaxed">
              Super Admin Portal – Manage the entire GovAI Nexus platform, portals, users, services, and system operations.
            </p>
            <div className="flex items-center gap-1.5 mt-4" aria-hidden="true">
              <div className="w-2 h-2 rounded-full" style={{ background: ACCENT }} />
              <div className="w-2 h-2 rounded-full bg-muted-foreground/35" />
              <div className="w-2 h-2 rounded-full bg-muted-foreground/35" />
            </div>
          </div>
        </Card>

        {/* 6 KPI STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {kpis.map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <Card
                key={i}
                variant="default"
                interactive
                onClick={() => onNavigate(kpi.action as AdminPage)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavigate(kpi.action as AdminPage); } }}
                aria-label={`${kpi.title}: ${kpi.count}`}
                className="p-3.5 h-full justify-between animate-fade-up"
                style={{ animationDelay: `${i * 45}ms` }}
              >
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center mb-2 shrink-0"
                  style={{ background: `color-mix(in oklab, ${kpi.chart} 14%, transparent)`, color: kpi.chart }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-lg font-black text-foreground tabular-nums leading-tight">{kpi.count}</div>
                <div className="text-[11px] text-muted-foreground font-medium leading-tight">{kpi.title}</div>
                <div className={cn('text-[10px] font-bold mt-1', kpi.trendTone)}>{kpi.trend}</div>
              </Card>
            );
          })}
        </div>

        {/* QUICK ADMIN ACTIONS */}
        <Card>
          <CardHeader className="flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" style={{ color: ACCENT }} /> Quick Admin Actions
            </CardTitle>
            <Button variant="link" size="xs" onClick={() => onNavigate('users')} style={{ color: ACCENT }} className="px-0">
              View All Controls <ChevronRight className="w-3 h-3" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              <button
                onClick={() => onQuickAction('users')}
                className="relative text-primary-foreground rounded-xl p-3.5 flex flex-col items-start gap-2 shadow-[var(--shadow-sm)] hover:-translate-y-1 hover:shadow-[var(--shadow-md)] transition-all duration-200 cursor-pointer focus-visible:ring-[3px] focus-visible:ring-ring/40 outline-none"
                style={{ background: `linear-gradient(135deg, ${ACCENT}, color-mix(in oklab, ${ACCENT} 55%, black))` }}
              >
                <Settings className="w-5 h-5" />
                <span className="text-[11px] font-bold leading-tight text-left">Manage Portals & Services</span>
                <ArrowRight className="w-3.5 h-3.5 absolute bottom-3 right-3 opacity-70" />
              </button>
              {[
                { label: 'User Management', icon: Users, chart: ACCENT, action: 'users' },
                { label: 'Role Permissions', icon: Shield, chart: 'var(--chart-6)', action: 'roles-matrix' },
                { label: 'Departments', icon: Building2, chart: 'var(--chart-5)', action: 'departments' },
                { label: 'AI Models', icon: Cpu, chart: 'var(--chart-1)', action: 'ai-models' },
                { label: 'System Config', icon: Settings, chart: 'var(--chart-3)', action: 'system-config' },
              ].map((btn, i) => {
                const Icon = btn.icon;
                return (
                  <button
                    key={i}
                    onClick={() => onQuickAction(btn.action)}
                    className="bg-card border border-border hover:border-primary/40 rounded-xl p-3 flex flex-col items-center gap-2 transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-sm)] duration-200 cursor-pointer text-center focus-visible:ring-[3px] focus-visible:ring-ring/40 outline-none"
                  >
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: `color-mix(in oklab, ${btn.chart} 14%, transparent)`, color: btn.chart }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] text-muted-foreground font-semibold leading-tight">{btn.label}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* ANALYTICS + SYSTEM HEALTH (2 col) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Platform Analytics */}
          <Card className="h-full elevate">
            <CardHeader className="flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4" style={{ color: ACCENT }} /> Platform Analytics (Last 30 Days)
              </CardTitle>
              <Button variant="link" size="xs" onClick={() => onNavigate('reports')} style={{ color: ACCENT }} className="px-0">
                View Detailed <ChevronRight className="w-3 h-3" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="relative h-28 mb-2">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full" role="img" aria-label="Platform usage trend, last 30 days">
                  <defs>
                    <linearGradient id="adminAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polygon points={`0,100 ${polyline} 100,100`} fill="url(#adminAreaGrad)" />
                  <polyline
                    points={polyline}
                    fill="none"
                    stroke="var(--chart-1)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[9px] text-muted-foreground font-mono">
                  <span>10K</span><span>8K</span><span>6K</span><span>4K</span><span>2K</span>
                </div>
              </div>
              <div className="flex justify-between text-[9px] text-muted-foreground pl-5">
                <span>Oct 15</span><span>Oct 25</span><span>Nov 4</span><span>Nov 14</span>
              </div>
              <div className="mt-3 space-y-1.5 text-xs">
                {[
                  { label: 'Applications', value: fmt(catalogueStats?.applications?.total) },
                  { label: 'Approved', value: fmt(catalogueStats?.applications?.approved) },
                  { label: 'Published services', value: fmt(catalogueStats?.services?.total) },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-bold text-foreground tabular-nums">{row.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* System Health */}
          <Card className="h-full elevate">
            <CardHeader className="flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Activity className="w-4 h-4" style={{ color: ACCENT }} /> System Health & Monitoring
              </CardTitle>
              <Button variant="link" size="xs" onClick={() => onNavigate('system-config')} style={{ color: ACCENT }} className="px-0">
                View Status <ChevronRight className="w-3 h-3" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 shrink-0">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90" role="img" aria-label={`Platform health ${healthPercent}%`}>
                    <circle cx="18" cy="18" r="15" fill="none" stroke="var(--muted)" strokeWidth="4" />
                    <circle cx="18" cy="18" r="15" fill="none" stroke="var(--chart-5)" strokeWidth="4" strokeDasharray={`${healthPercent} ${100 - healthPercent}`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-black text-foreground tabular-nums">
                      {adminKpis ? `${healthPercent}%` : '—'}
                    </span>
                  </div>
                </div>
                <div className="flex-1 space-y-1.5">
                  {[
                    { label: `Database ${adminKpis?.database_status ?? 'checking…'}`, ok: adminKpis?.database_status === 'CONNECTED' },
                    { label: `System ${adminKpis?.system_health ?? 'checking…'}`, ok: adminKpis?.system_health === 'OPTIMAL' },
                    { label: `${fmt(adminKpis?.active_services)} services published`, ok: true },
                    { label: `${fmt(officerKpis?.open_complaints_count)} grievances open`, ok: (officerKpis?.open_complaints_count ?? 0) === 0 },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className={cn('w-2 h-2 rounded-full shrink-0', item.ok ? 'bg-success' : 'bg-warning')} />
                      <span className={cn('text-[11px]', item.ok ? 'text-muted-foreground' : 'text-warning font-semibold')}>{item.label}</span>
                      <Badge variant={item.ok ? 'success' : 'warning'} className="ml-auto px-1.5 py-0">
                        {item.ok ? 'OK' : 'Warn'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* PORTAL MANAGEMENT + RECENT ACTIVITIES (2 col) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Portal Management */}
          <Card className="h-full elevate">
            <CardHeader className="flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm">Portal Management</CardTitle>
              <Button variant="link" size="xs" onClick={() => onNavigate('services-manage')} style={{ color: ACCENT }} className="px-0">
                View All Portals <ChevronRight className="w-3 h-3" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {portals.map((p, i) => (
                  <div
                    key={i}
                    className="rounded-xl p-3 flex flex-col items-center justify-between gap-1.5 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-sm)] border border-border"
                    style={{ background: `color-mix(in oklab, ${p.chart} 10%, transparent)`, color: p.chart }}
                  >
                    {p.icon}
                    <span className="text-[10px] font-semibold text-center leading-tight text-foreground">{p.name}</span>
                    <Badge variant="success" className="px-1.5 py-0">Active</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Admin Activities */}
          <Card className="h-full elevate">
            <CardHeader className="flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm">Recent Admin Activities</CardTitle>
              <Button variant="link" size="xs" onClick={() => onNavigate('security-audit')} style={{ color: ACCENT }} className="px-0">
                View All Logs <ChevronRight className="w-3 h-3" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivities.length === 0 && (
                  <p className="rounded-lg border border-border bg-secondary/40 p-3 text-[11px] text-muted-foreground">
                    No administrative activity recorded yet.
                  </p>
                )}
                {recentActivities.map((act, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={cn('w-2 h-2 rounded-full mt-1.5 shrink-0', act.tone)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground font-medium text-[11px] leading-snug">{act.text}</p>
                      <p className="text-muted-foreground text-[10px] mt-0.5">{act.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* RIGHT PANEL (1/3) */}
      <div className="w-72 shrink-0 space-y-4 hidden xl:block">
        {/* Chat with GovAI */}
        <Card className="overflow-hidden p-0 elevate" style={{ borderColor: tint(28) }}>
          <div className="p-4" style={{ background: `linear-gradient(135deg, ${ACCENT}, color-mix(in oklab, ${ACCENT} 45%, black))` }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 bg-white/20">
                <img src={botMascotImg} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-primary-foreground text-sm">Chat with GovAI</span>
                  <span className="bg-white/20 text-primary-foreground text-[9px] px-1.5 py-0.5 rounded font-bold">Beta</span>
                </div>
                <p className="text-primary-foreground/75 text-[10px] mt-0.5 leading-tight">
                  Get admin assistance for configs, reports & troubleshooting.
                </p>
              </div>
            </div>
            <button
              onClick={onOpenAIAssistant}
              className="w-full bg-card font-bold text-xs py-2 rounded-lg hover:scale-[1.03] active:scale-95 transition-transform duration-150 cursor-pointer focus-visible:ring-[3px] focus-visible:ring-ring/40 outline-none"
              style={{ color: ACCENT }}
            >
              Start Chat with GovAI →
            </button>
          </div>
        </Card>

        {/* Platform Alerts */}
        <Card className="elevate">
          <CardHeader className="flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" style={{ color: ACCENT }} /> Platform Alerts
            </CardTitle>
            <Button variant="link" size="xs" onClick={() => onNavigate('integrations')} style={{ color: ACCENT }} className="px-0">
              View All <ChevronRight className="w-3 h-3" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {platformAlerts.length === 0 ? (
                <p className="rounded-lg border border-border bg-secondary/40 p-3 text-[11px] text-muted-foreground">
                  {adminKpis ? 'No active platform alerts.' : 'Checking platform status…'}
                </p>
              ) : platformAlerts.map((alert, i) => (
                <div
                  key={i}
                  className={cn(
                    'flex items-start gap-2.5 p-2.5 rounded-lg border',
                    alert.urgent ? 'bg-destructive/10 border-destructive/25' : 'bg-warning/10 border-warning/25'
                  )}
                >
                  <AlertTriangle className={cn('w-3.5 h-3.5 shrink-0 mt-0.5', alert.urgent ? 'text-destructive' : 'text-warning')} />
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground text-[11px] leading-snug">{alert.title}</p>
                    <p className="text-muted-foreground text-[10px]">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pending Admin Actions */}
        <Card className="elevate">
          <CardHeader className="flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm">Pending Admin Actions</CardTitle>
            <Button variant="link" size="xs" onClick={() => onNavigate('services-manage')} style={{ color: ACCENT }} className="px-0">
              View All <ChevronRight className="w-3 h-3" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { label: 'Unverified catalogue entries', count: unverifiedCount, page: 'services-manage' as AdminPage },
                { label: 'Open grievances', count: officerKpis?.open_complaints_count ?? 0, page: 'departments' as AdminPage },
              ].map((item, i) => (
                <button
                  key={i}
                  onClick={() => onNavigate(item.page)}
                  className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-lg bg-secondary hover:bg-secondary/70 border border-transparent hover:border-border transition-all cursor-pointer focus-visible:ring-[3px] focus-visible:ring-ring/40 outline-none"
                >
                  <span className="text-foreground font-medium text-[11px]">{item.label}</span>
                  <span className="flex items-center gap-1 font-bold text-[10px] shrink-0" style={{ color: ACCENT }}>
                    ({item.count}) <ChevronRight className="w-3 h-3" />
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Tools */}
        <Card className="elevate">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">System Tools</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'API Console', icon: Network, chart: 'var(--chart-6)', action: 'integrations' },
                { label: 'Data Console', icon: Database, chart: 'var(--chart-5)', action: 'ai-models' },
                { label: 'Usage Analytics', icon: BarChart2, chart: 'var(--chart-3)', action: 'reports' },
                { label: 'Security Center', icon: ShieldCheck, chart: ACCENT, action: 'security-audit' },
              ].map((tool, i) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={i}
                    onClick={() => onNavigate(tool.action as AdminPage)}
                    className="bg-card border border-border rounded-xl p-3 flex flex-col items-center gap-1.5 hover:shadow-[var(--shadow-sm)] hover:-translate-y-0.5 hover:border-primary/40 transition-all duration-200 cursor-pointer focus-visible:ring-[3px] focus-visible:ring-ring/40 outline-none"
                  >
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: `color-mix(in oklab, ${tool.chart} 14%, transparent)`, color: tool.chart }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] text-muted-foreground font-semibold">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Help & Support */}
        <Card className="elevate">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" style={{ color: ACCENT }} /> Help & Support
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-[11px]">
              <div className="flex items-center gap-2 text-muted-foreground"><span>📞</span><span>1800-425-6000 (TN Helpline)</span></div>
              <div className="flex items-center gap-2 text-muted-foreground"><span>✉️</span><span>support@govainexus.tn.gov.in</span></div>
              <button
                onClick={() => onNavigate('help')}
                className="flex items-center gap-1.5 font-semibold hover:gap-2 transition-all duration-150 w-full mt-1 focus-visible:ring-[3px] focus-visible:ring-ring/40 outline-none rounded"
                style={{ color: ACCENT }}
              >
                <span>Admin Help Center / Documentation</span><ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
