import { useCountUp } from '@/hooks/use-count-up';

/**
 * A large figure that counts up to `value`. The final text holds the space from the first frame, so the number
 * never changes width while it counts and a skeleton measured from it matches the revealed figure exactly.
 */
export function CountUp({
    value,
    format,
}: {
    value: number;
    format: (value: number) => string;
}) {
    const shown = useCountUp(value);

    return (
        <span className="grid text-[28px] leading-tight font-semibold tracking-tight tabular-nums">
            <span aria-hidden className="invisible col-start-1 row-start-1">
                {format(value)}
            </span>
            <span className="col-start-1 row-start-1">{format(shown)}</span>
        </span>
    );
}
