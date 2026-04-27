---
name: rich-text-editor
description: "Adds the Tiptap rich text editor to a model: a full-page writer with autosave, per-language title, body, slug and SEO, and image upload, or the bare editor inside a form. Use when a feature needs written content (posts, pages, articles, descriptions), a WYSIWYG or rich text field, a writer or editor page, or when changing what the editor can do (a new node, mark or menu item)."
---

# Rich text editor

Obelix ships the editor as building blocks. A product wires them to its own model. Nothing here has a model or page of its own.

## The pieces

| Piece | Path | What it does |
|---|---|---|
| Schema (browser) | `resources/js/components/editor/extensions.ts` | Tiptap extensions, `EMPTY`, `Upload`, paste/drop upload |
| Editor | `resources/js/components/editor/rich-text-editor.tsx` | `RichTextEditor`: the writing surface, selection menu, image menu, "+" block menu |
| Full-page writer | `resources/js/components/editor/editor-page.tsx` | `EditorPage`: header, language tabs, save state, SEO dialog, title, body |
| Autosave | `resources/js/hooks/use-autosave.ts` | `useAutosave`: debounced serial saves, retry, ⌘/Ctrl+S, leave guard |
| Schema (server) | `app/Support/RichText/RichText.php`, `RichImage.php` | Renders a document to safe HTML; `RichText::FIELDS`, `RichText::locales()` |
| Model trait | `app/Models/Concerns/HasRichContent.php` | Translations + media; `toEditor()`, `richHtml()` |
| Validation | `app/Http/Requests/EditorContentRequest.php`, `app/Rules/TiptapDocument.php` | Per-language rules for the writer's payload |
| Images | `app/Actions/Editor/StoreEditorImage.php`, `app/Http/Requests/EditorImageRequest.php` | Stores an upload on the model, answers `{ media, src }` |
| Styles | `.rich-text` in `resources/css/app.css`, "Long-form content" in `DESIGN.md` | The same look in the editor and on the page |

## Add a full-page writer to a model

The writer edits a record that already exists. A "New" button creates an empty draft (POST, then redirect to its writer), so saves and image uploads always have an id.

1. **Migration**: one nullable `json` column per field in `RichText::FIELDS` (`title`, `slug`, `meta_title`, `meta_description`, `body`). Each holds `{ "en": …, "tr": … }`.
2. **Model**: the model implements `HasMedia` and uses `HasRichContent` (it brings `HasTranslations` and `InteractsWithMedia`). Set `#[Fillable(RichText::FIELDS)]` and `public array $translatable = RichText::FIELDS;`. A model with its own media collections defines `registerMediaCollections()` and calls `$this->registerEditorImages()` in it. Do the same for conversions with `registerEditorImageConversions()`.
3. **Permission**: add a case to `app/Enums/Permission.php` and a migration that creates it (see `create_default_roles`). Guard the routes with `can:` middleware (ADR 0003).
4. **Routes** (`routes/web.php`, inside the `auth` + `verified` group):

        Route::get('articles/{article}/write', [ArticleController::class, 'edit'])->name('articles.edit')->translate();
        Route::put('articles/{article}', [ArticleController::class, 'update'])->name('articles.update');
        Route::post('articles/{article}/images', [ArticleController::class, 'image'])->name('articles.images.store');

    Only the GET route is `->translate()`d. Add its URI to `lang/{locale}/routes.php` for every language and run `php artisan translated-routes:validate`.
5. **Request**: `ArticleRequest extends EditorContentRequest`. Add `authorize()` if the route doesn't already guard it, and add rules with `[...parent::rules(), 'slug.*' => [...]]`. A unique slug per language is the product's call, for example `Rule::unique('articles', 'slug->'.$locale)` per locale.
6. **Controller**:

        public function edit(Article $article): Response
        {
            return Inertia::render('articles/write', ['article' => ['id' => $article->id, 'content' => $article->toEditor()]]);
        }

        public function update(ArticleRequest $request, Article $article): RedirectResponse
        {
            $article->update($request->validated());

            return back();
        }

        public function image(EditorImageRequest $request, Article $article, StoreEditorImage $store): JsonResponse
        {
            return response()->json($store->handle($article, $request->file('image')), 201);
        }

    No toast on update: autosave runs every few seconds and the header shows the state.
7. **Page**: `resources/js/pages/articles/write.tsx`. A page name that ends in `/write` gets no app shell (`resources/js/app-private.tsx`).

        import ArticleController from '@/actions/App/Http/Controllers/ArticleController';
        import EditorPage from '@/components/editor/editor-page';
        import type { EditorContent } from '@/components/editor/editor-page';
        import { useLocalizedRoute, useTranslation } from '@/lib/i18n';
        import articlesIndex from '@/routes/articles/index';

        export default function Write({ article }: { article: { id: number; content: EditorContent } }) {
            const { t } = useTranslation();
            const index = useLocalizedRoute(articlesIndex);

            return (
                <EditorPage
                    title={t('Edit article')}
                    content={article.content}
                    action={ArticleController.update({ article: article.id })}
                    upload={ArticleController.image({ article: article.id })}
                    back={{ href: index().url, label: t('Articles') }}
                />
            );
        }

    Put extra buttons (Publish, Preview) in `actions`. They make their own requests; call them after `saveNow` if they need the latest writing.
8. **Show it**: render `{!! $article->richHtml() !!}` in Blade, or pass `richHtml()` as a prop and render it inside `<div className="rich-text" dangerouslySetInnerHTML={{ __html: html }} />`. The HTML is safe to inject: it comes only from the schema, text is escaped and unsafe links are dropped. Use `getTranslation('title', $locale)` for the other fields (with fallback on public pages).
9. **Strings**: every new `t()` / `__()` string gets a Turkish entry in `lang/dashboard/tr.json` (`TranslationsTest`).
10. **Tests**: cover the permission (403), a save of every language, and that a foreign image is dropped. `tests/Feature/RichContentTest.php` shows the patterns.

## Only the editor (inside a form)

`<RichTextEditor ref={editor} defaultValue={doc} onChange={...} />` is a plain field. Read `editor.current?.getJSON()` when the form sends, validate it with `new TiptapDocument`, and render it with `RichText::html($doc)`. Leave out `upload` and the editor takes no images. Use `useAutosave` on its own for any other form that should save as you type.

## Changing the schema

The browser and the server each have a copy of the schema, and they must change together:

1. Add the extension in `extensions.ts` (`schema()`) and, if it needs a button, in the matching menu in `rich-text-editor.tsx` (`TOOLS` for marks, `blocks` in `BlockMenu` for nodes).
2. Add the same node or mark to `RichText::html()` (tiptap-php ships most of them; extend one for custom attributes, as `RichImage` does).
3. Style it under `.rich-text` in `app.css` with tokens, and note it in `DESIGN.md`.
4. Add a test that renders it through `RichText::html()`, and one that unknown attributes don't leak.

A node in the browser that the server doesn't know is silently dropped from the page. Raw HTML is never rendered.

## Rules

- Don't add another editor library or a second rich text component; extend this one.
- Never render user HTML directly: store the Tiptap JSON and render it through `RichText::html()` / `richHtml()`.
- Language keys come from `RichText::locales()` (built from `App\Enums\Locale`), never a hard-coded list.
- Images are only kept when they are this model's uploads (`media` uuid). Pasted images from other sites are dropped on purpose.
