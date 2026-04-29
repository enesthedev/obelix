import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = Omit<ComponentProps<'section'>, 'title'> & {
    title?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
};

/** A surface on the canvas, Ghost 5's dashboard box (DESIGN.md: Card). */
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
                'flex min-w-0 flex-col gap-5 rounded-md border border-border-default bg-card px-6 pt-7 pb-6',
                className,
            )}
            {...props}
        >
            {(title || action) && (
                <header className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        {title && (
                            <h2 className="text-[15px] leading-none font-semibold text-foreground">
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p className="mt-2 text-[13px] text-muted-foreground">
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
