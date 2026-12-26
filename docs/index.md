---
layout: home
title: The Inertia.js adapter for NestJS

hero:
  name: inertia-nestjs
  text: The Inertia.js adapter for NestJS
  tagline: Build React, Vue or Svelte single-page apps on top of your NestJS controllers, with no REST or GraphQL API and no client-side router.
  actions:
    - theme: brand
      text: Get started
      link: /guide/installation
    - theme: alt
      text: Why inertia-nestjs
      link: /guide/introduction
    - theme: alt
      text: GitHub
      link: https://github.com/ImSidow/inertia-nestjs

features:
  - title: Inertia v3 protocol
    details: Partial reloads, deferred, lazy, merge, once and infinite-scroll props, flash data, history encryption and fragment redirects.
    link: /reference/protocol-support
  - title: Express, Fastify and NodeAdapter
    details: Runs on NestJS 10, 11 and 12, including the native node:http NodeAdapter from NestJS 12.3.
    link: /guide/platforms
  - title: Server-side rendering
    details: SSR for React, Vue and Svelte, with automatic fallback to client rendering when the SSR server is down or slow.
    link: /guide/ssr
  - title: Validation like Laravel
    details: class-validator errors are flashed and shown next to each field after a redirect back, with no extra code in your handlers.
    link: /guide/validation
  - title: One-command setup
    details: npx inertia-nestjs react, vue or svelte scaffolds Vite, SSR and the root template.
    link: /guide/installation
  - title: Testing helpers
    details: Assert Inertia responses (component, props, partial reloads) in your NestJS e2e tests.
    link: /guide/testing
---

```ts
@Get('users')
@Inertia('Users/Index')
async index() {
    return { users: await this.users.findAll() };
}
```

Your controller returns props, and `inertia-nestjs` hands them to a React, Vue or Svelte page component. Links and forms navigate without full page reloads, while routing, auth, validation and data loading stay on the server.

```bash
npm install inertia-nestjs
npx inertia-nestjs react   # or: vue, svelte
```
