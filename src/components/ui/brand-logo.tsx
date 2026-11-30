import * as React from 'react';
import { cn } from '@/lib/utils';
import logoImg from '../../assets/images/govai_nexus_logo.jpg';

interface BrandLogoProps {
  size?: number;
  className?: string;
  /** Renders a non-interactive mark (no ripple, no press state). */
  static?: boolean;
}

/**
 * The circular GovAI Nexus seal.
 *
 * On click it emits a ring ripple and gives the mark a short spin. The ripple is
 * keyed so repeated clicks restart it instead of being swallowed by the running
 * animation, and the whole effect is skipped for reduced-motion users.
 */
export function BrandLogo({ size = 46, className, static: isStatic = false }: BrandLogoProps) {
  const [ripples, setRipples] = React.useState<number[]>([]);
  const [spinning, setSpinning] = React.useState(false);
  const calm = React.useRef(false);

  React.useEffect(() => {
    calm.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const burst = React.useCallback(() => {
    if (isStatic || calm.current) return;
    const id = Date.now();
    setRipples((r) => [...r, id]);
    setSpinning(true);
    window.setTimeout(() => setRipples((r) => r.filter((x) => x !== id)), 650);
    window.setTimeout(() => setSpinning(false), 700);
  }, [isStatic]);

  return (
    <span
      onPointerDown={burst}
      style={{ width: size, height: size }}
      className={cn(
        'relative inline-grid shrink-0 place-items-center rounded-full',
        !isStatic && 'transition-transform duration-200 active:scale-90',
        className
      )}
    >
      {/* Ripples sit behind the mark so they read as emanating from it. */}
      {ripples.map((id) => (
        <span
          key={id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary/70 animate-logo-ripple"
        />
      ))}

      {/* Tricolour rim, echoing the seal's own border. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[conic-gradient(from_180deg,var(--chart-3),var(--chart-5),var(--primary),var(--chart-3))] opacity-90"
      />

      <img
        src={logoImg}
        alt="GovAI Nexus — AI-Powered Digital Governance Platform for Tamil Nadu"
        width={size}
        height={size}
        className={cn(
          'relative z-10 rounded-full object-cover bg-white',
          'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
          spinning && 'rotate-[360deg]'
        )}
        style={{ width: size - 4, height: size - 4 }}
        draggable={false}
      />
    </span>
  );
}
