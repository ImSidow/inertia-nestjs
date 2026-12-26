---
description: "Test Inertia responses in NestJS e2e tests: assert the component, props and partial reloads."
---

# Testing

`assertInertia` gives a fluent way to check Inertia responses in e2e tests:

```ts
import { assertInertia, assertInertiaLocation } from 'inertia-nestjs';
import request from 'supertest';

it('lists users', async () => {
    const res = await request(app.getHttpServer())
        .get('/users')
        .set('X-Inertia', 'true')
        .set('X-Inertia-Version', '1.0.0')
        .expect(200);

    assertInertia(res.body, (page) => {
        page.component('Users/Index').has('users').where('users[0].name', 'Alice');
    });
});

it('redirects outside the app', async () => {
    const res = await request(app.getHttpServer()).post('/logout').set('X-Inertia', 'true').expect(409);
    assertInertiaLocation(res.headers, 'https://example.com');
});
```
