/** Shapes and formatters for the Google Analytics blocks (app/Support/GoogleAnalytics.php). */

export type Status = 'ok' | 'not-configured' | 'quota' | 'error';

export type Block<T> = {
    status: Status;
    data: T | null;
    fetchedAt: string | null;
};

export type Row = Record<string, string | number>;

export type Totals = {
    totalUsers: number;
    newUsers: number;
    sessions: number;
    engagementRate: number;
    userEngagementDuration: number;
    activeUsers: number;
    keyEvents: number;
};

export type TrendPoint = { date: string; users: number; sessions: number };

export type BreakdownKey =
    | 'channels'
    | 'sources'
    | 'pages'
    | 'landingPages'
    | 'countries'
    | 'cities'
    | 'devices'
    | 'browsers'
    | 'keyEvents';

export type Report = {
    totals: Totals;
    previousTotals: Totals;
    trend: TrendPoint[];
} & Record<BreakdownKey, Row[]>;

export type Realtime = { activeUsers: number; countries: Row[] };

const integerFormat = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
});

// Module scope: useCountUp re-renders with these, so they stay stable.
export const integer = (n: number) => integerFormat.format(Math.round(n));

export const percent = (n: number) => `${(n * 100).toFixed(1)}%`;

export const duration = (seconds: number) => {
    const s = Math.round(seconds);

    return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
};

export const perUser = (seconds: number, users: number) =>
    users > 0 ? seconds / users : 0;

/** "Up 12% compared to the previous 28 days", or why there is nothing to compare. */
export function changeNote(current: number, previous: number, days: number) {
    if (previous === 0) {
        return `None in the previous ${days} days`;
    }

    const change = Math.round(((current - previous) / previous) * 100);

    return `${change >= 0 ? 'Up' : 'Down'} ${integer(Math.abs(change))}% compared to the previous ${days} days`;
}
