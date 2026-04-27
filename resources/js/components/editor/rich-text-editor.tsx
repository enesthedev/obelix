import { NodeSelection } from '@tiptap/pm/state';
import type {
    ChainedCommands,
    Editor,
    JSONContent,
    UseEditorOptions,
} from '@tiptap/react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { BubbleMenu, FloatingMenu } from '@tiptap/react/menus';
import type { BubbleMenuProps, FloatingMenuProps } from '@tiptap/react/menus';
import {
    Bold,
    Check,
    ChevronDown,
    ImageIcon,
    Italic,
    Link as LinkIcon,
    List,
    ListOrdered,
    Minus,
    PanelLeft,
    PanelRight,
    Plus,
    Quote,
    RectangleHorizontal,
    Strikethrough,
    Unlink,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    useEffect,
    useId,
    useImperativeHandle,
    useMemo,
    useRef,
    useState,
} from 'react';
import type { Ref } from 'react';
import {
    EMPTY,
    HEADINGS,
    IMAGE_TYPES,
    insertImages,
    schema,
    Writer,
} from '@/components/editor/extensions';
import type { Upload } from '@/components/editor/extensions';
import { Skeleton } from '@/components/ui/skeleton';
import { Toggle } from '@/components/ui/toggle';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

// A popover surface: the editor's menus float over the writing.
const MENU =
    'bg-popover text-popover-foreground z-20 flex rounded-md border shadow-md';
const TOOL =
    'text-muted-foreground hover:bg-accent hover:text-foreground data-[state=on]:bg-accent data-[state=on]:text-foreground grid size-8 min-w-8 place-items-center rounded-none px-0 first:rounded-l-md last:rounded-r-md';
const FIELD =
    'placeholder:text-muted-foreground h-8 min-w-0 bg-transparent px-2.5 text-[13px] outline-none';

type ShouldShow = NonNullable<BubbleMenuProps['shouldShow']>;

// Text formatting: a real text selection, never a picked image or divider.
const showTextMenu: ShouldShow = ({ editor, element, view, state, from, to }) =>
    editor.isEditable &&
    !state.selection.empty &&
    !(state.selection instanceof NodeSelection) &&
    state.doc.textBetween(from, to).length > 0 &&
    (view.hasFocus() || element.contains(document.activeElement));

const showImageMenu: ShouldShow = ({ editor, element, view, state }) =>
    editor.isEditable &&
    state.selection instanceof NodeSelection &&
    state.selection.node.type.name === 'image' &&
    (view.hasFocus() || element.contains(document.activeElement));

const IMAGE_MENU_OPTIONS: BubbleMenuProps['options'] = {
    placement: 'bottom',
    offset: 8,
};

// An image's place in the content; `left` and `right` float with the text beside them.
const IMAGE_LAYOUTS = [
    { layout: null, label: 'Full width', Icon: RectangleHorizontal },
    { layout: 'left', label: 'Image left, text on the right', Icon: PanelLeft },
    {
        layout: 'right',
        label: 'Image right, text on the left',
        Icon: PanelRight,
    },
] as const;

// Web and mail links, bare paths and anchors stay; anything else, javascript: included,
// is read as a web address. RichText::html() drops unsafe protocols on the server too.
const withScheme = (url: string) =>
    /^(https?:|mailto:|\/|#)/i.test(url) ? url : `https://${url}`;

function LinkForm({
    editor,
    href,
    onClose,
}: {
    editor: Editor;
    href?: string;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const id = useId();
    const input = useRef<HTMLInputElement>(null);
    const [value, setValue] = useState(href ?? '');

    useEffect(() => input.current?.focus(), []);

    const link = () => editor.chain().focus().extendMarkRange('link');

    return (
        <form
            className="flex items-center"
            onSubmit={(event) => {
                event.preventDefault();
                const url = value.trim();

                (url
                    ? link().setLink({ href: withScheme(url) })
                    : link().unsetLink()
                ).run();
                onClose();
            }}
        >
            <label htmlFor={id} className="sr-only">
                {t('Link address')}
            </label>
            <input
                ref={input}
                id={id}
                type="text"
                inputMode="url"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        editor.commands.focus();
                        onClose();
                    }
                }}
                placeholder={t('Paste or type a link')}
                className={cn(FIELD, 'w-60')}
            />
            <button
                type="submit"
                aria-label={t('Apply link')}
                title={t('Apply link')}
                className={TOOL}
            >
                <Check aria-hidden className="size-4" />
            </button>
            {href && (
                <button
                    type="button"
                    aria-label={t('Remove link')}
                    title={t('Remove link')}
                    className={TOOL}
                    onClick={() => {
                        link().unsetLink().run();
                        onClose();
                    }}
                >
                    <Unlink aria-hidden className="size-4" />
                </button>
            )}
        </form>
    );
}

