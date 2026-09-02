import { usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { rise } from '@/lib/motion';

/**
 * Fades each new page in under a persistent layout. With `section`, pages that
 * share a first path segment (settings/profile, settings/security) stay mounted
 * so a nested layout can animate its own content.
 */
export function PageTransition({
    children,
    section = false,
}: {
    children: ReactNode;
    section?: boolean;
}) {
    const { component } = usePage();

    return (
        <motion.div
            key={section ? component.split('/')[0] : component}
            variants={rise}
            initial="initial"
            animate="animate"
            className="flex min-w-0 flex-1 flex-col"
        >
            {children}
        </motion.div>
    );
}
