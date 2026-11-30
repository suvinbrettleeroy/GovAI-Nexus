import React, { useState, useEffect } from 'react';
import {
  Sparkles, Database, TrendingUp, AlertTriangle, Globe,
  Smile, Server, CheckCircle2, Search, Filter, ChevronRight, Layers,
  Building2, MapPin, Download, RefreshCw, Shield, FileText, Check, Clock,
  ArrowUpRight, BarChart3, Radio, HardDrive, Cpu, Activity, BookOpen,
  Calendar, RotateCcw, ShieldAlert, Users, ArrowRight, ExternalLink,
  Plus, Settings, Megaphone, FileSpreadsheet, Bot, UserCheck, CheckCircle,
  HelpCircle, AlertCircle, Frown, Meh, FileCheck, BrainCircuit
} from 'lucide-react';
import { AnalyticsPage } from '../../types';
import { apiService } from '../../services/api';
import heroBgImg from '../../assets/images/govai_hero_bg_1793463222318.jpg';
import botMascotImg from '../../assets/images/tn_bot_mascot_1793708208707.jpg';

interface AnalyticsDashboardViewProps {
  isTamil: boolean;
  onNavigate: (page: AnalyticsPage) => void;
  onOpenAIAssistant: () => void;
  onQuickAction: (actionKey: string) => void;
}

