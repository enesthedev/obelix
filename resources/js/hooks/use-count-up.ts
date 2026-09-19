import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ease } from '@/lib/motion';

/** Animates a number to `target`, from wherever it is now; jumps under reduced motion. */
export function useCountUp(target: number, duration = 0.9): number {
    const [value, setValue] = useState(0);
    const current = useRef(0);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        const controls = animate(current.current, target, {
            duration: reduceMotion ? 0 : duration,
            ease,
            onUpdate: (latest) => {
                current.current = latest;
                setValue(latest);
            },
        });

        return () => controls.stop();
    }, [target, duration, reduceMotion]);

    return value;
}
