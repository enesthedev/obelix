import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import { defineConfig, lazyPlugins } from 'vite-plus';

// `vp build --mode private` builds the signed-in pages outside public/,
// served by Laravel behind auth (docs/adr/0001-private-app-bundle.md).
export default defineConfig(({ mode }) => {
    const isPrivate = mode === 'private';

    return {
        plugins: lazyPlugins(() => [
            laravel(
                isPrivate
                    ? {
                          input: [
                              'resources/css/app.css',
                              'resources/js/app-private.tsx',
                          ],
                          publicDirectory: 'storage/app/private',
                          buildDirectory: '_app',
                      }
                    : {
                          input: [
                              'resources/css/app.css',
                              'resources/js/app.tsx',
                          ],
                          refresh: true,
                          fonts: [
                              bunny('Instrument Sans', {
                                  weights: [400, 500, 600],
                              }),
                          ],
                      },
            ),
            inertia(),
            react(),
            babel({
                presets: [reactCompilerPreset()],
            }),
            tailwindcss(),
            ...(isPrivate ? [] : [wayfinder({ formVariants: true })]),
        ]),
        server: {
            watch: {
                ignored: [
                    '**/.agents/**',
                    '**/.claude/**',
                    '**/.cursor/**',
                    '**/.junie/**',
                    '**/.worktrees/**',
                    '**/vendor/**',
                ],
            },
        },
        lint: {
            ignorePatterns: [
                'vendor/**',
                'node_modules/**',
                'public/**',
                'bootstrap/ssr/**',
                'tailwind.config.js',
                'resources/js/actions/**',
                'resources/js/components/ui/*',
                'resources/js/routes/**',
                'resources/js/wayfinder/**',
            ],
            options: {
                denyWarnings: true,
                typeAware: true,
            },
        },
        fmt: {
            printWidth: 80,
            tabWidth: 4,
            singleQuote: true,
            semi: true,
            singleAttributePerLine: false,
            htmlWhitespaceSensitivity: 'css',
            ignorePatterns: [
                '.ai/**',
                '.github/**',
                '.mcp.json',
                'AGENTS.md',
                'boost.json',
                'composer.json',
                'resources/js/components/ui/*',
                'resources/views/mail/*',
            ],
            sortTailwindcss: {
                functions: ['clsx', 'cn', 'cva'],
                stylesheet: 'resources/css/app.css',
            },
        },
    };
});
