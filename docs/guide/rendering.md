---
description: "Render Inertia pages from NestJS with the @Inertia() decorator or InertiaService, including history encryption and per-route SSR."
---

# Rendering pages

## With the `@Inertia()` decorator

```ts
import { Controller, Get, Param } from '@nestjs/common';
import { Inertia } from 'inertia-nestjs';

@Controller('users')
export class UsersController {
    constructor(private readonly users: UsersService) {}

    @Get()
    @Inertia('Users/Index')
    async index() {
        return { users: await this.users.findAll() };
    }

    @Get(':id')
    @Inertia('Users/Show', { encryptHistory: true })
    async show(@Param('id') id: string) {
        return { user: await this.users.findOne(id) };
    }
}
```

The decorator also takes `{ ssr: false }` to skip server rendering for one route.

## With `InertiaService`

For full control, inject the service and render yourself:

```ts
import { Controller, Get, Req, Res } from '@nestjs/common';
import { InertiaService } from 'inertia-nestjs';
import type { Request, Response } from 'express';

@Controller('dashboard')
export class DashboardController {
    constructor(private readonly inertia: InertiaService) {}

    @Get()
    async index(@Req() req: Request, @Res() res: Response) {
        return this.inertia.render(req, res, 'Dashboard', {
            props: { stats: await this.getStats() },
            encryptHistory: true,
        });
    }
}
```
