import { useEffect, useEffectEvent, useRef, useState } from 'react';

/** How one save went: `invalid` is a validation answer, `failed` anything else (offline, a 500, a 419). */
export type SaveResult = 'ok' | 'invalid' | 'failed';

export type AutosaveStatus =
    | 'saved'
    | 'pending'
    | 'saving'
    | 'invalid'
    | 'failed';

export type AutosaveOptions = {
    /** Sends the latest content. `quiet` is true for autosaves (no progress bar). */
    save: (quiet: boolean) => Promise<SaveResult>;
    /** Milliseconds after the last change before it saves. */
    delay?: number;
    /** Awaited before a manual save (⌘/Ctrl+S, saveNow), such as images still uploading. */
    before?: () => Promise<unknown>;
    /** True while something not yet in the content is on its way (uploads): leaving the site asks first. */
    busy?: () => boolean;
    /**
     * Runs when the page unmounts with changes unsaved (Back in the browser leaves without
     * asking). It must outlive the page, so send it with `fetch(..., { keepalive: true })`.
     */
    onLeave?: () => void;
};

const MAX_BACKOFF_MS = 30_000;

/**
 * Saves as you write: a change waits `delay` ms, then saves. Saves run one after another,
 * so none cancels another (Inertia drops a running visit when a new one starts); a save with
 * nothing new is skipped; a failed one retries by itself, backing off up to 30 s.
 * ⌘/Ctrl+S saves at once, and leaving the site with unsaved changes asks first.
 */
export function useAutosave({
    save,
    delay = 1500,
    before,
    busy,
    onLeave,
}: AutosaveOptions) {
    const [saving, setSaving] = useState(false);
    const [dirty, setDirty] = useState(false);
    const [result, setResult] = useState<SaveResult>('ok');

    const edits = useRef(0);
    const savedEdits = useRef(0);
    const queue = useRef<Promise<unknown>>(Promise.resolve());
    const pending = useRef(0);
    const timer = useRef<number | undefined>(undefined);
    // Failed saves in a row, for the retry's back-off.
    const failures = useRef(0);

    const isDirty = () => edits.current !== savedEdits.current;

    // The latest save, read when a queued save's turn comes.
    const send = useRef(save);

    useEffect(() => {
        send.current = save;
    });

    /** Resolves true once the server holds what was written when this save's turn came. */
    const run = (quiet: boolean): Promise<boolean> => {
        pending.current += 1;
        setSaving(true);

        const task = queue.current.then(async () => {
            const startedAt = edits.current;

            if (startedAt === savedEdits.current) {
                return true;
            }

            const outcome = await send.current(quiet);

            setResult(outcome);

            if (outcome === 'ok') {
                savedEdits.current = startedAt;
                failures.current = 0;
            } else if (outcome === 'failed') {
                failures.current += 1;
                later(Math.min(delay * 2 ** failures.current, MAX_BACKOFF_MS));
            }

            setDirty(isDirty());

            return outcome === 'ok';
        });

        queue.current = task
            .catch(() => undefined)
            .finally(() => {
                pending.current -= 1;

                if (pending.current === 0) {
                    setSaving(false);
                }
            });

        return task;
    };

    const later = (wait = delay) => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => void run(true), wait);
    };

    /** Marks a change; it saves `delay` ms after the last one. */
    const touch = () => {
        edits.current += 1;
        setDirty(true);
        later();
    };

    /** Saves now, after `before`; resolves true once everything written is saved. */
    const saveNow = async () => {
        await before?.();
        window.clearTimeout(timer.current);

        return run(false);
    };

    const onSaveKey = useEffectEvent(() => void saveNow());

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 's'
            ) {
                event.preventDefault();
                onSaveKey();
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const isBusy = useEffectEvent(() => busy?.() ?? false);
    const leave = useEffectEvent(() => onLeave?.());

    useEffect(() => {
        const guard = (event: BeforeUnloadEvent) => {
            if (isDirty() || pending.current > 0 || isBusy()) {
                event.preventDefault();
            }
        };

        window.addEventListener('beforeunload', guard);

        return () => {
            window.removeEventListener('beforeunload', guard);
            window.clearTimeout(timer.current);

            if (isDirty()) {
                leave();
            }
        };
    }, []);

    const status: AutosaveStatus = saving
        ? 'saving'
        : result !== 'ok'
          ? result
          : dirty
            ? 'pending'
            : 'saved';

    return { status, dirty, saving, touch, saveNow, isDirty };
}
