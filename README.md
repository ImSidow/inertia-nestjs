# inertia-nestjs

**The Inertia.js adapter for NestJS.** Build React, Vue or Svelte single-page apps on top of your NestJS controllers, with no REST or GraphQL API and no client-side router.

**Documentation: [imsidow.github.io/inertia-nestjs](https://imsidow.github.io/inertia-nestjs/)**

[![npm version](https://img.shields.io/npm/v/inertia-nestjs.svg)](https://www.npmjs.com/package/inertia-nestjs)
[![npm downloads](https://img.shields.io/npm/dm/inertia-nestjs.svg)](https://www.npmjs.com/package/inertia-nestjs)
[![CI](https://github.com/ImSidow/inertia-nestjs/actions/workflows/ci.yml/badge.svg)](https://github.com/ImSidow/inertia-nestjs/actions/workflows/ci.yml)
[![Inertia.js v3](https://img.shields.io/badge/Inertia.js-v3-9553e9.svg)](https://inertiajs.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

```ts
@Get('users')
@Inertia('Users/Index')
async index() {
    return { users: await this.users.findAll() };
}
```

Your controller returns props, and `inertia-nestjs` hands them to a React, Vue or Svelte page component, `resources/js/pages/Users/Index.tsx` here. Links and forms navigate without full page reloads, while routing, auth, validation and data loading stay on the server, where NestJS already handles them well.

## Why inertia-nestjs

- **Implements the Inertia v3 protocol**: partial reloads, deferred, lazy, merge, once and infinite-scroll props, flash data, history encryption, asset versioning and URL fragments in redirects.
- **Runs on every NestJS platform**: Express, Fastify and the native `node:http` `NodeAdapter` (NestJS 12.3+), on NestJS 10, 11 and 12.
- **Server-side rendering** with automatic fallback to client rendering when the SSR server is down, slow or excluded for a route.
- **Validation that feels like Laravel**: `class-validator` errors are flashed and shown next to each field after a redirect back, with no extra code in your handlers.
- **Error pages**: render your own 404 and 500 page components instead of raw JSON.
- **One-command setup**: `npx inertia-nestjs react`, `vue` or `svelte` scaffolds Vite, SSR and the root template.
- **Testing helpers** to assert Inertia responses in your e2e tests.

### Inertia v3 protocol support

Targets the Inertia **v3** protocol and client (`@inertiajs/react` / `@inertiajs/vue3` / `@inertiajs/svelte` 3.x).

| Feature | Supported | API |
| :--- | :--- | :--- |
| Page object, asset versioning (`409`), `Vary: X-Inertia` | Yes | `InertiaModule.forRoot({ version })` |
| Shared data and shared prop keys (`sharedProps`) | Yes | `sharedProps`, `HandleInertiaRequests.share()` |
| Partial reloads, nested (dot-path) props | Yes | `only` / `except` on the client |
| Optional, always and deferred props | Yes | `lazy()`, `always()`, `defer()` |
| Rescued deferred props | Yes | `defer(fn, { rescue: true })` |
| Merge, prepend and deep merge, `matchOn` | Yes | `merge()`, `deepMerge()`, `defer(fn, { merge })` |
| Once props | Yes | `once()` |
| Infinite scroll | Yes | `scroll()` |
| Validation errors | Yes | `InertiaValidationPipe`, `@InertiaValidate()` |
| Flash data | Yes | `InertiaService.flash()` |
| Redirects (`303`), external and fragment redirects | Yes | `location()`, `preserveFragment()` |
| History encryption | Yes | `encryptHistory` |
| Big integers | Yes | `preserveBigIntegers` |
| Error pages through Inertia | Yes | `handleExceptionsUsing` |
| Server-side rendering | Yes | `ssr` options |
| Testing helpers | Yes | `inertia-nestjs/testing` |
| Named error bags (`X-Inertia-Error-Bag`) | Not yet | |
| Live props | Not yet | |
| Precognition | Not yet | |
| DevTools protocol | Not yet | |

The design follows [inertia-laravel](https://github.com/inertiajs/inertia-laravel), the official adapter, so the Inertia docs apply almost word for word. Every release runs the full test suite on Node 20, 22 and 24 against NestJS 10, 11 and 12. Before release, it is also checked in real React, Vue and Svelte apps on Express, Fastify and `NodeAdapter`, in Chromium, Firefox and WebKit.

## Contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [Root template](#root-template)
- [Bootstrapping `main.ts`](#bootstrapping-maints) (Express, Fastify, `NodeAdapter`)
- [Rendering pages](#rendering-pages)
- [Shared data](#shared-data)
- [Validation and errors](#validation-and-errors)
- [Props: lazy, always, deferred, merge, once, scroll](#props)
- [Partial reloads and nested props](#partial-reloads-and-nested-props)
- [Redirects, flash data and history](#redirects-flash-data-and-history)
- [Server-side rendering](#server-side-rendering-ssr)
- [Testing](#testing)
- [API reference](#api-reference)

## Installation

```bash
npm install inertia-nestjs
```

Then add the Inertia client for your frontend:

```bash
npm install @inertiajs/react   # React
npm install @inertiajs/vue3    # Vue 3
npm install @inertiajs/svelte  # Svelte 5
```

**Requirements:** Node 20 or newer, and NestJS 10, 11 or 12 on Express, Fastify or `@nestjs/platform-node` (NestJS 12.3+). NestJS 12 ships as ES modules, which this package loads through Node's `require()` of ES modules, so NestJS 12 needs Node 20.19+ or 22.12+. Use the Inertia v3 client.

### Scaffold the frontend

In an existing NestJS project, one command sets up the frontend:

```bash
npx inertia-nestjs react   # React + Vite
npx inertia-nestjs vue     # Vue 3 + Vite
npx inertia-nestjs svelte  # Svelte 5 + Vite
```

It adds:
- the client and SSR entry files;
- `vite.config.mts` and the root template `views/app.hbs`;
- the `build:ssr`, `serve:ssr` and `dev:client` scripts;
- the framework's packages.

It never rewrites a `tsconfig.json` that contains comments, since that would delete them; instead it prints the lines to add.

`npx inertia-nestjs skill` installs a [Claude Code](https://claude.com/claude-code) skill (`.claude/skills/inertia-nestjs/SKILL.md`), so AI coding assistants in your project know this adapter's API and its common pitfalls.

## Quick start

Register the module and the middleware:

```ts
// app.module.ts
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { HandleInertiaRequests, InertiaModule } from 'inertia-nestjs';

@Module({
    imports: [
        InertiaModule.forRoot({
            rootView: 'app',   // the template rendered on the first visit
            version: '1.0.0',  // asset version; a change forces a full reload
        }),
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(HandleInertiaRequests).forRoutes('*');
    }
}
```

Then return props from a controller with `@Inertia()`:

```ts
import { Controller, Get } from '@nestjs/common';
import { Inertia } from 'inertia-nestjs';

@Controller()
export class DashboardController {
    @Get()
    @Inertia('Dashboard')
    index() {
        return { greeting: 'Hello from NestJS' };
    }
}
```

On the first visit, the browser gets the full HTML page. After that, every link click returns only JSON for the next page.

## Root template

The first visit renders a root template that loads your built frontend and embeds the page data.

```hbs
<!-- views/app.hbs -->
<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>My App</title>
        <link rel="stylesheet" href="/build/app.css" />
        <script type="module" src="/build/app.js" defer></script>
        {{#each ssrHead}} {{{this}}} {{/each}}
    </head>
    <body>
        {{#if ssrBody}}
        {{{ssrBody}}}
        {{else}}
        <script type="application/json" data-page="app">{{{json page}}}</script>
        <div id="app"></div>
        {{/if}}
    </body>
</html>
```

Three details matter here:

- **Escape `<` in the page JSON.** The `json` helper (see the next section) replaces `<` with `\u003c`. A plain `JSON.stringify(page)` lets any prop containing `</script>`, such as a user's display name, break out of the tag and run script.
- **Use the `<script data-page="app">` tag.** The v3 client reads the page from there. The older `data-page` attribute on the `#app` div isn't picked up, and the page never mounts.
- **Output `ssrBody` as is.** The v3 SSR server already includes the page script and the `#app` root. Wrapping it in another `#app` div makes React, Vue and Svelte re-render from scratch instead of hydrating. Templates scaffolded before 1.6.0 have this problem; update them to match the one above.

With EJS, the body is the same:

```ejs
<script type="application/json" data-page="app"><%- JSON.stringify(page).replace(/</g, '\\u003c') %></script>
<div id="app"></div>
```

## Bootstrapping `main.ts`

Serve the built frontend and register the view engine. Pick your platform:

### Express

```ts
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import hbs from 'hbs';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.useStaticAssets(join(process.cwd(), 'public'));
    app.setBaseViewsDir(join(process.cwd(), 'views'));
    app.setViewEngine('hbs');
    hbs.registerHelper('json', (value) => JSON.stringify(value).replace(/</g, '\\u003c'));

    await app.listen(3000);
}
bootstrap();
```

Install `hbs` and `@types/hbs`. If you forget `useStaticAssets`, the client bundle returns 404 and the page stays blank, even though the HTML looks right.

### Fastify

Views render through [`@fastify/view`](https://github.com/fastify/point-of-view), and static files are served by `@fastify/static`:

```ts
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { join } from 'node:path';
import Handlebars from 'handlebars';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());

    app.useStaticAssets({ root: join(process.cwd(), 'public') });
    Handlebars.registerHelper('json', (value) => JSON.stringify(value).replace(/</g, '\\u003c'));
    app.setViewEngine({
        engine: { handlebars: Handlebars },
        templates: join(process.cwd(), 'views'),
        viewExt: 'hbs',
    });

    await app.listen(3000);
}
bootstrap();
```

Install `@fastify/view`, `@fastify/static` and `handlebars`. On NestJS 10 (Fastify 4), use `@fastify/view@8`, the newest version its Fastify adapter accepts.

### Native `node:http` (`NodeAdapter`)

NestJS 12.3+ ships `@nestjs/platform-node`, built directly on `node:http`; it becomes the default in NestJS 13. Set it up like Express. The root view renders through Nest's own view engine, so this needs inertia-nestjs 1.7.1 or later.

```ts
import { NestFactory } from '@nestjs/core';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { join } from 'node:path';
import hbs from 'hbs';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter());

    app.useStaticAssets(join(process.cwd(), 'public'));
    app.setBaseViewsDir(join(process.cwd(), 'views'));
    app.setViewEngine('hbs');
    hbs.registerHelper('json', (value) => JSON.stringify(value).replace(/</g, '\\u003c'));

    await app.listen(3000);
}
bootstrap();
```

The same `views/app.hbs` works on all three platforms.

## Rendering pages

### With the `@Inertia()` decorator

```ts
import { Controller, Get, Param } from '@nestjs/common';
import { Inertia } from 'inertia-nestjs';

@Controller('users')
export class UsersController {
    constructor(private readonly users: UsersService) {}

    @Get()
    @Inertia('Users/Index')
    async index() {
        return { users: await this.users.findAll() };
    }

    @Get(':id')
    @Inertia('Users/Show', { encryptHistory: true })
    async show(@Param('id') id: string) {
        return { user: await this.users.findOne(id) };
    }
}
```

The decorator also takes `{ ssr: false }` to skip server rendering for one route.

### With `InertiaService`

For full control, inject the service and render yourself:

```ts
import { Controller, Get, Req, Res } from '@nestjs/common';
import { InertiaService } from 'inertia-nestjs';
import type { Request, Response } from 'express';

@Controller('dashboard')
export class DashboardController {
    constructor(private readonly inertia: InertiaService) {}

    @Get()
    async index(@Req() req: Request, @Res() res: Response) {
        return this.inertia.render(req, res, 'Dashboard', {
            props: { stats: await this.getStats() },
            encryptHistory: true,
        });
    }
}
```

## Shared data

Shared props reach every page. Use them for the signed-in user, the app name, notification counts and similar data.

Static values can go straight into the module options:

```ts
InertiaModule.forRoot({
    sharedProps: { appName: 'My App' },
});
```

For data that depends on the request, extend `HandleInertiaRequests` and register your class instead of the base one:

```ts
import { Injectable } from '@nestjs/common';
import { HandleInertiaRequests, HttpRequestLike } from 'inertia-nestjs';

@Injectable()
export class AppInertiaRequests extends HandleInertiaRequests {
    async share(req: HttpRequestLike) {
        const user = (req as any).user;
        return {
            ...(await super.share(req)),
            auth: { user: user ? { id: user.id, name: user.name } : null },
        };
    }
}
```

```ts
consumer.apply(AppInertiaRequests).forRoutes('*');
```

Two things to watch for:

- **Middleware runs before guards.** If your auth sets `req.user` in a guard, it's still empty when `share()` runs. Either set the user in middleware, or look up the session directly in `share()`, for example with `auth.api.getSession()`.
- **Pass `req` to `InertiaService.share(key, value, req)`** when you call it from a controller or service. The service is a singleton, so without `req` the value would leak into other users' responses.

## Validation and errors

### Form validation with `@InertiaValidate()`

Register `InertiaValidationPipe`. It's a `ValidationPipe` that keeps each error's field name, so the error shows up next to its input. Like any `ValidationPipe`, it needs `class-validator` and `class-transformer` installed.

```ts
// main.ts
import { InertiaValidationPipe } from 'inertia-nestjs';

app.useGlobalPipes(new InertiaValidationPipe({ whitelist: true }));
```

Then mark the routes that handle forms:

```ts
import { InertiaValidate } from 'inertia-nestjs';

@Post('users')
@InertiaValidate()
@Redirect('/users', 303) // where to go on success
async create(@Body() dto: CreateUserDto) {
    await this.users.create(dto);
}
```

When validation fails, the errors are flashed and the user is sent back to the form. The client reads them from `useForm().errors` or `usePage().props.errors`, in the shape `{ email: 'Enter a valid email address.' }`. Nested DTOs use dot paths such as `'address.city'`.

- `@InertiaValidate('Users/Create')` re-renders a specific component instead of redirecting back.
- On success, a handler that redirects, renders a page or sends its own response stays in control. Otherwise, the user is redirected back with `303`.
- If you already have a configured pipe, pass `exceptionFactory: inertiaExceptionFactory` to it instead of switching pipes.

### Handled exceptions with `@InertiaHandleException()`

This catches HTTP exceptions, including ones thrown by guards, flashes the message as an error, and redirects back (or to `returnPath`):

```ts
import { InertiaHandleException } from 'inertia-nestjs';

@Post('orders/:id')
@InertiaHandleException({ codes: [404, 409], returnPath: '/orders' })
async update(@Param('id') id: string) {
    await this.orders.update(id);
}
```

Leave out `codes` to catch every HTTP exception. Both decorators also work on a whole controller, and a decorator on the method wins:

```ts
@Controller('settings')
@UseGuards(AuthGuard)
@InertiaHandleException({ codes: [401], returnPath: '/login' }) // signed-out users go to /login
export class SettingsController {}
```

Plain browser requests (a bookmark, a new tab, a form without JavaScript) are redirected the same way. Clients that send `Accept: application/json` still get the JSON error. "Redirect back" only goes to pages on your own site: a `Referer` from another origin sends the user to `/` instead.

### Error pages

Errors that nothing else handled, such as an unknown route or a crash, normally reach the client as JSON, which it shows in a raw error dialog. With `handleExceptionsUsing`, they render one of your page components instead:

```ts
InertiaModule.forRoot({
    handleExceptionsUsing: (error) => {
        if ([403, 404, 500, 503].includes(error.statusCode)) {
            return error.render('Error', { status: error.statusCode });
        }
        // Return nothing to keep the default response.
    },
});
```

The page gets the real status code, works on first visits (with SSR) and during navigation, and includes your shared props. Use `error.exception` and `error.request` to decide what to show, but never pass the exception's message to the page, because it can contain internal details. If the callback throws, the error is logged and the default response is sent. This mirrors inertia-laravel's `Inertia::handleExceptionsUsing()`.

## Props

The prop helpers control when a value is computed and how the client combines it with what it already has.

### Lazy props

Lazy props are only computed when a partial reload asks for them by name:

```ts
import { lazy } from 'inertia-nestjs';

return {
    users: await this.users.findAll(),
    permissions: lazy(() => this.getPermissions()),
};
```

### Always props

Always props are included in every response, even partial reloads that didn't ask for them:

```ts
import { always } from 'inertia-nestjs';

return { auth: always(() => ({ user: req.user })) };
```

### Deferred props

Deferred props load right after the page has rendered, so slow queries don't delay the first paint:

```ts
import { defer } from 'inertia-nestjs';

return {
    summary: 'Quick summary',
    chart: defer(() => this.buildChart()),
    table: defer(() => this.buildTable(), 'table'), // props in the same group load in one request
};
```

The options form adds more control:

```ts
defer(() => this.comments.latest(), {
    group: 'comments',
    rescue: true,              // if it throws, the prop is left out and listed in rescuedProps
    merge: { matchOn: 'id' },  // merge into the data the client already has
    // deepMerge: true,
});
```

### Merge props

Merge props add new data to the data the client already holds, instead of replacing it. A "load more" button is the typical use:

```ts
import { deepMerge, merge } from 'inertia-nestjs';

merge(() => posts);                       // append
merge(() => posts, { matchOn: 'id' });    // replace items with the same id instead of duplicating them
merge(() => paginator, { at: 'data' });   // merge paginator.data, replace the rest
merge(() => messages, { prepend: true }); // prepend
deepMerge(() => settings);                // merge nested objects recursively
```

`matchOn` is relative to the prop, not to `at`: with `at: 'data'`, match on `'data.id'`. A client reload with `reset: ['posts']` replaces the prop instead of merging it.

### Once props

Once props are sent once and then remembered by the client, which skips them on later visits until they expire. They suit data that is expensive to compute and rarely changes:

```ts
import { once } from 'inertia-nestjs';

return {
    plans: once(() => this.plans.all(), { key: 'plans-v2' }),  // change the key to invalidate every copy
    config: once(() => this.config.public(), { expiresIn: 60 * 60 * 1000 }),
};
```

They work best as shared props, because the client only reports which once props it holds for the page it's leaving. Give user-specific values a per-user key, so the client doesn't keep a guest's value after sign-in:

```ts
permissions: once(() => this.permissions.forUser(user), {
    key: `permissions:${user?.id ?? 'guest'}`,
    expiresIn: 60_000,
}),
```

### Infinite scroll

`scroll()` feeds the client's `<InfiniteScroll>` component. Items under `wrapper` (default `'data'`) are appended as the user scrolls down, and prepended when scrolling up:

```ts
import { scroll } from 'inertia-nestjs';

@Get('posts')
@Inertia('Posts/Index')
async index(@Query('page') page = '1') {
    return {
        posts: scroll(() => this.posts.paginate(Number(page)), {
            metadata: (p) => ({
                pageName: 'page',
                currentPage: p.page,
                previousPage: p.page > 1 ? p.page - 1 : null,
                nextPage: p.hasMore ? p.page + 1 : null,
            }),
        }),
    };
}
```

Node has no standard paginator, so `metadata` maps your paginator's shape onto what the client expects. Add `defer: true` to load the first page after render.

### BigInt values

Props can contain `BigInt` values, for example `bigint` columns from Prisma or TypeORM. They're sent as `{ "$bigint": "…" }` and the v3 client turns them back into `BigInt`. There's nothing to configure; a plain `JSON.stringify` would throw on them.

## Partial reloads and nested props

Prop helpers work at any depth, and partial reloads accept dot paths:

```ts
return {
    auth: {
        user: req.user,
        permissions: lazy(() => this.getPermissions()),
    },
    stats: { visits: defer(() => this.countVisits()) },
};
```

```ts
router.reload({ only: ['auth.permissions'] });   // returns { auth: { permissions: [...] } }
router.reload({ except: ['auth.permissions'] });
```

Partial reloads always include `errors`, so stale validation errors get cleared. Shared props are listed in the page's `sharedProps`, and partial reloads filter them like any other prop.

## Redirects, flash data and history

### Flash data

Flash data is one-off data, such as a success toast, that the next request receives:

```ts
@Post('users')
async create(@Body() dto: CreateUserDto, @Res() res: Response) {
    await this.users.create(dto);
    this.inertia.flash(res, { message: 'User created.' });
    res.redirect(303, '/users');
}
```

The next page reads it with `usePage().flash.message`, or with `router.on('flash', …)`. Everything flashed in one response is merged, so calling `flash()` alongside a validation redirect keeps both. Flash data travels in a cookie; `cookie-parser` is optional.

`props.flash` is still filled in for backwards compatibility, but it's deprecated and will be removed in 2.0.

### External redirects

To leave the single-page app, for example after sign-out or for an OAuth provider:

```ts
@Post('logout')
logout(@Req() req: Request, @Res() res: Response) {
    this.inertia.location(req, res, 'https://example.com');
}
```

### URL fragments

Redirecting to `/posts/1#comments` keeps the `#comments` fragment. For Inertia visits, the middleware answers with `409` and `X-Inertia-Redirect`, and the client follows it with the fragment intact.

`preserveFragment(res)` carries over the fragment of the URL the client requested. Browsers never send fragments to the server, so the client has to include it:

```tsx
router.delete(`/posts/${id}/comments${window.location.hash}`);
```

```ts
this.inertia.preserveFragment(res);
res.redirect(303, '/posts');   // lands on /posts#comments
```

### Asset versioning

When the version changes, the next navigation does a full page reload, so users pick up the new frontend:

```ts
InertiaModule.forRoot({
    version: () => readFileSync('public/build/manifest.json', 'utf8'),
});
```

### History encryption

`@Inertia('Payments/New', { encryptHistory: true })` encrypts that page's data in the browser history, so it can't be read back once the client clears its history key, for example on sign-out with `router.clearHistory()`. Set `encryptHistory: true` in `forRoot()` to encrypt every page.

## Server-side rendering (SSR)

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

### SSR entry: React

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

### SSR entry: Vue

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

### SSR entry: Svelte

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

## Testing

`assertInertia` gives a fluent way to check Inertia responses in e2e tests:

```ts
import { assertInertia, assertInertiaLocation } from 'inertia-nestjs';
import request from 'supertest';

it('lists users', async () => {
    const res = await request(app.getHttpServer())
        .get('/users')
        .set('X-Inertia', 'true')
        .set('X-Inertia-Version', '1.0.0')
        .expect(200);

    assertInertia(res.body, (page) => {
        page.component('Users/Index').has('users').where('users[0].name', 'Alice');
    });
});

it('redirects outside the app', async () => {
    const res = await request(app.getHttpServer()).post('/logout').set('X-Inertia', 'true').expect(409);
    assertInertiaLocation(res.headers, 'https://example.com');
});
```

## API reference

### `InertiaModule.forRoot(options)`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rootView` | `string` | `'app'` | Template rendered on the first visit |
| `version` | `string \| () => string \| Promise<string>` | `''` | Asset version; a mismatch forces a full reload |
| `sharedProps` | `object \| () => object` | `{}` | Props added to every page |
| `encryptHistory` | `boolean` | `false` | Encrypt the history entry of every page |
| `ssr` | `SsrOptions` | off | Server-side rendering (see below) |
| `handleExceptionsUsing` | `(error) => response \| void` | none | Render error pages for unhandled errors |

### `SsrOptions`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Turn SSR on or off |
| `url` | `string` | `http://127.0.0.1:13714` | Address of the SSR server |
| `timeout` | `number` | `5000` | Milliseconds before falling back to client rendering |
| `bundlePath` | `string` | auto-detected | SSR bundle location, when it isn't `bootstrap/ssr/ssr.mjs` or `.js` |
| `exclude` | `string[]` | `[]` | Glob patterns of paths to render in the browser |

### `InertiaModule.forRootAsync(options)`

The usual Nest async provider shape:

```ts
InertiaModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
        rootView: 'app',
        version: config.get('ASSET_VERSION'),
    }),
});
```

### Prop helpers

| Helper | Behaviour |
| --- | --- |
| `lazy(fn)` | Computed only when a partial reload asks for it |
| `always(fn)` | Included in every response, including partial reloads |
| `defer(fn, group?)` or `defer(fn, { group, rescue, merge, deepMerge })` | Loaded right after the first render; `rescue` leaves a failing prop out instead of failing the request |
| `merge(fn, { matchOn, at, prepend })` | Merged into the data the client already has |
| `deepMerge(fn, { matchOn })` | Merged recursively |
| `once(fn, { key, expiresIn, fresh })` | Sent once, then skipped while the client holds it |
| `scroll(fn, { metadata, wrapper, defer })` | Paginated data for `<InfiniteScroll>` |

### `InertiaService`

| Method | Purpose |
| --- | --- |
| `render(req, res, component, { props, encryptHistory })` | Render a page manually |
| `share(key, value, req)` | Share a prop for this request |
| `flash(res, data)` | Flash data to the next request |
| `redirectBack(req, res)` | Redirect to the previous page on the same site |
| `location(req, res, url)` | Redirect outside the app |
| `preserveFragment(res)` | Keep the requested URL's `#fragment` across a redirect |

## Contributing

Issues and pull requests are welcome on [GitHub](https://github.com/ImSidow/inertia-nestjs). For a bug, include your NestJS version, the HTTP platform (Express, Fastify or `NodeAdapter`) and the Inertia client version.

## License

[MIT](LICENSE)
