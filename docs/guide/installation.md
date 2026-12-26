---
description: "Install inertia-nestjs, scaffold a React, Vue or Svelte frontend with one command, and render your first Inertia page from a NestJS controller."
---

# Installation and quick start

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

## Scaffold the frontend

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
