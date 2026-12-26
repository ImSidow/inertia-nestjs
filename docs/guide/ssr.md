---
description: "Server-side rendering for Inertia.js in NestJS with React, Vue or Svelte, with automatic fallback to client rendering."
---

# Server-side rendering (SSR)

Turn on SSR in the module options and run the SSR server next to your app:

```ts
InertiaModule.forRoot({
    ssr: {
        enabled: true,
        url: 'http://127.0.0.1:13714',
        exclude: ['/admin/*'], // client-render these routes
    },
});
```

```bash
npm run build:ssr && npm run serve:ssr   # scripts added by the scaffold
```

- **Fallback:** if the SSR server is down, slower than `timeout` (5 s by default), or the bundle is missing, the page is rendered in the browser instead, with no error for the user.
- **Bundle location:** the adapter finds `bootstrap/ssr/ssr.mjs` or `bootstrap/ssr/ssr.js` on its own. Only set `bundlePath` for another location, and make it match your build exactly, because a wrong path silently turns SSR off.
- **`exclude`:** takes glob patterns. `/admin` matches only that path, and `/admin/*` matches everything under it. For a single route, use `@Inertia('Reports/Live', { ssr: false })`.

## SSR entry: React

```tsx
import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import ReactDOMServer from 'react-dom/server';

createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        resolve: async (name) => {
            const pages = import.meta.glob('./pages/**/*.tsx');
            return ((await pages[`./pages/${name}.tsx`]()) as any).default;
        },
        setup: ({ App, props }) => <App {...props} />,
    }),
);
```

## SSR entry: Vue

```ts
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createInertiaApp } from '@inertiajs/vue3';
import createServer from '@inertiajs/vue3/server';

createServer((page) =>
    createInertiaApp({
        page,
        render: renderToString,
        resolve: async (name) => {
            const pages = import.meta.glob('./pages/**/*.vue');
            return ((await pages[`./pages/${name}.vue`]()) as any).default;
        },
        setup: ({ App, props, plugin }) => createSSRApp({ render: () => h(App, props) }).use(plugin),
    }),
);
```

## SSR entry: Svelte

Svelte has no `render` option: `setup` renders with `svelte/server` and returns its result. Set page titles with `<svelte:head><title>…</title></svelte:head>`; there is no `title` callback.

```ts
import { createInertiaApp } from '@inertiajs/svelte';
import createServer from '@inertiajs/svelte/server';
import { render } from 'svelte/server';

createServer((page) =>
    createInertiaApp({
        page,
        resolve: (name) => {
            const pages = import.meta.glob('./pages/**/*.svelte');
            return pages[`./pages/${name}.svelte`]() as any;
        },
        setup: ({ App, props }) => render(App, { props }),
    }),
);
```
