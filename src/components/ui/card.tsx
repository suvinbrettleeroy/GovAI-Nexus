import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const cardVariants = cva(
  'text-card-foreground flex flex-col rounded-xl transition-all duration-300',
  {
    variants: {
      variant: {
        default: 'bg-card border border-border shadow-[var(--shadow-sm)]',
        glass: 'glass glass-sheen',
        elevated: 'bg-card border border-border shadow-[var(--shadow-md)]',
        outline: 'bg-transparent border border-border',
        gradient:
          'border border-border/60 bg-[linear-gradient(145deg,color-mix(in_oklab,var(--primary)_9%,var(--card)),var(--card))]',
      },
      interactive: {
        true: 'elevate hover:border-primary/35 cursor-pointer',
        false: '',
      },
    },
    defaultVariants: { variant: 'default', interactive: false },
  }
);

function Card({
  className,
  variant,
  interactive,
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof cardVariants>) {
  return (
    <div
      data-slot="card"
      className={cn(cardVariants({ variant, interactive }), className)}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-header" className={cn('flex flex-col gap-1.5 p-5', className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-title" className={cn('font-heading font-bold leading-tight', className)} {...props} />;
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-description" className={cn('text-muted-foreground text-sm', className)} {...props} />;
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-action" className={cn('ml-auto', className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('p-5 pt-0', className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={cn('flex items-center p-5 pt-0', className)} {...props} />;
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent, cardVariants };
