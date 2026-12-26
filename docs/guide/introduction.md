---
description: "What inertia-nestjs is: build React, Vue or Svelte single-page apps from NestJS controllers with Inertia.js, without a REST or GraphQL API."
---

# Introduction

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

The design follows [inertia-laravel](https://github.com/inertiajs/inertia-laravel), the official adapter, so the Inertia docs apply almost word for word. Every release runs the full test suite on Node 20, 22 and 24 against NestJS 10, 11 and 12. Before release, it is also checked in real React, Vue and Svelte apps on Express, Fastify and `NodeAdapter`, in Chromium, Firefox and WebKit.
