---
description: "The Handlebars or EJS root template for Inertia.js in NestJS: embedding the page JSON safely and outputting the SSR body."
---

# Root template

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

- **Escape `<` in the page JSON.** The `json` helper (registered in [`main.ts`](./platforms)) replaces `<` with `\u003c`. A plain `JSON.stringify(page)` lets any prop containing `</script>`, such as a user's display name, break out of the tag and run script.
- **Use the `<script data-page="app">` tag.** The v3 client reads the page from there. The older `data-page` attribute on the `#app` div isn't picked up, and the page never mounts.
- **Output `ssrBody` as is.** The v3 SSR server already includes the page script and the `#app` root. Wrapping it in another `#app` div makes React, Vue and Svelte re-render from scratch instead of hydrating. Templates scaffolded before 1.6.0 have this problem; update them to match the one above.

With EJS, the body is the same:

```ejs
<script type="application/json" data-page="app"><%- JSON.stringify(page).replace(/</g, '\\u003c') %></script>
<div id="app"></div>
```
