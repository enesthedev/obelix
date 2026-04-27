<?php

use App\Actions\Editor\StoreEditorImage;
use App\Http\Requests\EditorContentRequest;
use App\Support\RichText\RichText;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Tests\Fixtures\Article;

beforeEach(function () {
    Storage::fake('public');
    Article::createTable();
});

/**
 * @param  list<array<string, mixed>>  $content
 * @return array<string, mixed>
 */
function doc(array $content): array
{
    return ['type' => 'doc', 'content' => $content];
}

/**
 * @return array<string, mixed>
 */
function paragraph(string $text, array $marks = []): array
{
    return ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text, 'marks' => $marks]]];
}

/**
 * @return array<string, array<string, mixed>>
 */
function editorPayload(): array
{
    return [
        'title' => ['en' => 'Hello', 'tr' => 'Merhaba'],
        'slug' => ['en' => 'hello', 'tr' => 'merhaba'],
        'meta_title' => ['en' => '', 'tr' => ''],
        'meta_description' => ['en' => '', 'tr' => ''],
        'body' => ['en' => doc([paragraph('Hello')]), 'tr' => doc([paragraph('Merhaba')])],
    ];
}

test('each language keeps its own content', function () {
    $article = Article::create(editorPayload());

    expect($article->fresh()->toEditor())
        ->en->title->toBe('Hello')
        ->en->slug->toBe('hello')
        ->tr->title->toBe('Merhaba')
        ->and($article->richHtml('tr'))->toBe('<p>Merhaba</p>')
        ->and($article->richHtml('en'))->toBe('<p>Hello</p>');
});

test('a language with nothing written opens empty, not in another language', function () {
    $article = Article::create(['title' => ['en' => 'Hello'], 'body' => ['en' => doc([paragraph('Hello')])]]);

    expect($article->toEditor()['tr'])->toBe([
        'title' => '',
        'slug' => '',
        'meta_title' => '',
        'meta_description' => '',
        'body' => RichText::EMPTY,
    ]);
});

test('only the editor schema renders', function () {
    $html = RichText::html(doc([
        paragraph('<script>alert(1)</script>'),
        paragraph('click', [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]]),
        ['type' => 'iframe', 'attrs' => ['src' => 'https://example.com']],
        ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Title']]],
    ]));

    expect($html)
        ->not->toContain('<script>')
        ->not->toContain('javascript:')
        ->not->toContain('iframe')
        ->toContain('&lt;script&gt;')
        ->toContain('<h2>Title</h2>');
});

test('images upload onto the model and render from their own files only', function () {
    $article = Article::create(editorPayload());
    $other = Article::create(editorPayload());

    $own = app(StoreEditorImage::class)->handle($article, UploadedFile::fake()->image('own.png', 800, 600));
    $foreign = app(StoreEditorImage::class)->handle($other, UploadedFile::fake()->image('foreign.png'));

    $article->update(['body' => ['en' => doc([
        ['type' => 'image', 'attrs' => ['src' => 'blob:stale', 'media' => $own['media'], 'layout' => 'left']],
        ['type' => 'image', 'attrs' => ['src' => $foreign['src'], 'media' => $foreign['media']]],
        ['type' => 'image', 'attrs' => ['src' => 'https://example.com/x.png']],
    ])]]);

    $images = $article->fresh()->toEditor()['en']['body']['content'];

    expect($own['src'])->toBeString()
        ->and($images)->toHaveCount(1)
        ->and($images[0]['attrs'])->toMatchArray(['media' => $own['media'], 'width' => 800, 'height' => 600, 'layout' => 'left'])
        ->and($images[0]['attrs']['src'])->not->toBe('blob:stale')
        ->and($article->fresh()->richHtml('en'))->toContain('data-layout="left"')->not->toContain('example.com');
});

test('an image layout outside left and right renders full width', function () {
    expect(RichText::html(doc([['type' => 'image', 'attrs' => ['src' => '/a.png', 'layout' => 'center']]])))
        ->not->toContain('data-layout');
});

test('the editor payload is validated per language', function () {
    $rules = (new EditorContentRequest)->rules();

    expect(Validator::make(editorPayload(), $rules)->passes())->toBeTrue();

    $invalid = editorPayload();
    $invalid['body']['tr'] = ['type' => 'paragraph'];
    $invalid['slug']['en'] = 'Not A Slug';
    $invalid['title']['de'] = 'Hallo';

    expect(Validator::make($invalid, $rules)->errors()->keys())
        ->toContain('body.tr', 'slug.en', 'title');
});
