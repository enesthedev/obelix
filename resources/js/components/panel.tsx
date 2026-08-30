import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = Omit<ComponentProps<'section'>, 'title'> & {
    title?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
};

/** A surface on the canvas (DESIGN.md: Panel). */
export function Panel({
    title,
    description,
    action,
    className,
    children,
    ...props
}: Props) {
    return (
        <section
            className={cn(
                'flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5 transition-shadow duration-150 hover:shadow-xs md:p-6',
                className,
            )}
            {...props}
        >
            {(title || action) && (
                <header className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        {title && (
                            <h2 className="text-base font-semibold">{title}</h2>
                        )}
                        {description && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {action}
                </header>
            )}
            {children}
        </section>
    );
}
