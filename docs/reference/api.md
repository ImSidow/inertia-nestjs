---
description: "API reference for inertia-nestjs: InertiaModule options, SSR options, prop helpers and InertiaService methods."
---

# API reference

## `InertiaModule.forRoot(options)`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rootView` | `string` | `'app'` | Template rendered on the first visit |
| `version` | `string \| () => string \| Promise<string>` | `''` | Asset version; a mismatch forces a full reload |
| `sharedProps` | `object \| () => object` | `{}` | Props added to every page |
| `encryptHistory` | `boolean` | `false` | Encrypt the history entry of every page |
| `ssr` | `SsrOptions` | off | Server-side rendering (see below) |
| `handleExceptionsUsing` | `(error) => response \| void` | none | Render error pages for unhandled errors |

## `SsrOptions`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Turn SSR on or off |
| `url` | `string` | `http://127.0.0.1:13714` | Address of the SSR server |
| `timeout` | `number` | `5000` | Milliseconds before falling back to client rendering |
| `bundlePath` | `string` | auto-detected | SSR bundle location, when it isn't `bootstrap/ssr/ssr.mjs` or `.js` |
| `exclude` | `string[]` | `[]` | Glob patterns of paths to render in the browser |

## `InertiaModule.forRootAsync(options)`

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

## Prop helpers

| Helper | Behaviour |
| --- | --- |
| `lazy(fn)` | Computed only when a partial reload asks for it |
| `always(fn)` | Included in every response, including partial reloads |
| `defer(fn, group?)` or `defer(fn, { group, rescue, merge, deepMerge })` | Loaded right after the first render; `rescue` leaves a failing prop out instead of failing the request |
| `merge(fn, { matchOn, at, prepend })` | Merged into the data the client already has |
| `deepMerge(fn, { matchOn })` | Merged recursively |
| `once(fn, { key, expiresIn, fresh })` | Sent once, then skipped while the client holds it |
| `scroll(fn, { metadata, wrapper, defer })` | Paginated data for `<InfiniteScroll>` |

## `InertiaService`

| Method | Purpose |
| --- | --- |
| `render(req, res, component, { props, encryptHistory })` | Render a page manually |
| `share(key, value, req)` | Share a prop for this request |
| `flash(res, data)` | Flash data to the next request |
| `redirectBack(req, res)` | Redirect to the previous page on the same site |
| `location(req, res, url)` | Redirect outside the app |
| `preserveFragment(res)` | Keep the requested URL's `#fragment` across a redirect |
