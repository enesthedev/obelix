import { Head, router, usePage, useHttp } from '@inertiajs/react';
import type { Editor, JSONContent } from '@tiptap/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { toast } from 'sonner';
import { EMPTY } from '@/components/editor/extensions';
import type { Upload } from '@/components/editor/extensions';
import RichTextEditor from '@/components/editor/rich-text-editor';
import { SeoDialog, slugify } from '@/components/editor/seo-dialog';
import type { SeoFields } from '@/components/editor/seo-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAutosave } from '@/hooks/use-autosave';
import type { SaveResult } from '@/hooks/use-autosave';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { RouteDefinition } from '@/wayfinder';

/** One language's content, as `HasRichContent::toEditor()` sends it. */
export type EditorFields = SeoFields & { title: string; body: JSONContent };

/** Every language's content, keyed by language code. */
export type EditorContent = Record<string, EditorFields>;

type Field = keyof EditorFields;

export type EditorPageProps = {
    /** `$model->toEditor()`: every language's content. Read once; later props never overwrite the writing. */
    content: EditorContent;
    /** Where saves go (Wayfinder, PUT): `ArticleController.update({ article: id })`. */
    action: RouteDefinition<'put' | 'patch'>;
    /** Where images upload (Wayfinder, POST), answering `{ media, src }`. Without it the editor takes no images. */
    upload?: RouteDefinition<'post'>;
    /** Where the back link leads, and its label. */
    back: { href: string; label: string };
    /** The browser tab's title. */
    title: string;
    /** More buttons for the header, such as Publish. */
    actions?: ReactNode;
};

const EMPTY_FIELDS: EditorFields = {
    title: '',
    slug: '',
    meta_title: '',
    meta_description: '',
    body: EMPTY,
};

const SEO_FIELDS = ['slug', 'meta_title', 'meta_description'] as const;

const xsrfToken = () => {
    const token = /(?:^|; )XSRF-TOKEN=([^;]*)/.exec(document.cookie)?.[1];

    return token ? decodeURIComponent(token) : '';
};

/**
 * The full-page writer: a header with the way back, the language tabs, the save state and
 * the SEO fields, over the title and the body at a reading width. Each language keeps its
 * own title, body, slug and SEO; every save sends all languages, and it saves as you write.
 * Render it from a page named `…/write` so it gets no app shell (resources/js/app-private.tsx).
 */
