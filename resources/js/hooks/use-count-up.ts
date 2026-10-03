import { useEffect, useState } from 'react';

/** Counts from 0 to `target` once on mount; jumps straight there under reduced motion. */
export function useCountUp(target: number, duration = 900): number {
    const [value, setValue] = useState(0);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setValue(target);

            return;
        }

        const start = performance.now();
        let frame = requestAnimationFrame(function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            setValue(target * (1 - (1 - progress) ** 4));

            if (progress < 1) {
                frame = requestAnimationFrame(tick);
            }
        });

        return () => cancelAnimationFrame(frame);
    }, [target, duration]);

    return value;
}
