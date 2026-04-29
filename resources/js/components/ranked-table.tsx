import { motion } from 'motion/react';
import { BarChart3 } from 'lucide-react';
import { memo, useState } from 'react';
import type { ReactNode } from 'react';
import { Skeleton } from 'skullet/react';
import { Panel } from '@/components/panel';
import { useFormats } from '@/lib/analytics';
import type { BreakdownKey, Report, Row } from '@/lib/analytics';
import { rise } from '@/lib/motion';
import { cn } from '@/lib/utils';

const MotionPanel = motion.create(Panel);

/** A ranked list: the row field shown as its label and the one metric GA ranked it by. */
export type ListSpec = {
    key: BreakdownKey;
    /** The tab. */
    title: string;
    /** The first column's header. */
    name: string;
    /** The value column's header. */
    column: string;
    /** Also a key of the totals, whose value the bars are a share of. */
    metric: keyof Report['totals'];
    field: string;
    label?: (row: Row) => string;
};

// Name, value and share, as Ghost 5's dashboard lists split them.
const GRID = 'grid grid-cols-[minmax(0,1fr)_72px_minmax(96px,30%)] gap-x-4';

/**
 * Ghost 5's dashboard table (DESIGN.md: Table card): text tabs for related lists, uppercase column headers, then
 * GA's top 10 with each row's share of the period's total as a thin bar.
 */
export const RankedTableCard = memo(function RankedTableCard({
    lists,
    report,
    footer,
    className,
}: {
    lists: ListSpec[];
    report: Report | null;
    footer?: ReactNode;
    className?: string;
}) {
    const { t } = useFormats();
    const [selected, setSelected] = useState(lists[0]);

    return (
        <MotionPanel variants={rise} className={cn('gap-4', className)}>
            <div
                role="tablist"
                className="-mx-1 flex gap-5 overflow-x-auto px-1"
            >
                {lists.map((l) => (
                    <button
                        key={l.key}
                        type="button"
                        role="tab"
                        aria-selected={l === selected}
                        onClick={() => setSelected(l)}
                        className={cn(
                            'shrink-0 rounded-sm text-[15px] leading-none font-semibold whitespace-nowrap outline-hidden transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/50',
                            l === selected
                                ? 'text-foreground'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {t(l.title)}
                    </button>
                ))}
            </div>
            <div role="tabpanel" className="flex flex-1 flex-col">
                <div
                    className={cn(
                        GRID,
                        'border-b pt-2 pb-2 text-[11px] leading-none font-medium tracking-[0.03em] whitespace-nowrap text-muted-foreground uppercase',
                    )}
                >
                    <span className="truncate">{t(selected.name)}</span>
                    <span className="text-right">{t(selected.column)}</span>
                    <span>{t('Share')}</span>
                </div>
                <RankedRows
                    key={selected.key}
                    list={selected}
                    rows={report?.[selected.key]}
                    total={report?.totals[selected.metric]}
                />
            </div>
            {footer && <div className="border-t pt-5">{footer}</div>}
        </MotionPanel>
    );
});

function RankedRows({
    list,
    rows,
    total,
}: {
    list: ListSpec;
    rows: Row[] | undefined;
    total: number | undefined;
}) {
    const { t, integer, percent } = useFormats();

    return (
        <Skeleton
            data={rows}
            sample={sampleRows(list)}
            label={t('Loading :name', { name: t(list.title) })}
        >
            {(loaded) => {
                // GA's total can trail the rows' own sum (sampling), so the larger keeps every share within 100%.
                const sum = Math.max(
                    total ?? 0,
                    loaded.reduce((n, row) => n + +row[list.metric], 0),
                    1,
                );

                return loaded.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
                        <span className="grid size-12 place-items-center rounded-full bg-muted">
                            <BarChart3
                                aria-hidden
                                className="size-4 text-muted-foreground"
                                strokeWidth={1.5}
                            />
                        </span>
                        <p className="text-sm font-medium">
                            {t('Nothing in this range yet.')}
                        </p>
                    </div>
                ) : (
                    <ol className="grid pt-2">
                        {loaded.map((row, index) => {
                            const value = +row[list.metric];
                            const share = value / sum;
                            const label = list.label
                                ? list.label(row)
                                : String(row[list.field]);

                            return (
                                <li
                                    key={index}
                                    className={cn(
                                        GRID,
                                        'min-h-9 items-center py-1.5 transition-colors duration-150 hover:bg-row-hover',
                                    )}
                                >
                                    <span
                                        className="truncate text-sm font-semibold text-foreground first-letter:uppercase"
                                        title={
                                            row.pageTitle
                                                ? `${row.pageTitle}\n${label}`
                                                : label
                                        }
                                    >
                                        {label}
                                    </span>
                                    <span className="text-right text-sm font-medium text-foreground tabular-nums">
                                        {integer(value)}
                                    </span>
                                    <span className="flex items-center gap-3">
                                        <span className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
                                            <span
                                                className="block h-full rounded-full bg-chart-1"
                                                style={{
                                                    width: `${share * 100}%`,
                                                }}
                                            />
                                        </span>
                                        <span className="w-12 shrink-0 text-right text-[13px] text-muted-foreground tabular-nums">
                                            {percent(share)}
                                        </span>
                                    </span>
                                </li>
                            );
                        })}
                    </ol>
                );
            }}
        </Skeleton>
    );
}

const SAMPLE_LABELS = [
    'Organic Search',
    'google / organic',
    'Direct traffic',
    'Referral',
    'newsletter / email',
    'Social',
    'Paid Search',
    'Other',
];

/** A typical list for the skeleton: labels of mixed length and falling values, so the bones look like real rows. */
const sampleRows = (list: ListSpec): Row[] =>
    SAMPLE_LABELS.map((label, index) => ({
        country: label,
        [list.field]: label,
        [list.metric]: 1200 - index * 140,
    }));
