import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Skeleton } from 'skullet/react';
import { useCountUp } from '@/hooks/use-count-up';
import { integer } from '@/lib/analytics';
import { cn } from '@/lib/utils';

/**
 * A figure card: label, value and a note. `value` is undefined while its block loads (drawn as a skeleton in the
 * final shape) and null when there is no figure, so only the note says why.
 */
export function Metric({
    icon: Icon,
    label,
    value,
    format = integer,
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
    // While loading, the skeleton measures a typical note, so the card keeps its height on reveal.
    const shownNote =
        value === undefined ? 'Up 10% compared to the previous 28 days' : note;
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
                        label={`Loading ${label}`}
                        className="min-w-0"
                    >
                        {(loaded) => (
                            <>
                                <Figure value={loaded} format={format} />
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

function Figure({
    value,
    format,
}: {
    value: number;
    format: (value: number) => string;
}) {
    const shown = useCountUp(value);

    return (
        <span className="block text-[28px] leading-tight font-semibold tracking-tight tabular-nums">
            {format(shown)}
        </span>
    );
}
