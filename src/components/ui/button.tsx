import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/45 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-sm hover:shadow-glow hover:brightness-110',
        gradient:
          'text-primary-foreground shadow-sm bg-[linear-gradient(120deg,var(--primary)_0%,oklch(0.56_0.21_312)_52%,oklch(0.62_0.2_330)_100%)] hover:shadow-glow hover:brightness-110',
        accent:
          'bg-accent text-accent-foreground shadow-sm hover:brightness-105 hover:shadow-md',
        destructive:
          'bg-destructive text-destructive-foreground shadow-sm hover:brightness-110',
        success:
          'bg-success text-success-foreground shadow-sm hover:brightness-110',
        outline:
          'border border-border bg-background/60 hover:bg-secondary hover:border-primary/40',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/70',
        ghost:
          'hover:bg-secondary hover:text-secondary-foreground',
        glass:
          'glass text-foreground hover:brightness-105 hover:shadow-md',
        link:
          'text-primary underline-offset-4 hover:underline',
      },
      size: {
        xs: 'h-7 gap-1 rounded-md px-2.5 text-[11px] [&_svg:not([class*="size-"])]:size-3',
        sm: 'h-8 rounded-md px-3 text-xs',
        default: 'h-10 px-4',
        lg: 'h-12 rounded-xl px-6 text-base',
        xl: 'h-14 rounded-xl px-8 text-base',
        icon: 'size-10',
        'icon-sm': 'size-8 rounded-md',
        'icon-xs': 'size-7 rounded-md [&_svg:not([class*="size-"])]:size-3.5',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export interface ButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
