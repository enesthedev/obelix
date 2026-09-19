import type { Variants } from 'motion/react';

/** DESIGN.md: Motion. Mirrors --ease-smooth in app.css. */
export const ease = [0.22, 1, 0.36, 1] as const;

/** A page or panel entering: fade up 8px. */
export const rise: Variants = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease } },
};

/** Plays children's `rise` one after another. */
export const stagger: Variants = {
    animate: { transition: { staggerChildren: 0.05 } },
};

/** Shared spring for indicators that slide between items. */
export const slide = { type: 'spring', stiffness: 520, damping: 40 } as const;