type Mark = 'bold' | 'italic' | 'strike' | 'link' | 'blockquote';

const TOOLS: {
    key: Mark;
    label: string;
    Icon: LucideIcon;
    // No command: the link opens its address field instead.
    run?: (chain: ChainedCommands) => ChainedCommands;
}[] = [
    { key: 'bold', label: 'Bold', Icon: Bold, run: (c) => c.toggleBold() },
    {
        key: 'italic',
        label: 'Italic',
        Icon: Italic,
        run: (c) => c.toggleItalic(),
    },
    {
        key: 'strike',
        label: 'Strikethrough',
        Icon: Strikethrough,
        run: (c) => c.toggleStrike(),
    },
    { key: 'link', label: 'Link', Icon: LinkIcon },
    {
        key: 'blockquote',
        label: 'Quote',
        Icon: Quote,
        run: (c) => c.toggleBlockquote(),
    },
];

function TextMenu({
    editor,
    linking,
    setLinking,
}: {
    editor: Editor;
    linking: boolean;
    setLinking: (linking: boolean) => void;
}) {
    const { t } = useTranslation();
    const styleId = useId();
    const active = useEditorState({
        editor,
        selector: ({ editor }) => ({
            // 0 is body text, otherwise the heading's level.
            style:
                HEADINGS.find(({ level }) =>
                    editor.isActive('heading', { level }),
                )?.level ?? 0,
            bold: editor.isActive('bold'),
            italic: editor.isActive('italic'),
            strike: editor.isActive('strike'),
            link: editor.isActive('link'),
            blockquote: editor.isActive('blockquote'),
            href: editor.getAttributes('link').href as string | undefined,
        }),
    });
    // The address field closes with the menu, so the next selection starts on the tools.
    const options = useMemo<BubbleMenuProps['options']>(
        () => ({
            placement: 'top',
            offset: 8,
            onHide: () => setLinking(false),
        }),
        [setLinking],
    );

    return (
        <BubbleMenu
            editor={editor}
            pluginKey="textMenu"
            shouldShow={showTextMenu}
            options={options}
            className={MENU}
        >
            {linking ? (
                <LinkForm
                    editor={editor}
                    href={active.href}
                    onClose={() => setLinking(false)}
                />
            ) : (
                <div
                    role="toolbar"
                    aria-label={t('Formatting')}
                    className="flex"
                >
                    {/* Native, so focus stays inside the menu while it is open; a portaled list would close the menu. */}
                    <div className="relative border-r">
                        <label htmlFor={styleId} className="sr-only">
                            {t('Text style')}
                        </label>
                        <select
                            id={styleId}
                            value={active.style}
                            onChange={(event) => {
                                const heading = HEADINGS.find(
                                    ({ level }) =>
                                        level === Number(event.target.value),
                                );
                                const chain = editor.chain().focus();

                                (heading
                                    ? chain.setHeading({ level: heading.level })
                                    : chain.setParagraph()
                                ).run();
                            }}
                            className="h-8 cursor-pointer appearance-none rounded-l-md bg-transparent pr-7 pl-2.5 text-[13px] outline-none focus-visible:bg-accent"
                        >
                            <option value={0}>{t('Text')}</option>
                            {HEADINGS.map(({ label, level }) => (
                                <option key={level} value={level}>
                                    {t(label)}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            aria-hidden
                            className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground"
                        />
                    </div>
                    {TOOLS.map(({ key, label, Icon, run }) => (
                        <Toggle
                            key={key}
                            size="sm"
                            aria-label={t(label)}
                            title={t(label)}
                            pressed={active[key]}
                            onPressedChange={() =>
                                run
                                    ? run(editor.chain().focus()).run()
                                    : setLinking(true)
                            }
                            className={TOOL}
                        >
                            <Icon aria-hidden />
                        </Toggle>
                    ))}
                </div>
            )}
        </BubbleMenu>
    );
}

function ImageMenu({ editor }: { editor: Editor }) {
    const { t } = useTranslation();
    const id = useId();
    const { alt, layout } = useEditorState({
        editor,
        selector: ({ editor }) => {
            const { selection } = editor.state;

            return selection instanceof NodeSelection
                ? {
                      alt: String(selection.node.attrs.alt ?? ''),
                      layout: selection.node.attrs.layout as string | null,
                  }
                : { alt: '', layout: null };
        },
    });

    const setAttrs = (attrs: Record<string, unknown>) => {
        const { state, view } = editor;
        const { selection } = state;

        if (!(selection instanceof NodeSelection)) {
            return;
        }

        const tr = state.tr.setNodeMarkup(selection.from, undefined, {
            ...selection.node.attrs,
            ...attrs,
        });

        // Keep the image picked, so the menu stays while the alt text is typed or the layout changes.
        view.dispatch(
            tr.setSelection(NodeSelection.create(tr.doc, selection.from)),
        );
    };

    return (
        <BubbleMenu
            editor={editor}
            pluginKey="imageMenu"
            shouldShow={showImageMenu}
            options={IMAGE_MENU_OPTIONS}
            className={cn(MENU, 'items-center')}
        >
            <label htmlFor={id} className="sr-only">
                {t('Alt text')}
            </label>
            <input
                id={id}
                type="text"
                value={alt}
                onChange={(event) => setAttrs({ alt: event.target.value })}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === 'Escape') {
                        event.preventDefault();
                        editor.commands.focus();
                    }
                }}
                placeholder={t('Describe the image')}
                className={cn(FIELD, 'w-60')}
            />
            <div
                role="toolbar"
                aria-label={t('Image layout')}
                className="flex border-l"
            >
                {IMAGE_LAYOUTS.map(({ layout: value, label, Icon }) => (
                    <Toggle
                        key={label}
                        size="sm"
                        aria-label={t(label)}
                        title={t(label)}
                        pressed={layout === value}
                        onPressedChange={() => setAttrs({ layout: value })}
                        className={TOOL}
                    >
                        <Icon aria-hidden />
                    </Toggle>
                ))}
            </div>
        </BubbleMenu>
    );
}

