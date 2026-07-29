import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { Block } from '@/lib/analytics';

const FAILED: Block<never> = { status: 'error', data: null, fetchedAt: null };

/**
 * Deferred props stay undefined (a skeleton) while they load. When their request dies (a timeout, a 500, no
 * network) this turns them into an error block, so the page says "unavailable" instead of loading forever.
 */
export function useDeferredBlocks<
    T extends Record<string, Block<unknown> | undefined>,
>(blocks: T): T {
    const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
    const keys = Object.keys(blocks).join(',');

    useEffect(() => {
        const watched = keys.split(',');
        let loading: string[] = [];
        const settle =
            (add: boolean) => (event?: { preventDefault: () => void }) => {
                if (loading.length === 0) {
                    return;
                }

                event?.preventDefault();
                setFailed((current) => {
                    const next = new Set(current);
                    loading.forEach((key) =>
                        add ? next.add(key) : next.delete(key),
                    );

                    return next.size === current.size ? current : next;
                });
            };
        const offs = [
            router.on('start', (event) => {
                loading = (event.detail.visit.only ?? []).filter((key) =>
                    watched.includes(key),
                );
            }),
            router.on('success', () => settle(false)()),
            router.on('httpException', settle(true)),
            router.on('networkError', settle(true)),
        ];

        return () => offs.forEach((off) => off());
    }, [keys]);

    return Object.fromEntries(
        Object.entries(blocks).map(([key, block]) => [
            key,
            block ?? (failed.has(key) ? FAILED : undefined),
        ]),
    ) as T;
}
