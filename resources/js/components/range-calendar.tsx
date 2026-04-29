import { useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { enUS, tr } from 'react-day-picker/locale';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useIsMobile } from '@/hooks/use-mobile';
import { useFormats } from '@/lib/analytics';
import { toDate, toDay } from '@/lib/utils';

/** The calendar's month and weekday names per app locale (config('app.available_locales')). */
const LOCALES = { en: enUS, tr };

/**
 * Pick a first and last day, then Apply. Default export so the date picker library loads only when it opens.
 */
export default function RangeCalendar({
    from,
    to,
    earliest,
    onApply,
}: {
    from: string;
    to: string;
    earliest: string;
    onApply: (from: string, to: string) => void;
}) {
    const { t, locale, days } = useFormats();
    const isMobile = useIsMobile();
    const [selected, setSelected] = useState<DateRange | undefined>(() => ({
        from: toDate(from),
        to: toDate(to),
    }));
    const disabled = useMemo(
        () => ({ before: toDate(earliest), after: new Date() }),
        [earliest],
    );
    const first = selected?.from;
    const last = selected?.to;

    return (
        <>
            <Calendar
                mode="range"
                locale={LOCALES[locale as keyof typeof LOCALES] ?? enUS}
                numberOfMonths={isMobile ? 1 : 2}
                defaultMonth={selected?.from}
                selected={selected}
                onSelect={setSelected}
                disabled={disabled}
            />
            <div className="flex items-center justify-between gap-3 border-t p-3">
                <span className="text-xs text-muted-foreground">
                    {first && last
                        ? days(first, last)
                        : t('Pick the first and last day')}
                </span>
                <Button
                    size="sm"
                    disabled={!first || !last}
                    onClick={() =>
                        first && last && onApply(toDay(first), toDay(last))
                    }
                >
                    {t('Apply')}
                </Button>
            </div>
        </>
    );
}
