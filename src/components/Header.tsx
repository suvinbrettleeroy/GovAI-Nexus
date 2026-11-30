import React, { useState, useEffect } from 'react';
import {
  User, ChevronDown, Search, LogOut,
  Accessibility, Home, Menu, X, LogIn, UserPlus
} from 'lucide-react';
import { PortalType, PublicPage, AuthUser } from '../types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { BrandLogo } from '@/components/ui/brand-logo';

interface HeaderProps {
  currentPortal: PortalType;
  onSelectPortal: (portal: PortalType) => void;
  currentPublicPage: PublicPage;
  onSelectPublicPage: (page: PublicPage) => void;
  language: 'en' | 'ta';
  onToggleLanguage: (lang: 'en' | 'ta') => void;
  fontSize: number;
  onAdjustFontSize: (delta: number) => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  onOpenAIAssistant: () => void;
  currentUser?: AuthUser | null;
  onOpenAuth?: (portal?: PortalType, mode?: 'login' | 'signup') => void;
  onLogout?: () => void;
}

/* ─── TN Emblem ──────────────────────────────────────────────────────────
   Official state seal artwork — its fills are prescribed colours, not
   theme tokens, so they stay fixed across light and dark. */


export const Header: React.FC<HeaderProps> = ({
  currentPortal,
  onSelectPortal,
  currentPublicPage,
  onSelectPublicPage,
  language,
  onToggleLanguage,
  onAdjustFontSize,
  highContrast,
  onToggleHighContrast,
  currentUser = null,
  onOpenAuth,
  onLogout,
}) => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggle = (key: string) => setActiveDropdown(p => (p === key ? null : key));
  const closeAll = () => { setActiveDropdown(null); setMobileOpen(false); };

  /* ── dropdown data ───────────────────────────────────────────────── */
  const dropdowns: Record<string, { label: string; page: PublicPage }[]> = {
    about: [
      { label: 'About Tamil Nadu', page: 'about' },
      { label: 'About GovAI Nexus', page: 'about' },
      { label: 'Vision & Mission', page: 'about' },
    ],
    departments: [
      { label: 'Revenue & Disaster Management', page: 'services' },
      { label: 'Social Welfare & Women Empowerment', page: 'services' },
      { label: 'Transport & Road Safety', page: 'services' },
      { label: 'Housing & Urban Development', page: 'services' },
      { label: 'All Departments (56)', page: 'services' },
    ],
    announcements: [
      { label: 'Latest Announcements', page: 'public-info' },
      { label: 'Government Orders (G.O.s)', page: 'public-info' },
      { label: 'Public Transparency', page: 'transparency' },
      { label: 'Open Data & Datasets', page: 'transparency' },
    ],
  };

  // `short` is used below 2xl: the full label is wide enough to push the
  // centred nav into the brand and the language toggle on 1280–1440 screens.
  const navLinks = [
    { key: 'home',          label: 'Home',                        short: 'Home',         page: 'home' as PublicPage },
    { key: 'about',         label: 'About',                       short: 'About',        page: 'about' as PublicPage,       dd: true },
    { key: 'departments',   label: 'Departments',                 short: 'Departments',  page: 'services' as PublicPage,    dd: true },
    { key: 'schemes',       label: 'Schemes',                     short: 'Schemes',      page: 'schemes' as PublicPage },
    { key: 'services',      label: 'Services',                    short: 'Services',     page: 'services' as PublicPage },
    { key: 'announcements', label: 'Announcements/Transparency',  short: 'Transparency', page: 'public-info' as PublicPage, dd: true },
  ];

  const isActive = (page: PublicPage) =>
    currentPortal === 'public' && currentPublicPage === page;

  return (
    <header
      className={cn(
        'w-full sticky top-0 z-50 transition-shadow duration-300',
        scrolled ? 'shadow-[var(--shadow-md)]' : 'shadow-[var(--shadow-xs)]'
      )}
    >
      {/* ════════════════════════════════════════════════════════════════
          ROW 1 — ACCESSIBILITY / UTILITY BAR
      ════════════════════════════════════════════════════════════════ */}
      <div className="bg-foreground dark:bg-card border-b border-background/10 dark:border-border">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-[5px] flex items-center justify-between gap-4 text-[11px] text-background/65 dark:text-muted-foreground">

          {/* left links */}
          <div className="flex items-center gap-4">
            <a
              href="#main-content"
              className="hover:text-background dark:hover:text-foreground transition-colors"
            >
              Skip to Main Content
            </a>
            <span className="text-background/25 dark:text-border hidden sm:block">|</span>
            <button className="hidden sm:block hover:text-background dark:hover:text-foreground transition-colors cursor-pointer">
              Screen Reader
            </button>
            <span className="text-background/25 dark:text-border hidden sm:block">|</span>
            <button
              onClick={onToggleHighContrast}
              className="hidden sm:flex items-center gap-1 hover:text-background dark:hover:text-foreground transition-colors cursor-pointer"
            >
              <Accessibility className="w-3 h-3" />
              Accessibility
            </button>
          </div>

          {/* right: font controls + contrast + theme */}
          <div className="flex items-center gap-2.5">
            {/* font size */}
            <div className="flex items-center gap-0.5 border border-background/20 dark:border-border rounded-md px-2 py-0.5">
              <button
                onClick={() => onAdjustFontSize(-1)}
                className="hover:text-background dark:hover:text-foreground cursor-pointer font-bold text-[10px] px-0.5"
                title="Decrease font"
                aria-label="Decrease font size"
              >A-</button>
              <span className="text-background/25 dark:text-border mx-1">|</span>
              <button
                onClick={() => onAdjustFontSize(0)}
                className="hover:text-background dark:hover:text-foreground cursor-pointer font-bold text-[11px] px-0.5"
                title="Reset font"
                aria-label="Reset font size"
              >A</button>
              <span className="text-background/25 dark:text-border mx-1">|</span>
              <button
                onClick={() => onAdjustFontSize(1)}
                className="hover:text-background dark:hover:text-foreground cursor-pointer font-bold text-[13px] px-0.5"
                title="Increase font"
                aria-label="Increase font size"
              >A+</button>
            </div>

            {/* contrast pill */}
            <button
              onClick={onToggleHighContrast}
              title="Toggle contrast"
              aria-label="Toggle high contrast"
              aria-pressed={highContrast}
              className={cn(
                'w-11 h-5 rounded-full flex items-center transition-colors cursor-pointer border',
                highContrast
                  ? 'bg-primary border-primary justify-end pr-0.5'
                  : 'bg-background/15 dark:bg-secondary border-background/25 dark:border-border justify-start pl-0.5'
              )}
            >
              <div className="w-4 h-4 rounded-full bg-background shadow-[var(--shadow-xs)]" />
            </button>

            {/* light / dark theme */}
            <ThemeToggle className="size-6 rounded-md border-background/20 bg-background/10 text-background hover:bg-background/20 hover:border-background/35 dark:border-border dark:bg-background/60 dark:text-foreground" />
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          ROW 2 — MAIN NAV BAR
      ════════════════════════════════════════════════════════════════ */}
      <div
        className={cn(
          'border-b transition-all duration-300',
          scrolled ? 'glass border-border/60' : 'bg-card border-border'
        )}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-[62px] gap-3">

            {/* ── BRAND ─────────────────────────────────────────────── */}
            <button
              onClick={() => { onSelectPortal('public'); onSelectPublicPage('home'); closeAll(); }}
              className="flex items-center gap-3 cursor-pointer group shrink-0 outline-none rounded-lg"
              aria-label="GovAI Nexus Home"
            >
              <div className="group-hover:scale-105 transition-transform duration-200">
                <BrandLogo size={46} />
              </div>

              <div className="hidden sm:block w-px h-9 bg-border mx-0.5" />

              <div className="text-left leading-none min-w-0">
                <div className="text-[19px] 2xl:text-[22px] font-black tracking-tight text-foreground leading-tight font-heading whitespace-nowrap">
                  GovAI <span className="text-gradient">Nexus</span>
                </div>
                <div className="text-[11px] font-semibold text-muted-foreground tracking-tight mt-[1px] whitespace-nowrap">
                  Tamil Nadu Government
                </div>
                {/* Third line is detail, not identity — dropped when space is tight. */}
                <div className="hidden 2xl:block text-[9.5px] font-medium text-muted-foreground/70 tracking-tight mt-[1px] whitespace-nowrap">
                  Digital Governance Platform
                </div>
              </div>
            </button>

            {/* ── CENTER NAV ────────────────────────────────────────── */}
            {/* min-w-0 + overflow-hidden keep a centred flex row from spilling
                over the brand and the language toggle when space is tight. */}
            <nav
              className="hidden xl:flex items-center gap-0 2xl:gap-0.5 flex-1 min-w-0 justify-center overflow-hidden"
              aria-label="Main navigation"
            >
              {navLinks.map(item => (
                <div key={item.key} className="relative">
                  {item.dd ? (
                    <>
                      <button
                        onClick={() => toggle(item.key)}
                        onBlur={() => setTimeout(() => setActiveDropdown(null), 180)}
                        aria-expanded={activeDropdown === item.key}
                        aria-haspopup="menu"
                        className={cn(
                          'flex items-center gap-[3px] px-2.5 2xl:px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap',
                          activeDropdown === item.key || isActive(item.page)
                            ? 'text-primary bg-primary/10'
                            : 'text-foreground/80 hover:text-primary hover:bg-secondary'
                        )}
                      >
                        {item.short}
                        <ChevronDown
                          className={cn(
                            'w-3.5 h-3.5 text-current transition-transform duration-200',
                            activeDropdown === item.key && 'rotate-180'
                          )}
                        />
                      </button>

                      {activeDropdown === item.key && (
                        <div
                          role="menu"
                          className="absolute top-[calc(100%+6px)] left-0 bg-popover text-popover-foreground rounded-2xl shadow-[var(--shadow-lg)] border border-border py-1.5 z-50 min-w-[220px] animate-scale-in origin-top-left"
                        >
                          {dropdowns[item.key]?.map(dd => (
                            <button
                              key={dd.label}
                              role="menuitem"
                              onMouseDown={() => { onSelectPortal('public'); onSelectPublicPage(dd.page); closeAll(); }}
                              className="w-full text-left px-4 py-2.5 text-[12.5px] font-medium text-foreground/80 hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
                            >
                              {dd.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() => { onSelectPortal('public'); onSelectPublicPage(item.page); closeAll(); }}
                      className={cn(
                        'flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-lg text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap',
                        item.key === 'home' && isActive('home')
                          ? 'bg-[linear-gradient(120deg,var(--primary),oklch(0.56_0.21_312))] text-primary-foreground shadow-[var(--shadow-sm)]'
                          : isActive(item.page)
                            ? 'text-primary bg-primary/10'
                            : 'text-foreground/80 hover:text-primary hover:bg-secondary'
                      )}
                    >
                      {item.key === 'home' && <Home className="w-3.5 h-3.5 shrink-0" />}
                      {item.label}
                    </button>
                  )}
                </div>
              ))}

              {/* search icon */}
              <button
                onClick={() => { onSelectPortal('public'); onSelectPublicPage('services'); }}
                className="hidden 2xl:block p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary transition-colors cursor-pointer ml-0.5"
                title="Search"
                aria-label="Search services"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>
            </nav>

            {/* ── RIGHT: LANGUAGE + PORTAL BUTTONS ─────────────────── */}
            <div className="flex items-center gap-2 shrink-0">

              {/* Language toggle */}
              <div className="hidden lg:flex items-center rounded-lg border border-border overflow-hidden text-[12.5px] font-semibold">
                <button
                  onClick={() => onToggleLanguage('en')}
                  aria-pressed={language === 'en'}
                  className={cn(
                    'px-2.5 2xl:px-3 py-[7px] leading-none transition-colors cursor-pointer',
                    language === 'en'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground bg-card hover:bg-secondary'
                  )}
                >
                  English
                </button>
                <div className="w-px h-5 bg-border" />
                <button
                  onClick={() => onToggleLanguage('ta')}
                  aria-pressed={language === 'ta'}
                  className={cn(
                    'px-2.5 2xl:px-3 py-[7px] leading-none font-tamil transition-colors cursor-pointer',
                    language === 'ta'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground bg-card hover:bg-secondary'
                  )}
                >
                  தமிழ்
                </button>
              </div>

              {/* Login / Sign Up. The portal is chosen inside the auth modal,
                  which already carries a selector for all five portals. */}
              {!currentUser && (
                <div className="hidden lg:flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onOpenAuth ? onOpenAuth('citizen', 'login') : onSelectPortal('citizen')}
                    className="rounded-full px-4 text-[12.5px]"
                  >
                    <LogIn className="w-[14px] h-[14px] shrink-0" />
                    {language === 'ta' ? 'உள்நுழைவு' : 'Login'}
                  </Button>
                  <Button
                    size="sm"
                    variant="gradient"
                    onClick={() => onOpenAuth ? onOpenAuth('citizen', 'signup') : onSelectPortal('citizen')}
                    className="rounded-full px-4 text-[12.5px]"
                  >
                    <UserPlus className="w-[14px] h-[14px] shrink-0" />
                    {language === 'ta' ? 'பதிவு' : 'Sign Up'}
                  </Button>
                </div>
              )}

              {/* Logged-in user chip */}
              {currentUser && (
                <div className="relative">
                  <button
                    onClick={() => toggle('user')}
                    aria-expanded={activeDropdown === 'user'}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[linear-gradient(120deg,var(--primary),oklch(0.56_0.21_312))] text-primary-foreground text-xs font-semibold shadow-[var(--shadow-sm)] cursor-pointer transition-all hover:brightness-110"
                  >
                    <span className="w-5 h-5 rounded-full bg-background/25 flex items-center justify-center font-black text-[10px]">
                      {currentUser.name.charAt(0)}
                    </span>
                    <span className="max-w-[96px] truncate hidden sm:block">{currentUser.name}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {activeDropdown === 'user' && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-56 bg-popover text-popover-foreground rounded-2xl shadow-[var(--shadow-lg)] border border-border py-3 z-50 animate-scale-in origin-top-right"
                    >
                      <div className="px-4 pb-3 mb-1 border-b border-border">
                        <p className="font-bold text-foreground text-sm truncate">{currentUser.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{currentUser.email}</p>
                        <Badge variant="secondary" className="mt-1.5 uppercase text-primary bg-primary/10">
                          {currentUser.role}
                        </Badge>
                      </div>
                      <button
                        role="menuitem"
                        onClick={() => { if (onLogout) onLogout(); closeAll(); }}
                        className="w-full px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Log Out
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile/tablet hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="xl:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>{/* end main row */}
        </div>

        {/* ── MOBILE DRAWER ───────────────────────────────────────────── */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-border bg-card animate-fade-in">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 space-y-0.5">
              {navLinks.map(item => (
                <button
                  key={item.key}
                  onClick={() => { onSelectPortal('public'); onSelectPublicPage(item.page); closeAll(); }}
                  className={cn(
                    'w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer',
                    isActive(item.page)
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground/80 hover:bg-secondary'
                  )}
                >
                  {item.label}
                </button>
              ))}

              {/* Login / Sign Up */}
              {!currentUser && (
                <div className="pt-2 pb-1 grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { if (onOpenAuth) onOpenAuth('citizen', 'login'); closeAll(); }}
                    className="rounded-xl py-2.5 h-auto text-xs"
                  >
                    <LogIn className="w-[14px] h-[14px] shrink-0" />
                    {language === 'ta' ? 'உள்நுழைவு' : 'Login'}
                  </Button>
                  <Button
                    size="sm"
                    variant="gradient"
                    onClick={() => { if (onOpenAuth) onOpenAuth('citizen', 'signup'); closeAll(); }}
                    className="rounded-xl py-2.5 h-auto text-xs"
                  >
                    <UserPlus className="w-[14px] h-[14px] shrink-0" />
                    {language === 'ta' ? 'பதிவு' : 'Sign Up'}
                  </Button>
                </div>
              )}

              {/* language */}
              <div className="flex items-center gap-2 pt-1 pb-2">
                <Button
                  variant={language === 'en' ? 'default' : 'secondary'}
                  onClick={() => onToggleLanguage('en')}
                  className="flex-1 rounded-xl"
                >
                  English
                </Button>
                <Button
                  variant={language === 'ta' ? 'default' : 'secondary'}
                  onClick={() => onToggleLanguage('ta')}
                  className="flex-1 rounded-xl font-tamil"
                >
                  தமிழ்
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
