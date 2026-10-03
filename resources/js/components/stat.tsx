import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Label, value and an optional delta in percent (DESIGN.md: Stat). */
export function Stat({
    label,
    value,
    delta,
    className,
}: {
    label: ReactNode;
    value: ReactNode;
    delta?: number;
    className?: string;
}) {
    return (
        <div className={cn('flex flex-col gap-1', className)}>
            <span className="text-xs font-medium text-muted-foreground">
                {label}
            </span>
            <span className="text-xl font-semibold tabular-nums">{value}</span>
            {delta !== undefined && (
                <span
                    className={cn(
                        'text-xs font-medium tabular-nums',
                        delta >= 0 ? 'text-positive' : 'text-destructive',
                    )}
                >
                    {delta >= 0 ? '+' : '−'}
                    {Math.abs(delta).toFixed(1)}%
                </span>
            )}
        </div>
    );
}
