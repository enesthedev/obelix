<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: #ffffff;
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        {{-- A public page lists its other languages; every other page stays out of search (docs/adr/0004-every-string-is-translatable.md) --}}
        @if ($alternates = $page['props']['alternates'] ?? [])
            <link rel="canonical" href="{{ $alternates[app()->getLocale()] }}">
            {{-- Not @hreflang: it builds from the route's defaults too, which adds Route::inertia's component as a query. --}}
            @foreach ($alternates as $code => $href)
                <link rel="alternate" hreflang="{{ $code }}" href="{{ $href }}">
            @endforeach
            <link rel="alternate" hreflang="x-default" href="{{ $alternates[\App\Enums\Locale::default()->value] }}">
            <meta property="og:locale" content="{{ \App\Enums\Locale::from(app()->getLocale())->ogLocale() }}">
            @foreach (\App\Enums\Locale::cases() as $locale)
                @unless ($locale->value === app()->getLocale())
                    <meta property="og:locale:alternate" content="{{ $locale->ogLocale() }}">
                @endunless
            @endforeach
        @else
            <meta name="robots" content="noindex">
        @endif

        @fonts

        @viteReactRefresh
        {{-- Signed-in users load the private bundle (docs/adr/0001-private-app-bundle.md) --}}
        @php($build = \App\Support\Vite::buildFor(request()))
        @vite(['resources/css/app.css', $build === \App\Support\Vite::PRIVATE_BUILD ? 'resources/js/app-private.tsx' : 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"], $build)
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
