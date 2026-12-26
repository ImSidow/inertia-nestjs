---
description: "Lazy, always, deferred, merge, once and infinite-scroll props for Inertia.js v3 in NestJS, plus BigInt values."
---

# Props: lazy, always, deferred, merge, once and scroll

The prop helpers control when a value is computed and how the client combines it with what it already has.

## Lazy props

Lazy props are only computed when a partial reload asks for them by name:

```ts
import { lazy } from 'inertia-nestjs';

return {
    users: await this.users.findAll(),
    permissions: lazy(() => this.getPermissions()),
};
```

## Always props

Always props are included in every response, even partial reloads that didn't ask for them:

```ts
import { always } from 'inertia-nestjs';

return { auth: always(() => ({ user: req.user })) };
```

## Deferred props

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

## Merge props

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

## Once props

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

## Infinite scroll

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

## BigInt values

Props can contain `BigInt` values, for example `bigint` columns from Prisma or TypeORM. They're sent as `{ "$bigint": "…" }` and the v3 client turns them back into `BigInt`. There's nothing to configure; a plain `JSON.stringify` would throw on them.
