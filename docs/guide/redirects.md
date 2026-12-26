---
description: "Redirects, flash messages, external redirects, URL fragments, asset versioning and history encryption with Inertia.js in NestJS."
---

# Redirects, flash data and history

## Flash data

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

## External redirects

To leave the single-page app, for example after sign-out or for an OAuth provider:

```ts
@Post('logout')
logout(@Req() req: Request, @Res() res: Response) {
    this.inertia.location(req, res, 'https://example.com');
}
```

## URL fragments

Redirecting to `/posts/1#comments` keeps the `#comments` fragment. For Inertia visits, the middleware answers with `409` and `X-Inertia-Redirect`, and the client follows it with the fragment intact.

`preserveFragment(res)` carries over the fragment of the URL the client requested. Browsers never send fragments to the server, so the client has to include it:

```tsx
router.delete(`/posts/${id}/comments${window.location.hash}`);
```

```ts
this.inertia.preserveFragment(res);
res.redirect(303, '/posts');   // lands on /posts#comments
```

## Asset versioning

When the version changes, the next navigation does a full page reload, so users pick up the new frontend:

```ts
InertiaModule.forRoot({
    version: () => readFileSync('public/build/manifest.json', 'utf8'),
});
```

## History encryption

`@Inertia('Payments/New', { encryptHistory: true })` encrypts that page's data in the browser history, so it can't be read back once the client clears its history key, for example on sign-out with `router.clearHistory()`. Set `encryptHistory: true` in `forRoot()` to encrypt every page.