export default function EditorPage({
    content,
    action,
    upload,
    back,
    title,
    actions,
}: EditorPageProps) {
    const { t, locale: appLocale } = useTranslation();
    const { locales } = usePage().props;
    const titleId = useId();
    const titleField = useRef<HTMLTextAreaElement>(null);
    const editor = useRef<Editor | null>(null);
    const http = useHttp<
        { image: File | null },
        { media: string; src: string }
    >({ image: null });

    // Seeded once: later props only report what was saved, never overwrite the writing.
    const [fields, setFields] = useState<EditorContent>(() =>
        Object.fromEntries(
            locales.map(({ code }) => [
                code,
                { ...EMPTY_FIELDS, ...content[code] },
            ]),
        ),
    );
    const [locale, setLocale] = useState(() =>
        locales.some(({ code }) => code === appLocale)
            ? appLocale
            : locales[0].code,
    );
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [seoOpen, setSeoOpen] = useState(false);

    // What a queued save reads when its turn comes.
    const latest = useRef(fields);
    const current = useRef(locale);
    // Images still uploading: until they land, their nodes carry no media and would not save.
    const uploads = useRef(new Set<Promise<unknown>>());
    // A language's slug follows its title until it is set by hand.
    const slugFollows = useRef(
        Object.fromEntries(
            Object.entries(fields).map(([code, { title, slug }]) => [
                code,
                !slug || slug === slugify(title),
            ]),
        ),
    );

    const imagesLanded = () => Promise.allSettled(uploads.current);

    /** Every language's fields, with the open language's body read from the editor. */
    const payload = () => {
        const all = {
            ...latest.current,
            [current.current]: {
                ...latest.current[current.current],
                body:
                    editor.current?.getJSON() ??
                    latest.current[current.current].body,
            },
        };

        return Object.fromEntries(
            (Object.keys(EMPTY_FIELDS) as Field[]).map((field) => [
                field,
                Object.fromEntries(
                    Object.entries(all).map(([code, values]) => [
                        code,
                        values[field],
                    ]),
                ),
            ]),
        );
    };

    const save = (quiet: boolean) =>
        new Promise<SaveResult>((resolve) => {
            let result: SaveResult = 'failed';

            router.visit(action, {
                data: payload(),
                preserveState: true,
                preserveScroll: true,
                showProgress: !quiet,
                onSuccess: () => {
                    result = 'ok';
                    setErrors({});
                },
                onError: (next) => {
                    result = 'invalid';
                    setErrors(next);
                },
                onFinish: () => resolve(result),
            });
        });

    const autosave = useAutosave({
        save,
        before: imagesLanded,
        busy: () => uploads.current.size > 0,
        // Back in the browser unmounts the page without asking: the unsaved writing goes with
        // a keepalive request that outlives it. ponytail: keepalive bodies cap at 64 KB.
        onLeave: () =>
            void fetch(action.url, {
                method: 'POST',
                keepalive: true,
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': xsrfToken(),
                },
                body: JSON.stringify({
                    ...payload(),
                    _method: action.method.toUpperCase(),
                }),
            }).catch(() => undefined),
    });

    const edit = (patch: Partial<EditorFields>) => {
        const next = { ...latest.current[locale], ...patch };

        if (patch.slug !== undefined) {
            slugFollows.current[locale] = false;
        } else if (patch.title !== undefined && slugFollows.current[locale]) {
            next.slug = slugify(patch.title);
        }

        latest.current = { ...latest.current, [locale]: next };
        setFields(latest.current);
        autosave.touch();
    };

    const switchLocale = (code: string) => {
        // Keep the open language's body before its editor goes.
        const body = editor.current?.getJSON();

        if (body) {
            latest.current = {
                ...latest.current,
                [locale]: { ...latest.current[locale], body },
            };
            setFields(latest.current);
        }

        current.current = code;
        setLocale(code);
    };

    const sendImage: Upload = async (file) => {
        let message = t('The image could not be uploaded.');

        http.transform(() => ({ image: file }));

        try {
            const uploaded = upload
                ? await http.submit(upload, {
                      onError: (next) => {
                          message = next.image ?? message;
                      },
                  })
                : undefined;

            if (uploaded) {
                return uploaded;
            }
        } catch {
            // A network or server failure: the generic message.
        }

        toast.error(message);

        throw new Error(message);
    };

    // Tracked until it settles, so saving and leaving wait for the image.
    const uploadImage: Upload = (file) => {
        const run = sendImage(file);
        const forget = () => uploads.current.delete(run);

        uploads.current.add(run);
        void run.then(forget, forget);

        return run;
    };

    const leave = async (event: MouseEvent<HTMLAnchorElement>) => {
        if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
        ) {
            return;
        }

        event.preventDefault();
        await autosave.saveNow();

        if (
            autosave.isDirty() &&
            !window.confirm(
                t('Leave without saving? Your latest changes are not saved.'),
            )
        ) {
            return;
        }

        router.visit(back.href);
    };

    // The title grows with its lines, at every width.
    const growTitle = () => {
        const field = titleField.current;

        if (field) {
            field.style.height = 'auto';
            field.style.height = `${field.scrollHeight}px`;
        }
    };

    useLayoutEffect(growTitle, [fields[locale].title]);

    useEffect(() => {
        window.addEventListener('resize', growTitle);

        return () => window.removeEventListener('resize', growTitle);
    }, []);

    const errorFor = (field: Field, code = locale) =>
        errors[`${field}.${code}`] ?? errors[field];
    const hasErrors = (code: string) =>
        Object.keys(errors).some((key) => key.endsWith(`.${code}`));
    const seoErrors = Object.fromEntries(
        SEO_FIELDS.map((field) => [field, errorFor(field)]),
    );
    const problem = Object.values(errors).find(Boolean);
    const status = {
        saved: { text: t('Saved'), tone: 'text-muted-foreground' },
        pending: { text: t('Saving…'), tone: 'text-muted-foreground' },
        saving: { text: t('Saving…'), tone: 'text-muted-foreground' },
        invalid: {
            text: t('Not saved: :problem', { problem: problem ?? '' }),
            tone: 'text-destructive',
        },
        failed: {
            text: t('Not saved: the connection failed. Retrying…'),
            tone: 'text-destructive',
        },
    }[autosave.status];
    const language =
        locales.find(({ code }) => code === locale)?.label ?? locale;

    return (
        <div className="min-h-svh bg-background">
            <Head title={title} />

            <header className="sticky top-0 z-30 border-b bg-background">
                <div className="mx-auto flex h-14 w-full max-w-[1230px] items-center gap-3 px-5 min-[800px]:px-12">
                    <a
                        href={back.href}
                        onClick={(event) => void leave(event)}
                        className="-ml-2 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/25"
                    >
                        <ArrowLeft aria-hidden className="size-4" />
                        <span className="max-sm:sr-only">{back.label}</span>
                    </a>
                    {/* Phones keep the bar for its controls; the state is still announced. */}
                    <p
                        aria-live="polite"
                        className={cn(
                            'min-w-0 truncate max-sm:sr-only',
                            status.tone,
                        )}
                    >
                        {status.text}
                    </p>
                    <div className="ml-auto flex shrink-0 items-center gap-2">
                        {locales.length > 1 && (
                            <Tabs value={locale} onValueChange={switchLocale}>
                                <TabsList aria-label={t('Language')}>
                                    {locales.map(({ code, label }) => (
                                        <TabsTrigger
                                            key={code}
                                            value={code}
                                            title={label}
                                            className="gap-1.5 uppercase"
                                        >
                                            {code}
                                            {hasErrors(code) && (
                                                <>
                                                    <span
                                                        aria-hidden
                                                        className="size-1.5 rounded-full bg-destructive"
                                                    />
                                                    <span className="sr-only">
                                                        {t(', needs a fix')}
                                                    </span>
                                                </>
                                            )}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSeoOpen(true)}
                        >
                            {t('SEO')}
                            {Object.values(seoErrors).some(Boolean) && (
                                <>
                                    <span
                                        aria-hidden
                                        className="size-1.5 rounded-full bg-destructive"
                                    />
                                    <span className="sr-only">
                                        {t(', needs a fix')}
                                    </span>
                                </>
                            )}
                        </Button>
                        {actions}
                    </div>
                </div>
            </header>

            <main
                lang={locale}
                className="mx-auto w-full max-w-[720px] px-5 pt-12 pb-24 min-[800px]:pt-16"
            >
                <label htmlFor={titleId} className="sr-only">
                    {t('Title')}
                </label>
                <textarea
                    ref={titleField}
                    id={titleId}
                    rows={1}
                    maxLength={255}
                    value={fields[locale].title}
                    placeholder={t('Title')}
                    onChange={(event) =>
                        // A title is one line: pasted breaks become spaces.
                        edit({
                            title: event.target.value.replace(/\s*\n\s*/g, ' '),
                        })
                    }
                    onKeyDown={(event) => {
                        // Enter goes on to the body.
                        if (
                            event.key === 'Enter' &&
                            !event.nativeEvent.isComposing
                        ) {
                            event.preventDefault();
                            editor.current?.commands.focus('start');
                        }
                    }}
                    aria-invalid={Boolean(errorFor('title'))}
                    aria-describedby={`${titleId}-error`}
                    className="block w-full resize-none overflow-hidden bg-transparent text-[32px] leading-[1.3] font-bold tracking-[-0.05em] break-words outline-none placeholder:text-muted-foreground/60 sm:text-[40px]"
                />
                <InputError
                    id={`${titleId}-error`}
                    message={errorFor('title')}
                    className="mt-2"
                />

                <div className="mt-8">
                    <RichTextEditor
                        // One editor per language, so undo never crosses languages.
                        key={locale}
                        // NOTE: null is ignored, so the unmount save can still read the document.
                        ref={(instance) => {
                            if (instance) {
                                editor.current = instance;
                            }
                        }}
                        defaultValue={latest.current[locale].body}
                        onChange={autosave.touch}
                        upload={upload ? uploadImage : undefined}
                        label={t('Content')}
                    />
                    <InputError message={errorFor('body')} className="mt-2" />
                </div>
            </main>

            <SeoDialog
                open={seoOpen}
                onOpenChange={setSeoOpen}
                language={language}
                fields={fields[locale]}
                errors={seoErrors}
                onChange={edit}
            />
        </div>
    );
}
