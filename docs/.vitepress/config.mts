// A plain object instead of defineConfig(), so the docs build with `npx vitepress`
// and vitepress doesn't have to be a dependency of the package.

const site = 'https://imsidow.github.io/inertia-nestjs/';
const description =
    'Inertia.js adapter for NestJS: build React, Vue and Svelte single-page apps with NestJS controllers, SSR, validation and Inertia v3 props. Works with Express, Fastify and NodeAdapter.';

export default {
    title: 'inertia-nestjs',
    titleTemplate: ':title | inertia-nestjs, the Inertia.js adapter for NestJS',
    description,
    base: '/inertia-nestjs/',
    lang: 'en-US',
    cleanUrls: true,
    lastUpdated: true,
    // superpowers/ holds local planning notes, not site pages.
    srcExclude: ['superpowers/**'],
    sitemap: { hostname: site },
    head: [
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:site_name', content: 'inertia-nestjs' }],
        ['meta', { name: 'twitter:card', content: 'summary' }],
    ],
    transformHead: ({ pageData }) => {
        const path = pageData.relativePath.replace(/(index)?\.md$/, '');
        return [
            ['link', { rel: 'canonical', href: site + path }],
            ['meta', { property: 'og:url', content: site + path }],
            ['meta', { property: 'og:title', content: pageData.title || 'inertia-nestjs' }],
            ['meta', { property: 'og:description', content: pageData.description || description }],
        ];
    },
    themeConfig: {
        nav: [
            { text: 'Guide', link: '/guide/introduction' },
            { text: 'API', link: '/reference/api' },
            { text: 'npm', link: 'https://www.npmjs.com/package/inertia-nestjs' },
        ],
        sidebar: [
            {
                text: 'Getting started',
                items: [
                    { text: 'Introduction', link: '/guide/introduction' },
                    { text: 'Installation and quick start', link: '/guide/installation' },
                    { text: 'Root template', link: '/guide/root-template' },
                    { text: 'Express, Fastify and NodeAdapter', link: '/guide/platforms' },
                ],
            },
            {
                text: 'Guide',
                items: [
                    { text: 'Rendering pages', link: '/guide/rendering' },
                    { text: 'Shared data', link: '/guide/shared-data' },
                    { text: 'Validation and errors', link: '/guide/validation' },
                    { text: 'Props', link: '/guide/props' },
                    { text: 'Partial reloads', link: '/guide/partial-reloads' },
                    { text: 'Redirects, flash and history', link: '/guide/redirects' },
                    { text: 'Server-side rendering', link: '/guide/ssr' },
                    { text: 'Testing', link: '/guide/testing' },
                ],
            },
            {
                text: 'Reference',
                items: [
                    { text: 'API reference', link: '/reference/api' },
                    { text: 'Inertia v3 protocol support', link: '/reference/protocol-support' },
                ],
            },
        ],
        socialLinks: [{ icon: 'github', link: 'https://github.com/ImSidow/inertia-nestjs' }],
        editLink: {
            pattern: 'https://github.com/ImSidow/inertia-nestjs/edit/main/docs/:path',
            text: 'Edit this page on GitHub',
        },
        search: { provider: 'local' },
        footer: { message: 'Released under the MIT License.' },
    },
};