function BlockMenu({
    editor,
    onImage,
}: {
    editor: Editor;
    onImage?: () => void;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const options = useMemo<FloatingMenuProps['options']>(
        () => ({ placement: 'left', offset: 12, onHide: () => setOpen(false) }),
        [],
    );

    const insert = (run: (chain: ChainedCommands) => ChainedCommands) => {
        run(editor.chain().focus()).run();
        setOpen(false);
    };

    const blocks: { label: string; Icon: LucideIcon; onClick: () => void }[] = [
        ...(onImage
            ? [
                  {
                      label: 'Image',
                      Icon: ImageIcon,
                      onClick: () => {
                          setOpen(false);
                          onImage();
                      },
                  },
              ]
            : []),
        ...HEADINGS.map(({ label, level, Icon }) => ({
            label,
            Icon,
            onClick: () => insert((chain) => chain.setHeading({ level })),
        })),
        {
            label: 'Quote',
            Icon: Quote,
            onClick: () => insert((chain) => chain.toggleBlockquote()),
        },
        {
            label: 'Bulleted list',
            Icon: List,
            onClick: () => insert((chain) => chain.toggleBulletList()),
        },
        {
            label: 'Numbered list',
            Icon: ListOrdered,
            onClick: () => insert((chain) => chain.toggleOrderedList()),
        },
        {
            label: 'Divider',
            Icon: Minus,
            onClick: () => insert((chain) => chain.setHorizontalRule()),
        },
    ];

    return (
        <FloatingMenu
            editor={editor}
            pluginKey="blockMenu"
            options={options}
            className="z-20"
        >
            <button
                type="button"
                aria-label={t('Add a block')}
                title={t('Add a block')}
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className="grid size-8 place-items-center rounded-full border bg-background text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
            >
                <Plus
                    aria-hidden
                    className={cn(
                        'size-4 motion-safe:transition-transform',
                        open && 'rotate-45',
                    )}
                />
            </button>
            {/* Opens over the empty line, so the "+" keeps its place: four up on phones, one row from sm. */}
            {open && (
                <div
                    role="toolbar"
                    aria-label={t('Insert')}
                    className={cn(
                        MENU,
                        'absolute top-0 left-full ml-2 grid w-max grid-cols-[repeat(4,2rem)] sm:grid-flow-col sm:grid-cols-none',
                    )}
                >
                    {blocks.map(({ label, Icon, onClick }) => (
                        <button
                            key={label}
                            type="button"
                            aria-label={t(label)}
                            title={t(label)}
                            onClick={onClick}
                            className={cn(TOOL, 'rounded-md')}
                        >
                            <Icon aria-hidden className="size-4" />
                        </button>
                    ))}
                </div>
            )}
        </FloatingMenu>
    );
}

export type RichTextEditorProps = {
    /** The editor instance, for reading the document (`getJSON()`) or swapping it (`commands.setContent`). */
    ref?: Ref<Editor | null>;
    /** The starting document; read once. Swap later content through the editor instance. */
    defaultValue?: JSONContent;
    /** Any change to the document; read it from the editor when it is needed. */
    onChange?: () => void;
    /** Uploads an image and returns its media uuid and URL. Without it the editor takes no images. */
    upload?: Upload;
    placeholder?: string;
    /** The accessible name of the writing area. */
    label?: string;
    className?: string;
};

/**
 * A Tiptap writing surface styled like the page it renders on (`.rich-text`): formatting
 * appears over a selection, block inserts beside an empty line, and images upload through
 * `upload` from the "+" menu, a paste or a drop. Schema: ./extensions.ts.
 */
export default function RichTextEditor({
    ref,
    defaultValue,
    onChange,
    upload,
    placeholder,
    label,
    className,
}: RichTextEditorProps) {
    const { t } = useTranslation();
    const uploadRef = useRef(upload);
    const changeRef = useRef(onChange);
    const file = useRef<HTMLInputElement>(null);
    const [linking, setLinking] = useState(false);

    useEffect(() => {
        uploadRef.current = upload;
        changeRef.current = onChange;
    });

    // Fixed for the editor's life: changing them would rebuild it.
    const [uploads] = useState(() => Boolean(upload));
    const [extensions] = useState(() => [
        ...schema(placeholder ?? t('Start writing…')),
        Writer.configure({
            upload: uploads
                ? (picked) =>
                      uploadRef.current?.(picked) ??
                      Promise.reject(new Error('Uploads are off.'))
                : undefined,
            onLink: () => setLinking(true),
        }),
    ]);
    const [content] = useState(() => defaultValue ?? EMPTY);
    const [editorProps] = useState<UseEditorOptions['editorProps']>(() => ({
        attributes: {
            class: cn('rich-text min-h-[50svh] outline-none', className),
            role: 'textbox',
            'aria-multiline': 'true',
            'aria-label': label ?? t('Content'),
        },
    }));

    const editor = useEditor({
        extensions,
        content,
        // NOTE: Inertia may render pages on the server; the editor only exists in the browser.
        immediatelyRender: false,
        editorProps,
        onUpdate: () => changeRef.current?.(),
    });

    useImperativeHandle<Editor | null, Editor | null>(ref, () => editor, [
        editor,
    ]);

    return (
        <div className="relative">
            {/* The editor mounts in the browser after the first paint; hold its first lines meanwhile. */}
            {!editor && (
                <div aria-hidden className="space-y-3 pt-1">
                    <Skeleton className="h-4 w-11/12" />
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
            )}
            <EditorContent editor={editor} />
            {/* The menus build their own DOM, so they only exist with the editor. */}
            {editor && (
                <>
                    <TextMenu
                        editor={editor}
                        linking={linking}
                        setLinking={setLinking}
                    />
                    {uploads && <ImageMenu editor={editor} />}
                    <BlockMenu
                        editor={editor}
                        onImage={
                            uploads ? () => file.current?.click() : undefined
                        }
                    />
                </>
            )}
            {/* Outside the menus: a hidden menu leaves the DOM, and its input's change would be lost. */}
            {uploads && (
                <input
                    ref={file}
                    type="file"
                    accept={IMAGE_TYPES}
                    hidden
                    tabIndex={-1}
                    onChange={(event) => {
                        const picked = event.target.files?.[0];

                        event.target.value = '';

                        if (picked && editor && uploadRef.current) {
                            insertImages(editor.view, [picked], (image) =>
                                uploadRef.current!(image),
                            );
                            editor.commands.focus();
                        }
                    }}
                />
            )}
        </div>
    );
}