export const AnalyticsDashboardView: React.FC<AnalyticsDashboardViewProps> = ({
  isTamil,
  onNavigate,
  onOpenAIAssistant,
  onQuickAction
}) => {
  const [trendRange, setTrendRange] = useState('Last 30 Days');
  const [forecastHorizon, setForecastHorizon] = useState('Next 3 Months');
  const [kpis, setKpis] = useState<any>(null);

  useEffect(() => {
    apiService.getAIDashboardKPIs()
      .then(data => setKpis(data?.kpi_cards ?? null))
      .catch(() => setKpis(null));
  }, []);

  // Usage trend grouped bar data (rolling 30-day window)
  const usageTrendData = [
    { date: 'Nov 01', aiRequests: 17, ragQueries: 34, predictions: 26, analysis: 14 },
    { date: 'Nov 05', aiRequests: 22, ragQueries: 41, predictions: 31, analysis: 18 },
    { date: 'Nov 09', aiRequests: 25, ragQueries: 44, predictions: 33, analysis: 21 },
    { date: 'Nov 13', aiRequests: 28, ragQueries: 48, predictions: 36, analysis: 23 },
    { date: 'Nov 17', aiRequests: 31, ragQueries: 52, predictions: 39, analysis: 25 },
    { date: 'Nov 21', aiRequests: 34, ragQueries: 57, predictions: 42, analysis: 28 },
    { date: 'Nov 29', aiRequests: 38, ragQueries: 63, predictions: 47, analysis: 32 },
  ];

  return (
    <div className="space-y-4">
      {/* 1. HERO BANNER */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[oklch(0.17_0.04_276)] via-[oklch(0.21_0.06_282)] to-[oklch(0.25_0.08_292)] text-white p-5 lg:p-6 shadow-md border border-[color-mix(in_oklab,var(--chart-1)_30%,transparent)]">
        <div 
          className="absolute inset-0 opacity-15 bg-cover bg-center mix-blend-luminosity pointer-events-none"
          style={{ backgroundImage: `url(${heroBgImg})` }}
        />
        
        {/* Subtle AI particle grid background */}
        <div className="absolute inset-0 bg-[radial-gradient(var(--chart-1)_1px,transparent_1px)] [background-size:18px_18px] opacity-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-5">
          {/* Left Text */}
          <div className="space-y-2 text-center lg:text-left max-w-xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center justify-center lg:justify-start gap-2">
              <span>{isTamil ? 'அரசு நுண்ணறிவு மையம்' : 'AI & Analytics'}</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300 italic font-black">
                {isTamil ? 'Centre' : 'Centre'}
              </span>
            </h1>
            <p className="text-sm font-medium text-foreground">
              {isTamil 
                ? 'சிறந்த சேவைகளுக்கான அரசு செயற்கை நுண்ணறிவு மற்றும் பகுப்பாய்வு' 
                : 'Government Intelligence for Better Services'}
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-200 bg-card/10 px-3 py-1 rounded-full border border-primary/25 backdrop-blur-xs">
              <span>{isTamil ? 'முன்னறிவிப்பு • கண்டறிதல் • பகுப்பாய்வு • கண்காணிப்பு • தகவல்' : 'Predict • Detect • Analyse • Monitor • Inform'}</span>
            </div>
          </div>

          {/* Center Visual Glowing AI Pedestal */}
          <div className="hidden xl:flex items-center justify-center relative w-48 h-24">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-purple-500/50 flex items-center justify-center border border-primary/25 animate-bounce duration-1000">
                <span className="text-lg font-black tracking-wider text-white">AI</span>
              </div>
              <div className="w-28 h-3 bg-primary/20 blur-xs rounded-full mt-2" />
            </div>
          </div>

          {/* Right: Ask GovAI (Analytics) Card */}
          <div className="w-full lg:w-auto bg-card/95 backdrop-blur-md rounded-2xl p-4 text-foreground shadow-xl border border-white/40 flex items-center gap-4 shrink-0 max-w-md">
            <div className="relative">
              <img 
                src={botMascotImg} 
                alt="GovAI Bot" 
                className="w-13 h-13 rounded-2xl object-cover ring-2 ring-ring shadow-sm"
              />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></span>
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-sm text-foreground flex items-center gap-1.5">
                <span>{isTamil ? 'GovAI கேளுங்கள் (Analytics)' : 'Ask GovAI (Analytics)'}</span>
                <Sparkles className="w-3.5 h-3.5 text-primary fill-primary/20" />
              </h3>
              <p className="text-[11px] text-muted-foreground line-clamp-2 leading-tight mt-0.5">
                {isTamil
                  ? 'சேவை செயல்திறன், கணிப்புகள், போக்குகள் மற்றும் அரசு தரவுகள் குறித்து கேளுங்கள்.'
                  : 'Ask questions on service performance, predictions, trends and government data.'}
              </p>
              <button
                onClick={onOpenAIAssistant}
                className="mt-2 text-xs font-semibold px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              >
                <span>{isTamil ? 'கேள்வி கேளுங்கள்' : 'Ask a Question'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. DATA REFRESH & STATUS STRIP (6 BADGES) */}
      <div className="bg-card rounded-2xl border border-border shadow-2xs p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 text-xs">
        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block font-medium">Data as on</span>
            <span className="font-bold text-foreground text-[11px]">03 Nov 2026, 10:30 AM</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-8 h-8 rounded-xl bg-info/10 text-info flex items-center justify-center shrink-0">
            <RotateCcw className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block font-medium">Last Data Refresh</span>
            <span className="font-bold text-foreground text-[11px]">03 Nov 2026, 10:15 AM</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block font-medium">Data Sources</span>
            <span className="font-bold text-foreground text-[11px] truncate max-w-[130px] block" title="All Portals (Citizen, Employee, Officer)">
              All Portals (Citizen, Employee, Officer)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block font-medium">Active AI Models</span>
            <span className="font-bold text-foreground text-[11px]">24 (LLM: 6, ML: 12, NLP: 6)</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-8 h-8 rounded-xl bg-violet-50 text-primary flex items-center justify-center shrink-0 font-bold text-xs">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block font-medium">Agents</span>
            <span className="font-bold text-foreground text-[11px]">9 AI Agents</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-8 h-8 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block font-medium">System Status</span>
            <span className="font-bold text-success text-[11px]">Operational</span>
          </div>
        </div>
      </div>

      {/* 3. SEVEN INTELLIGENCE KPI CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {/* 1. Knowledge Docs */}
        <div 
          onClick={() => onNavigate('knowledge-repository')}
          className="bg-card rounded-2xl border border-border p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <span className="text-[11px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-md flex items-center">
              ▲ +7.8%
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-xl font-extrabold text-foreground tracking-tight">
              {kpis ? kpis.indexed_knowledge_documents.toLocaleString('en-IN') : '—'}
            </div>
            <div className="text-[11px] text-muted-foreground font-medium">Knowledge Docs</div>
          </div>
        </div>

        {/* 2. Active AI Models */}
        <div 
          onClick={() => onQuickAction('manage-models')}
          className="bg-card rounded-2xl border border-border p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-success/10 text-success flex items-center justify-center">
              <Cpu className="w-4.5 h-4.5" />
            </div>
            <span className="text-[11px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-md flex items-center">
              ▲ +4
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-xl font-extrabold text-foreground tracking-tight">24</div>
            <div className="text-[11px] text-muted-foreground font-medium">Active AI Models</div>
          </div>
        </div>

        {/* 3. AI Requests */}
        <div 
          onClick={() => onNavigate('infrastructure')}
          className="bg-card rounded-2xl border border-border p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-warning/10 text-warning flex items-center justify-center">
              <BarChart3 className="w-4.5 h-4.5" />
            </div>
            <span className="text-[11px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-md flex items-center">
              ▲ +18.4%
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-xl font-extrabold text-foreground tracking-tight">
              {kpis ? kpis.ai_queries_processed.toLocaleString('en-IN') : '—'}
            </div>
            <div className="text-[11px] text-muted-foreground font-medium">AI Requests</div>
          </div>
        </div>

        {/* 4. Predictions */}
        <div 
          onClick={() => onNavigate('predictive-intel')}
          className="bg-card rounded-2xl border border-border p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-info/10 text-info flex items-center justify-center">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
            <span className="text-[11px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-md flex items-center">
              ▲ +12.6%
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-xl font-extrabold text-foreground tracking-tight">
              {kpis ? kpis.ml_predictions_run.toLocaleString('en-IN') : '—'}
            </div>
            <div className="text-[11px] text-muted-foreground font-medium">Predictions</div>
          </div>
        </div>

        {/* 5. Anomaly Alerts */}
        <div 
          onClick={() => onNavigate('fraud-intel')}
          className="bg-card rounded-2xl border border-border p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
              <ShieldAlert className="w-4.5 h-4.5" />
            </div>
            <span className="text-[11px] font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded-md flex items-center">
              ▼ -9.7%
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-xl font-extrabold text-foreground tracking-tight">
              {kpis ? kpis.fraud_alerts_total.toLocaleString('en-IN') : '—'}
            </div>
            <div className="text-[11px] text-muted-foreground font-medium">Anomaly Alerts</div>
          </div>
        </div>

        {/* 6. Feedback Analysed */}
        <div 
          onClick={() => onNavigate('citizen-sentiment')}
          className="bg-card rounded-2xl border border-border p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <Users className="w-4.5 h-4.5" />
            </div>
            <span className="text-[11px] font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-md flex items-center">
              ▲ +16.2%
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-xl font-extrabold text-foreground tracking-tight">
              {kpis ? kpis.citizen_feedback_total.toLocaleString('en-IN') : '—'}
            </div>
            <div className="text-[11px] text-muted-foreground font-medium">Feedback Analysed</div>
          </div>
        </div>

        {/* 7. System Uptime */}
        <div 
          onClick={() => onNavigate('infrastructure')}
          className="bg-card rounded-2xl border border-border p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-info/10 text-info flex items-center justify-center">
              <Server className="w-4.5 h-4.5" />
            </div>
            <span className="text-[10px] font-semibold text-muted-foreground bg-secondary px-1 py-0.5 rounded">
              30D
            </span>
          </div>
          <div className="mt-2.5">
            <div className="text-xl font-extrabold text-foreground tracking-tight">99.8%</div>
            <div className="text-[11px] text-muted-foreground font-medium truncate" title="System Uptime (Last 30 Days)">System Uptime (Last 30 Days)</div>
          </div>
        </div>
      </div>

      {/* 4. ROW 1: USAGE TREND | MODEL DISTRIBUTION | PREDICTIVE INSIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 4A. Platform AI Usage Trend (5 Cols) */}
        <div className="lg:col-span-5 bg-card rounded-2xl border border-border p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4.5 h-4.5 text-primary" />
              <h2 className="text-sm font-bold text-foreground">Platform AI Usage Trend</h2>
            </div>
            <select 
              value={trendRange}
              onChange={(e) => setTrendRange(e.target.value)}
              className="text-xs border border-border rounded-lg px-2 py-1 text-muted-foreground bg-secondary focus:outline-hidden"
            >
              <option>Last 30 Days</option>
              <option>Last 7 Days</option>
              <option>Last 3 Months</option>
            </select>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground mb-4 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-1)]"></span>
              AI Requests
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-6)]"></span>
              RAG Queries
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-5)]"></span>
              Predictions
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-3)]"></span>
              Analysis Jobs
            </span>
          </div>

          {/* Grouped Bar Visualizer */}
          <div className="h-44 flex items-end justify-between gap-2 pt-2 border-b border-border">
            {usageTrendData.map((item, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-0.5 h-36">
                  {/* AI Requests */}
                  <div 
                    style={{ height: `${(item.aiRequests / 50) * 100}%` }}
                    className="w-1.5 bg-[var(--chart-1)] rounded-t-xs transition-all group-hover:opacity-80"
                    title={`AI Requests: ${item.aiRequests}K`}
                  />
                  {/* RAG Queries */}
                  <div 
                    style={{ height: `${(item.ragQueries / 50) * 100}%` }}
                    className="w-1.5 bg-[var(--chart-6)] rounded-t-xs transition-all group-hover:opacity-80"
                    title={`RAG Queries: ${item.ragQueries}K`}
                  />
                  {/* Predictions */}
                  <div 
                    style={{ height: `${(item.predictions / 50) * 100}%` }}
                    className="w-1.5 bg-[var(--chart-5)] rounded-t-xs transition-all group-hover:opacity-80"
                    title={`Predictions: ${item.predictions}K`}
                  />
                  {/* Analysis Jobs */}
                  <div 
                    style={{ height: `${(item.analysis / 50) * 100}%` }}
                    className="w-1.5 bg-[var(--chart-3)] rounded-t-xs transition-all group-hover:opacity-80"
                    title={`Analysis Jobs: ${item.analysis}K`}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground mt-2 font-medium">{item.date}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-2 px-1">
            <span>0</span>
            <span>10K</span>
            <span>20K</span>
            <span>30K</span>
            <span>40K</span>
            <span>50K</span>
          </div>
        </div>

        {/* 4B. Model Distribution (4 Cols) */}
        <div className="lg:col-span-4 bg-card rounded-2xl border border-border p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4.5 h-4.5 text-primary" />
              <h2 className="text-sm font-bold text-foreground">Model Distribution</h2>
            </div>
          </div>

          <div className="flex items-center gap-4 py-2">
            {/* Donut Chart SVG */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--muted)" strokeWidth="16" />
                {/* LLM Models 25% (stroke-dasharray 60 180) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--chart-1)" strokeWidth="16" strokeDasharray="60 180" strokeDashoffset="0" />
                {/* ML Models 50% (stroke-dasharray 120 120) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--chart-6)" strokeWidth="16" strokeDasharray="120 120" strokeDashoffset="-60" />
                {/* NLP Models 16.7% (stroke-dasharray 40 200) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--chart-5)" strokeWidth="16" strokeDasharray="40 200" strokeDashoffset="-180" />
                {/* Anomaly Models 4.2% (stroke-dasharray 10 230) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--chart-3)" strokeWidth="16" strokeDasharray="10 230" strokeDashoffset="-220" />
                {/* Forecasting 4.2% (stroke-dasharray 10 230) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--chart-4)" strokeWidth="16" strokeDasharray="10 230" strokeDashoffset="-230" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-black text-foreground leading-tight">24</span>
                <span className="text-[10px] font-semibold text-muted-foreground">Models</span>
              </div>
            </div>

            {/* Legend Breakdown */}
            <div className="flex-1 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-1)]"></span>
                  LLM Models
                </span>
                <span className="font-bold text-foreground text-[11px]">25.0% (6)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-6)]"></span>
                  ML Models
                </span>
                <span className="font-bold text-foreground text-[11px]">50.0% (12)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-5)]"></span>
                  NLP Models
                </span>
                <span className="font-bold text-foreground text-[11px]">16.7% (4)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-3)]"></span>
                  Anomaly Models
                </span>
                <span className="font-bold text-foreground text-[11px]">4.2% (1)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-4)]"></span>
                  Forecasting
                </span>
                <span className="font-bold text-foreground text-[11px]">4.2% (1)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4C. Predictive Insights (3 Cols) */}
        <div className="lg:col-span-3 bg-card rounded-2xl border border-border p-4 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-primary" />
                <h2 className="text-sm font-bold text-foreground">Predictive Insights</h2>
              </div>
              <button 
                onClick={() => onNavigate('predictive-intel')}
                className="text-xs font-semibold text-primary hover:text-primary flex items-center gap-0.5"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Insight 1 */}
              <div 
                onClick={() => onNavigate('predictive-intel')}
                className="p-2.5 rounded-xl border border-border hover:border-primary/25 hover:bg-primary/10 transition-all cursor-pointer flex items-start gap-2.5"
              >
                <div className="w-7 h-7 rounded-lg bg-success/10 text-success flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-foreground font-medium leading-snug">
                    Community Certificate demand is predicted to increase by <strong className="text-success font-bold">~18%</strong> next month.
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 self-center" />
              </div>

              {/* Insight 2 */}
              <div 
                onClick={() => onNavigate('predictive-intel')}
                className="p-2.5 rounded-xl border border-border hover:border-amber-200 hover:bg-warning/10/30 transition-all cursor-pointer flex items-start gap-2.5"
              >
                <div className="w-7 h-7 rounded-lg bg-warning/10 text-warning flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-foreground font-medium leading-snug">
                    <strong className="text-warning font-bold">~1,240</strong> applications are at high risk of SLA delay (≥ 3 days).
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 self-center" />
              </div>

              {/* Insight 3 */}
              <div 
                onClick={() => onNavigate('predictive-intel')}
                className="p-2.5 rounded-xl border border-border hover:border-blue-200 hover:bg-info/10/30 transition-all cursor-pointer flex items-start gap-2.5"
              >
                <div className="w-7 h-7 rounded-lg bg-info/10 text-info flex items-center justify-center shrink-0 mt-0.5">
                  <Users className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-foreground font-medium leading-snug">
                    Workload is expected to increase by <strong className="text-info font-bold">~22%</strong> in Chennai and Kanchipuram districts.
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 self-center" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. ROW 2: SERVICE DEMAND FORECAST | CITIZEN SENTIMENT | SYSTEM HEALTH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 5A. Service Demand Forecast (4 Cols) */}
        <div className="lg:col-span-4 bg-card rounded-2xl border border-border p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4.5 h-4.5 text-primary" />
              <h2 className="text-sm font-bold text-foreground">Service Demand Forecast</h2>
            </div>
            <select 
              value={forecastHorizon}
              onChange={(e) => setForecastHorizon(e.target.value)}
              className="text-xs border border-border rounded-lg px-2 py-1 text-muted-foreground bg-secondary focus:outline-hidden"
            >
              <option>Next 3 Months</option>
              <option>Next 6 Months</option>
              <option>Next 30 Days</option>
            </select>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-muted-foreground mb-4 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[color-mix(in_oklab,var(--chart-1)_45%,transparent)]"></span>
              Historical
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-primary border border-primary"></span>
              Forecast
            </span>
          </div>

          {/* Forecast Chart */}
          <div className="h-40 flex items-end justify-between gap-4 px-3 pt-2 border-b border-border">
            {/* Oct */}
            <div className="flex-1 flex flex-col items-center justify-end h-full">
              <span className="text-[11px] font-bold text-foreground mb-1">24.8K</span>
              <div style={{ height: '60%' }} className="w-full bg-[color-mix(in_oklab,var(--chart-1)_45%,transparent)] rounded-t-md" />
              <span className="text-xs text-muted-foreground mt-2 font-medium">Oct</span>
            </div>

            {/* Nov */}
            <div className="flex-1 flex flex-col items-center justify-end h-full">
              <span className="text-[11px] font-bold text-foreground mb-1">26.3K</span>
              <div style={{ height: '66%' }} className="w-full bg-[color-mix(in_oklab,var(--chart-1)_45%,transparent)] rounded-t-md" />
              <span className="text-xs text-muted-foreground mt-2 font-medium">Nov</span>
            </div>

            {/* Dec */}
            <div className="flex-1 flex flex-col items-center justify-end h-full">
              <span className="text-[11px] font-bold text-foreground mb-1">28.7K</span>
              <div style={{ height: '74%' }} className="w-full bg-[color-mix(in_oklab,var(--chart-1)_45%,transparent)] rounded-t-md" />
              <span className="text-xs text-muted-foreground mt-2 font-medium">Dec</span>
            </div>

            {/* Jan (Forecast) */}
            <div className="flex-1 flex flex-col items-center justify-end h-full">
              <span className="text-[11px] font-black text-primary mb-1">33.9K</span>
              <div 
                style={{ 
                  height: '88%',
                  backgroundImage: 'repeating-linear-gradient(45deg, var(--chart-1), var(--chart-1) 4px, var(--primary) 4px, var(--primary) 8px)'
                }} 
                className="w-full rounded-t-md shadow-xs" 
              />
              <span className="text-[11px] text-primary mt-2 font-bold whitespace-nowrap">Jan (Forecast)</span>
            </div>
          </div>
        </div>

        {/* 5B. Citizen Sentiment (4 Cols) */}
        <div className="lg:col-span-4 bg-card rounded-2xl border border-border p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Smile className="w-4.5 h-4.5 text-primary" />
              <h2 className="text-sm font-bold text-foreground">Citizen Sentiment (This Month)</h2>
            </div>
          </div>

          <div className="flex items-center gap-4 py-2">
            {/* Donut Chart */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--muted)" strokeWidth="16" />
                {/* Positive 72.4% (stroke-dasharray 173 67) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--chart-5)" strokeWidth="16" strokeDasharray="173 67" strokeDashoffset="0" />
                {/* Neutral 16.8% (stroke-dasharray 40 200) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--chart-2)" strokeWidth="16" strokeDasharray="40 200" strokeDashoffset="-173" />
                {/* Negative 10.8% (stroke-dasharray 26 214) */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="var(--destructive)" strokeWidth="16" strokeDasharray="26 214" strokeDashoffset="-213" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-lg font-black text-foreground leading-tight">87,560</span>
                <span className="text-[10px] font-semibold text-muted-foreground">Feedback</span>
              </div>
            </div>

            {/* Sentiment Legend */}
            <div className="flex-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-foreground font-medium">
                  <span className="w-4 h-4 rounded-full bg-success/15 text-success flex items-center justify-center text-[10px]">😊</span>
                  Positive
                </span>
                <span className="font-bold text-foreground text-[11px]">72.4% (63,414)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-foreground font-medium">
                  <span className="w-4 h-4 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center text-[10px]">😐</span>
                  Neutral
                </span>
                <span className="font-bold text-foreground text-[11px]">16.8% (14,706)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-foreground font-medium">
                  <span className="w-4 h-4 rounded-full bg-destructive/15 text-destructive flex items-center justify-center text-[10px]">☹️</span>
                  Negative
                </span>
                <span className="font-bold text-foreground text-[11px]">10.8% (9,440)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5C. System & Integration Health (4 Cols) */}
        <div className="lg:col-span-4 bg-card rounded-2xl border border-border p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Server className="w-4.5 h-4.5 text-primary" />
              <h2 className="text-sm font-bold text-foreground">System & Integration Health</h2>
            </div>
            <button 
              onClick={() => onNavigate('infrastructure')}
              className="text-xs font-semibold text-primary hover:text-primary flex items-center gap-0.5"
            >
              <span>View Details</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Backend API */}
            <div className="p-2.5 rounded-xl border border-border bg-secondary/50 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-foreground block">Backend API</span>
                <span className="text-[10px] text-success font-medium">Operational</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </div>

            {/* Database */}
            <div className="p-2.5 rounded-xl border border-border bg-secondary/50 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-foreground block">Database</span>
                <span className="text-[10px] text-success font-medium">Operational</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </div>

            {/* Redis Cache */}
            <div className="p-2.5 rounded-xl border border-border bg-secondary/50 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-foreground block">Redis Cache</span>
                <span className="text-[10px] text-success font-medium">Operational</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </div>

            {/* AI Services */}
            <div className="p-2.5 rounded-xl border border-border bg-secondary/50 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-foreground block">AI Services</span>
                <span className="text-[10px] text-success font-medium">Operational</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </div>

            {/* Storage */}
            <div className="p-2.5 rounded-xl border border-border bg-secondary/50 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-foreground block">Storage</span>
                <span className="text-[10px] text-success font-medium">Operational</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </div>

            {/* Integrations */}
            <div className="p-2.5 rounded-xl border border-border bg-secondary/50 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-foreground block">Integrations</span>
                <span className="text-[10px] text-success font-medium">Operational</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </div>
          </div>
        </div>
      </div>

      {/* 6. ROW 3: RECENT AI ACTIVITIES & QUICK ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 6A. Recent AI Activities (7 Cols) */}
        <div className="lg:col-span-7 bg-card rounded-2xl border border-border p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4.5 h-4.5 text-primary" />
              <h2 className="text-sm font-bold text-foreground">Recent AI Activities</h2>
            </div>
            <button 
              onClick={() => onNavigate('governance-overview')}
              className="text-xs font-semibold text-primary hover:text-primary flex items-center gap-0.5"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border text-[11px] text-muted-foreground font-medium">
                  <th className="py-2 px-2">Time</th>
                  <th className="py-2 px-2">Activity</th>
                  <th className="py-2 px-2">Module</th>
                  <th className="py-2 px-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {/* Row 1 */}
                <tr className="hover:bg-secondary/60 transition-colors">
                  <td className="py-2.5 px-2 text-muted-foreground whitespace-nowrap font-medium">10:22 AM</td>
                  <td className="py-2.5 px-2 font-medium text-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
                    <span>Document indexed: G.O. Ms. No. 214</span>
                  </td>
                  <td className="py-2.5 px-2 text-muted-foreground">Knowledge Centre</td>
                  <td className="py-2.5 px-2 text-right">
                    <span className="inline-flex items-center gap-1 font-semibold text-[11px] text-success bg-success/10 px-2 py-0.5 rounded-full">
                      <Check className="w-3 h-3" />
                      Completed (2,340 chunks)
                    </span>
                  </td>
                </tr>

                {/* Row 2 */}
                <tr className="hover:bg-secondary/60 transition-colors">
                  <td className="py-2.5 px-2 text-muted-foreground whitespace-nowrap font-medium">10:05 AM</td>
                  <td className="py-2.5 px-2 font-medium text-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></span>
                    <span>Delay prediction job executed</span>
                  </td>
                  <td className="py-2.5 px-2 text-muted-foreground">Predictive Intelligence</td>
                  <td className="py-2.5 px-2 text-right">
                    <span className="inline-flex items-center gap-1 font-semibold text-[11px] text-success bg-success/10 px-2 py-0.5 rounded-full">
                      <Check className="w-3 h-3" />
                      Completed (1,42,390 records)
                    </span>
                  </td>
                </tr>

                {/* Row 3 */}
                <tr className="hover:bg-secondary/60 transition-colors">
                  <td className="py-2.5 px-2 text-muted-foreground whitespace-nowrap font-medium">09:48 AM</td>
                  <td className="py-2.5 px-2 font-medium text-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
                    <span>Anomaly alert generated (Batch-112)</span>
                  </td>
                  <td className="py-2.5 px-2 text-muted-foreground">Fraud Intelligence</td>
                  <td className="py-2.5 px-2 text-right">
                    <span className="inline-flex items-center gap-1 font-semibold text-[11px] text-warning bg-warning/10 px-2 py-0.5 rounded-full">
                      <AlertTriangle className="w-3 h-3" />
                      Under Review (12 alerts)
                    </span>
                  </td>
                </tr>

                {/* Row 4 */}
                <tr className="hover:bg-secondary/60 transition-colors">
                  <td className="py-2.5 px-2 text-muted-foreground whitespace-nowrap font-medium">09:30 AM</td>
                  <td className="py-2.5 px-2 font-medium text-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0"></span>
                    <span>Sentiment analysis completed (Tamil)</span>
                  </td>
                  <td className="py-2.5 px-2 text-muted-foreground">Citizen Sentiment</td>
                  <td className="py-2.5 px-2 text-right">
                    <span className="inline-flex items-center gap-1 font-semibold text-[11px] text-success bg-success/10 px-2 py-0.5 rounded-full">
                      <Check className="w-3 h-3" />
                      Completed (8,560 feedbacks)
                    </span>
                  </td>
                </tr>

                {/* Row 5 */}
                <tr className="hover:bg-secondary/60 transition-colors">
                  <td className="py-2.5 px-2 text-muted-foreground whitespace-nowrap font-medium">09:10 AM</td>
                  <td className="py-2.5 px-2 font-medium text-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0"></span>
                    <span>Model v2.3 evaluation run</span>
                  </td>
                  <td className="py-2.5 px-2 text-muted-foreground">AI Model Management</td>
                  <td className="py-2.5 px-2 text-right">
                    <span className="inline-flex items-center gap-1 font-semibold text-[11px] text-success bg-success/10 px-2 py-0.5 rounded-full">
                      <Check className="w-3 h-3" />
                      Completed (F1: 0.92)
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 6B. Quick Actions (5 Cols - 8 action buttons) */}
        <div className="lg:col-span-5 bg-card rounded-2xl border border-border p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-primary" />
              <h2 className="text-sm font-bold text-foreground">Quick Actions</h2>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {/* 1. Upload Document */}
            <button
              onClick={() => onQuickAction('upload-document')}
              className="p-3 rounded-xl border border-border hover:border-primary/25 hover:bg-primary/10 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground leading-tight">Upload Document</span>
            </button>

            {/* 2. Search Knowledge */}
            <button
              onClick={() => onQuickAction('search-knowledge')}
              className="p-3 rounded-xl border border-border hover:border-blue-200 hover:bg-info/10/40 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-info/10 text-info flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                <Search className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground leading-tight">Search Knowledge</span>
            </button>

            {/* 3. Run Prediction */}
            <button
              onClick={() => onQuickAction('run-prediction')}
              className="p-3 rounded-xl border border-border hover:border-green-200 hover:bg-success/10/40 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground leading-tight">Run Prediction</span>
            </button>

            {/* 4. Review Anomalies */}
            <button
              onClick={() => onQuickAction('review-anomalies')}
              className="p-3 rounded-xl border border-border hover:border-destructive/25 hover:bg-destructive/10/40 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground leading-tight">Review Anomalies</span>
            </button>

            {/* 5. View Transparency */}
            <button
              onClick={() => onNavigate('public-transparency')}
              className="p-3 rounded-xl border border-border hover:border-cyan-200 hover:bg-cyan-50/40 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground leading-tight">View Transparency</span>
            </button>

            {/* 6. Generate Report */}
            <button
              onClick={() => onQuickAction('generate-report')}
              className="p-3 rounded-xl border border-border hover:border-primary/25 hover:bg-primary/10 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground leading-tight">Generate Report</span>
            </button>

            {/* 7. Manage AI Models */}
            <button
              onClick={() => onQuickAction('manage-models')}
              className="p-3 rounded-xl border border-border hover:border-orange-200 hover:bg-orange-50/40 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                <Cpu className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground leading-tight">Manage AI Models</span>
            </button>

            {/* 8. System Monitoring */}
            <button
              onClick={() => onNavigate('infrastructure')}
              className="p-3 rounded-xl border border-border hover:border-blue-200 hover:bg-info/10/40 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-info/10 text-info flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
                <Server className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-foreground leading-tight">System Monitoring</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
