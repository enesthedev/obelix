import Heading from '@tiptap/extension-heading';
import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { Fragment, Slice } from '@tiptap/pm/model';
import { Plugin, PluginKey, Selection } from '@tiptap/pm/state';
import { dropPoint } from '@tiptap/pm/transform';
import type { EditorView } from '@tiptap/pm/view';
import type { JSONContent } from '@tiptap/react';
import { Extension, textblockTypeInputRule } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Heading1, Heading2, Heading3 } from 'lucide-react';

/*
 * The editor's schema. NOTE: keep in step with app/Support/RichText/RichText.php, which renders
 * only these nodes on the server: a node added here and not there is dropped from the page.
 */

export type Upload = (file: File) => Promise<{ media: string; src: string }>;

export const EMPTY: JSONContent = {
    type: 'doc',
    content: [{ type: 'paragraph' }],
};

/** What the server takes for editor images (EditorImageRequest). */
export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp';

/**
 * The menu's Heading 1–3 are h2–h4 on the page, so the page title stays its one h1.
 * Their markdown ("# " to "### ") and ⌘/Ctrl+Alt+1–3 follow the labels, not the tags.
 */
export const HEADINGS = [
    { label: 'Heading 1', level: 2, Icon: Heading1 },
    { label: 'Heading 2', level: 3, Icon: Heading2 },
    { label: 'Heading 3', level: 4, Icon: Heading3 },
] as const;

const RichHeading = Heading.extend({
    addInputRules() {
        return HEADINGS.map(({ level }, i) =>
            textblockTypeInputRule({
                find: new RegExp(`^(#{${i + 1}})\\s$`),
                type: this.type,
                getAttributes: { level },
            }),
        );
    },
    addKeyboardShortcuts() {
        return Object.fromEntries(
            HEADINGS.map(({ level }, i) => [
                `Mod-Alt-${i + 1}`,
                () => this.editor.commands.toggleHeading({ level }),
            ]),
        );
    },
}).configure({ levels: HEADINGS.map(({ level }) => level) });

/**
 * Images. `media` is the medialibrary uuid the server resolves `src` from; an image without
 * one (pasted from another site) is dropped on the server, so only uploads are kept.
 * `layout` floats the image left or right with the text beside it; null is full width.
 * NOTE: keep in step with app/Support/RichText/RichImage.php.
 */
const RichImage = Image.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            media: { default: null },
            layout: {
                default: null,
                parseHTML: (element) => element.getAttribute('data-layout'),
                renderHTML: ({ layout }) =>
                    layout ? { 'data-layout': layout } : {},
            },
        };
    },
    parseHTML() {
        return [{ tag: 'img[src][media]' }];
    },
});

/** The schema. Underline is off: links are the body's underlined text. */
export function schema(placeholder: string) {
    return [
        StarterKit.configure({
            heading: false,
            code: false,
            codeBlock: false,
            underline: false,
            link: { openOnClick: false, autolink: true },
        }),
        RichHeading,
        RichImage,
        Placeholder.configure({ placeholder }),
    ];
}

/** Replaces each still-uploading copy of an image (its blob URL) with the upload, or drops it. */
function settle(
    view: EditorView,
    temp: string,
    uploaded: { media: string; src: string } | null,
) {
    if (view.isDestroyed) {
        return;
    }

    const { tr } = view.state;

    view.state.doc.descendants((node, pos) => {
        if (node.type.name !== 'image' || node.attrs.src !== temp) {
            return;
        }

        const at = tr.mapping.map(pos);

        if (uploaded) {
            tr.setNodeMarkup(at, undefined, { ...node.attrs, ...uploaded });
        } else {
            tr.delete(at, at + node.nodeSize);
        }
    });

    if (tr.docChanged) {
        // Undo should remove the image, not bring back its blob.
        view.dispatch(tr.setMeta('addToHistory', false));
    }
}

/**
 * Puts each image in the document at once, shown from its local file while it uploads, so
 * writing carries on. `at` is a drop position; without it the image replaces the selection.
 */
export function insertImages(
    view: EditorView,
    files: File[],
    upload: Upload,
    at?: number,
) {
    // Dropped files go in at one point, each before the last, so walk them backwards.
    for (const file of at === undefined ? files : files.toReversed()) {
        const temp = URL.createObjectURL(file);
        const node = view.state.schema.nodes.image.create({
            src: temp,
            alt: '',
        });
        const { tr } = view.state;

        if (at === undefined) {
            tr.replaceSelectionWith(node);

            // Write on after the image: left picked, the next key or paste would replace it.
            let after = 0;

            tr.doc.descendants((child, pos) => {
                if (child.type.name === 'image' && child.attrs.src === temp) {
                    after = pos + child.nodeSize;
                }
            });

            if (after === tr.doc.content.size) {
                tr.insert(after, view.state.schema.nodes.paragraph.create());
            }

            tr.setSelection(
                Selection.findFrom(tr.doc.resolve(after), 1, true) ??
                    tr.selection,
            );
        } else {
            const slice = new Slice(Fragment.from(node), 0, 0);

            tr.insert(dropPoint(tr.doc, at, slice) ?? at, node);
        }

        view.dispatch(tr.scrollIntoView());

        void upload(file)
            .then(
                (uploaded) => settle(view, temp, uploaded),
                () => settle(view, temp, null),
            )
            .finally(() => URL.revokeObjectURL(temp));
    }
}

const imagesIn = (files?: FileList | null) =>
    Array.from(files ?? []).filter((file) => file.type.startsWith('image/'));

/** Pasted and dropped image files upload into the document; ⌘/Ctrl+K links the selection. */
export const Writer = Extension.create<{
    upload?: Upload;
    onLink: () => void;
}>({
    name: 'writer',

    addOptions() {
        return { upload: undefined, onLink: () => {} };
    },

    addKeyboardShortcuts() {
        return {
            'Mod-k': () => {
                if (this.editor.state.selection.empty) {
                    return false;
                }

                this.options.onLink();

                return true;
            },
        };
    },

    addProseMirrorPlugins() {
        const { upload } = this.options;

        if (!upload) {
            return [];
        }

        return [
            new Plugin({
                key: new PluginKey('imageUpload'),
                props: {
                    handlePaste: (view, event) => {
                        // Office apps put a picture of copied text beside the text itself.
                        if (event.clipboardData?.types.includes('text/plain')) {
                            return false;
                        }

                        const files = imagesIn(event.clipboardData?.files);

                        if (files.length === 0) {
                            return false;
                        }

                        insertImages(view, files, upload);

                        return true;
                    },
                    handleDrop: (view, event, _slice, moved) => {
                        const files = moved
                            ? []
                            : imagesIn(event.dataTransfer?.files);

                        if (files.length === 0) {
                            return false;
                        }

                        const at = view.posAtCoords({
                            left: event.clientX,
                            top: event.clientY,
                        })?.pos;

                        insertImages(
                            view,
                            files,
                            upload,
                            at ?? view.state.selection.from,
                        );

                        return true;
                    },
                },
            }),
        ];
    },
});
