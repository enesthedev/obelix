import { usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { rise } from '@/lib/motion';

/** Fades each new page in under a persistent layout. */
export function PageTransition({ children }: { children: ReactNode }) {
    const { component } = usePage();

    return (
        <motion.div
            key={component}
            variants={rise}
            initial="initial"
            animate="animate"
            className="flex min-w-0 flex-1 flex-col"
        >
            {children}
        </motion.div>
    );
}
