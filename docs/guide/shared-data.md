---
description: "Share props such as the signed-in user with every Inertia page in NestJS, using sharedProps or a HandleInertiaRequests subclass."
---

# Shared data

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
