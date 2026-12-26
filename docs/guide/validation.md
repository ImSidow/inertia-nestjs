---
description: "Form validation for Inertia.js in NestJS with class-validator: per-field errors, @InertiaValidate, handled exceptions and custom error pages."
---

# Validation and errors

## Form validation with `@InertiaValidate()`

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

## Handled exceptions with `@InertiaHandleException()`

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

## Error pages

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
