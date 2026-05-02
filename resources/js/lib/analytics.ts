/** Shapes and formatters for the Google Analytics blocks (app/Support/GoogleAnalytics.php). */

import { useTranslation } from '@/lib/i18n';

export type Status = 'ok' | 'not-configured' | 'quota' | 'error';

export type Block<T> = {
    status: Status;
    data: T | null;
    fetchedAt: string | null;
};

export type Row = Record<string, string | number>;

export type Totals = {
    totalUsers: number;
    activeUsers: number;
    sessions: number;
    screenPageViews: number;
    bounceRate: number;
    userEngagementDuration: number;
};

/** One day of the range: the same metrics as the totals. */
export type TrendPoint = Totals & { date: string };

export type BreakdownKey =
    | 'channels'
    | 'sources'
    | 'pages'
    | 'landingPages'
    | 'countries'
    | 'cities'
    | 'devices'
    | 'browsers';

export type Report = {
    totals: Totals;
    previousTotals: Totals;
    trend: TrendPoint[];
} & Record<BreakdownKey, Row[]>;

export type Realtime = { activeUsers: number; countries: Row[] };

export type Translate = (
    key: string,
    replacements?: Record<string, string | number>,
) => string;

export type Formats = {
    integer: (n: number) => string;
    percent: (n: number) => string;
    duration: (seconds: number) => string;
    /** "Dec 3" */
    day: (date: Date) => string;
    /** "Dec 3 – 10" */
    days: (from: Date, to: Date) => string;
};

const cache = new Map<string, Formats>();

/**
 * Number formatters for a locale. Cached per locale and translator, so the functions stay stable across renders
 * (useCountUp re-renders with them).
 */
export function formats(locale: string, t: Translate): Formats {
    const hit = cache.get(locale);

    if (hit) {
        return hit;
    }

    const integerFormat = new Intl.NumberFormat(locale, {
        maximumFractionDigits: 0,
    });
    const percentFormat = new Intl.NumberFormat(locale, {
        style: 'percent',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });
    const dayFormat = new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
    });
    const made: Formats = {
        day: (date) => dayFormat.format(date),
        days: (from, to) => dayFormat.formatRange(from, to),
        integer: (n) => integerFormat.format(Math.round(n)),
        percent: (n) => percentFormat.format(n),
        duration: (seconds) => {
            const s = Math.round(seconds);

            return s < 60
                ? t(':secondss', { seconds: s })
                : t(':minutesm :secondss', {
                      minutes: Math.floor(s / 60),
                      seconds: s % 60,
                  });
        },
    };
    cache.set(locale, made);

    return made;
}

/** The translator, the locale and its number formatters, for components that show figures. */
export function useFormats() {
    const translation = useTranslation();

    return { ...translation, ...formats(translation.locale, translation.t) };
}

export const perUser = (seconds: number, users: number) =>
    users > 0 ? seconds / users : 0;

/** A country's flag from its ISO 3166 code: two regional indicator letters (systems without flag glyphs show the letters). */
export const flag = (code: string) =>
    /^[A-Z]{2}$/.test(code)
        ? String.fromCodePoint(
              0x1f1a5 + code.charCodeAt(0),
              0x1f1a5 + code.charCodeAt(1),
          )
        : '';

/** The change against the previous period in whole percent; null when there is nothing to compare. */
export const percentChange = (current: number, previous: number) =>
    previous === 0 ? null : Math.round(((current - previous) / previous) * 100);

/** "Up 12% compared to the previous 28 days", or why there is nothing to compare. */
export function changeNote(
    current: number,
    previous: number,
    days: number,
    t: Translate,
    integer: Formats['integer'],
) {
    const change = percentChange(current, previous);

    if (change === null) {
        return t('None in the previous :days days', { days: integer(days) });
    }

    return t(
        change >= 0
            ? 'Up :percent% compared to the previous :days days'
            : 'Down :percent% compared to the previous :days days',
        { percent: integer(Math.abs(change)), days: integer(days) },
    );
}
