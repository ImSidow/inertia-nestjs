---
description: "Which Inertia.js v3 protocol features inertia-nestjs supports, and which are not implemented yet."
---

# Inertia v3 protocol support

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
