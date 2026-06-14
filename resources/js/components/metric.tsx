import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Skeleton } from 'skullet/react';
import { CountUp } from '@/components/count-up';
import { useFormats } from '@/lib/analytics';
import { cn } from '@/lib/utils';

/**
 * A figure card: label, value and a note. `value` is undefined while its block loads (drawn as a skeleton in the
 * final shape) and null when there is no figure, so only the note says why.
 */
export function Metric({
    icon: Icon,
    label,
    value,
    format,
    note,
    href,
    className,
    children,
}: {
    icon: LucideIcon;
    label: string;
    value: number | null | undefined;
    format?: (value: number) => string;
    note?: string;
    href?: NonNullable<InertiaLinkProps['href']>;
    className?: string;
    children?: ReactNode;
}) {
    const { t, integer } = useFormats();
    // While loading, the skeleton measures a typical note, so the card keeps its height on reveal.
    const shownNote =
        value === undefined
            ? t('Up :percent% compared to the previous :days days', {
                  percent: integer(10),
                  days: integer(28),
              })
            : note;
    const noteLine = shownNote && (
        <span className="block truncate text-xs text-muted-foreground">
            {shownNote}
        </span>
    );
    const body = (
        <>
            <span className="flex items-center gap-2 text-muted-foreground">
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-brand-soft text-brand">
                    <Icon aria-hidden className="size-4" />
                </span>
                <span className="line-clamp-2 font-medium">{label}</span>
            </span>
            <span className="mt-auto flex items-end justify-between gap-4">
                {value === null ? (
                    <span className="min-w-0">{noteLine}</span>
                ) : (
                    <Skeleton
                        data={value}
                        sample={1234}
                        label={t('Loading :name', { name: label })}
                        className="min-w-0"
                    >
                        {(loaded) => (
                            <>
                                <CountUp
                                    value={loaded}
                                    format={format ?? integer}
                                />
                                {noteLine}
                            </>
                        )}
                    </Skeleton>
                )}
                {children}
            </span>
        </>
    );
    const surface = cn(
        'flex flex-col gap-3 rounded-xl border bg-card p-5',
        className,
    );

    if (!href) {
        return <div className={surface}>{body}</div>;
    }

    return (
        <Link
            href={href}
            className={cn(
                surface,
                'transition-shadow duration-150 outline-none hover:shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50',
            )}
        >
            {body}
        </Link>
    );
}
