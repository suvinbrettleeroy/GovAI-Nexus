import React from 'react';
import { Youtube, Facebook, Instagram, Linkedin, Phone, Mail } from 'lucide-react';
import { BrandLogo } from '@/components/ui/brand-logo';

interface FooterProps {
  language: 'en' | 'ta';
  onNavigatePage: (page: any) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigatePage }) => {
  const link = (label: string, page: any) => (
    <li key={label}>
      <button
        onClick={() => onNavigatePage(page)}
        className="text-background/55 dark:text-muted-foreground hover:text-primary transition-colors text-left cursor-pointer group"
      >
        <span className="group-hover:translate-x-0.5 transition-transform inline-block">{label}</span>
      </button>
    </li>
  );

  return (
    <footer className="w-full bg-foreground dark:bg-card text-background dark:text-card-foreground relative overflow-hidden">

      {/* Tamil Nadu cultural silhouette */}
      <div
        className="absolute bottom-10 left-0 w-full overflow-hidden pointer-events-none opacity-[0.07] select-none"
        aria-hidden="true"
      >
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-full h-16 fill-primary">
          {/* simplified gopuram/temple skyline silhouette */}
          <rect x="0" y="80" width="1440" height="40" />
          {[80, 240, 400, 600, 760, 920, 1100, 1260, 1380].map((x, i) => (
            <g key={i} transform={`translate(${x},0)`}>
              <rect x="-15" y="50" width="30" height="30" />
              <polygon points="-20,50 0,20 20,50" />
              <polygon points="-14,20 0,0 14,20" />
              <polygon points="-8,0 0,-12 8,0" />
            </g>
          ))}
          {[160, 320, 500, 680, 840, 1000, 1180, 1340].map((x, i) => (
            <g key={`t${i}`} transform={`translate(${x},20)`}>
              <rect x="-8" y="45" width="16" height="15" />
              <polygon points="-10,45 0,25 10,45" />
              <polygon points="-6,25 0,10 6,25" />
            </g>
          ))}
        </svg>
      </div>

      {/* soft brand wash */}
      <div className="absolute inset-0 bg-mesh opacity-[0.18] pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-10 pb-6">

        {/* Five columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 pb-8 border-b border-background/15 dark:border-border">

          {/* Col 1 — Brand */}
          <div className="col-span-2 md:col-span-1">
            <div
              onClick={() => onNavigatePage('home')}
              className="flex items-center gap-2.5 mb-3 cursor-pointer group w-fit"
            >
              <div className="group-hover:scale-105 transition-transform shrink-0">
                <BrandLogo size={40} />
              </div>
              <div>
                <div className="text-base font-black leading-tight font-heading">
                  GovAI <span className="text-primary">Nexus</span>
                </div>
                <p className="text-[10px] text-background/55 dark:text-muted-foreground">Tamil Nadu Government</p>
                <p className="text-[9px] text-background/40 dark:text-muted-foreground/70">Digital Governance Platform</p>
              </div>
            </div>
            <p className="text-xs text-background/45 dark:text-muted-foreground leading-relaxed">
              A unified, AI-powered digital platform for government schemes, services, certificates, and citizen support across Tamil Nadu.
            </p>
          </div>

          {/* Col 2 — Quick Links */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest mb-3">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              {link('About Us', 'about')}
              {link('Services', 'services')}
              {link('Departments', 'services')}
              {link('Announcements', 'public-info')}
              {link('Schemes', 'schemes')}
              {link('Transparency', 'transparency')}
            </ul>
          </div>

          {/* Col 3 — Support */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest mb-3">Support</h4>
            <ul className="space-y-2 text-xs text-background/55 dark:text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>1800-425-6000</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <span className="break-all">support@govainexus.tn.gov.in</span>
              </li>
              {link('Help Center / FAQs', 'contact')}
              {link('Citizen User Guide', 'contact')}
              {link('Technical Support', 'contact')}
            </ul>
          </div>

          {/* Col 4 — Policies */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest mb-3">Policies</h4>
            <ul className="space-y-2 text-xs">
              {link('Privacy Policy', 'about')}
              {link('Terms & Conditions', 'about')}
              {link('Accessibility', 'about')}
              {link('Website Disclaimer', 'about')}
            </ul>
          </div>

          {/* Col 5 — Follow Us */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest mb-3">Follow Us</h4>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { icon: Youtube, label: 'YouTube', href: '#youtube' },
                { icon: null, label: 'X', href: '#x', text: '𝕏' },
                { icon: Facebook, label: 'Facebook', href: '#facebook' },
                { icon: Instagram, label: 'Instagram', href: '#instagram' },
                { icon: Linkedin, label: 'LinkedIn', href: '#linkedin' },
              ].map(social => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-8 h-8 rounded-full border border-background/20 dark:border-border hover:border-primary hover:bg-primary/15 flex items-center justify-center transition-all hover:-translate-y-0.5"
                >
                  {social.icon ? (
                    <social.icon className="w-3.5 h-3.5" />
                  ) : (
                    <span className="text-xs font-bold">{social.text}</span>
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-background/45 dark:text-muted-foreground">
          <p>© 2026 Government of Tamil Nadu. All Rights Reserved.</p>
          <div className="flex items-center gap-3">
            <span className="text-background/25 dark:text-border">|</span>
            <span>A Tamil Nadu Government Initiative</span>
            <span className="text-background/25 dark:text-border">|</span>
            <span className="text-primary font-bold">GovAI Nexus v1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
