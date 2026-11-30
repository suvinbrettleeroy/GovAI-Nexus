import * as React from 'react';
import { cn } from '@/lib/utils';

type Direction = 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';

interface RevealProps extends React.ComponentProps<'div'> {
  /** Entry direction. */
  direction?: Direction;
  /** Stagger offset in ms, for siblings revealed together. */
  delay?: number;
  /** Fraction of the element that must be visible before it reveals. */
  threshold?: number;
  /** Reveal once and stay (default) or re-animate on every entry. */
  once?: boolean;
  as?: React.ElementType;
}

const HIDDEN: Record<Direction, string> = {
  up: 'translate-y-8',
  down: '-translate-y-8',
  left: 'translate-x-8',
  right: '-translate-x-8',
  scale: 'scale-95',
  none: '',
};

/**
 * Reveals children when they scroll into view.
 *
 * Uses IntersectionObserver + CSS transitions rather than a animation library:
 * the whole page is static content, so there is nothing to interpolate per frame.
 * Falls back to visible-on-mount for reduced-motion users and for browsers
 * without IntersectionObserver, so content is never trapped behind an animation.
 */
export function Reveal({
  direction = 'up',
  delay = 0,
  threshold = 0.15,
  once = true,
  as: Tag = 'div',
  className,
  children,
  style,
  ...props
}: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        // Reveal when the element enters, and also when it is already past the
        // top of the viewport: dragging the scrollbar or jumping to an anchor
        // can skip a section entirely, and it must not be left invisible.
        const scrolledPast = entry.boundingClientRect.bottom < 0;
        if (entry.isIntersecting || scrolledPast) {
          setShown(true);
          if (once) obs.disconnect();
        } else if (!once) {
          setShown(false);
        }
      },
      // The huge top margin extends the observer root far above the viewport, so
      // anything already scrolled past counts as intersecting and reveals even
      // when a scrollbar drag skipped it. The negative bottom margin still holds
      // back content that has not been reached yet.
      { threshold, rootMargin: '100000px 0px -10% 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold, once]);

  return (
    <Tag
      ref={ref}
      className={cn(
        'transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]',
        shown ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : cn('opacity-0', HIDDEN[direction]),
        className
      )}
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms', ...style }}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Thin progress bar showing how far the page has been scrolled. */
export function ScrollProgress({ className }: { className?: string }) {
  const [pct, setPct] = React.useState(0);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setPct(max > 0 ? Math.min(100, (doc.scrollTop / max) * 100) : 0);
    };
    const onScroll = () => {
      // Coalesce scroll events into one paint.
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      className={cn('fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent pointer-events-none', className)}
      aria-hidden="true"
    >
      <div
        className="h-full origin-left bg-[linear-gradient(90deg,var(--primary),oklch(0.62_0.2_330),var(--accent))] transition-[width] duration-150 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Scroll-to-top control that appears once the user has scrolled past a screen. */
export function BackToTop() {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className={cn(
        'fixed bottom-6 left-6 z-50 grid size-11 place-items-center rounded-full',
        'glass text-foreground shadow-[var(--shadow-md)] transition-all duration-300',
        'hover:shadow-glow hover:-translate-y-0.5 active:scale-95',
        'focus-visible:ring-[3px] focus-visible:ring-ring/40 outline-none',
        visible ? 'opacity-100 translate-y-0' : 'pointer-events-none opacity-0 translate-y-3'
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-4">
        <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/**
 * Translates children slowly as the page scrolls, for background layers.
 * Disabled under reduced motion.
 */
export function Parallax({
  speed = 0.2,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & { speed?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      // Offset is measured from the element's centre to the viewport centre, so
      // it is ~0 when the element sits mid-screen and only grows as it travels
      // away. This keeps the on-screen shift to roughly `speed * viewport`,
      // whether the element is at the top of the page or deep down it — an
      // absolute `rect.top` would fling far-down elements hundreds of px out.
      const vh = window.innerHeight;
      const delta = rect.top + rect.height / 2 - vh / 2;
      // Clamp to one viewport so an element resting far off-screen never carries
      // a huge transform; the shift is ~0 at centre and caps at `speed * vh`.
      const clamped = Math.max(-vh, Math.min(vh, delta));
      el.style.transform = `translate3d(0, ${clamped * -speed}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [speed]);

  return (
    <div ref={ref} className={cn('will-change-transform', className)} {...props}>
      {children}
    </div>
  );
}
