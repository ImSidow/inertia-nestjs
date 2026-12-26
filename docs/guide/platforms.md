---
description: "Set up Inertia.js on NestJS with Express, Fastify or the native node:http NodeAdapter (@nestjs/platform-node): static files, views and main.ts."
---

# Express, Fastify and NodeAdapter

Serve the built frontend and register the view engine. Pick your platform:

## Express

```ts
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import hbs from 'hbs';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.useStaticAssets(join(process.cwd(), 'public'));
    app.setBaseViewsDir(join(process.cwd(), 'views'));
    app.setViewEngine('hbs');
    hbs.registerHelper('json', (value) => JSON.stringify(value).replace(/</g, '\\u003c'));

    await app.listen(3000);
}
bootstrap();
```

Install `hbs` and `@types/hbs`. If you forget `useStaticAssets`, the client bundle returns 404 and the page stays blank, even though the HTML looks right.

## Fastify

Views render through [`@fastify/view`](https://github.com/fastify/point-of-view), and static files are served by `@fastify/static`:

```ts
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { join } from 'node:path';
import Handlebars from 'handlebars';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());

    app.useStaticAssets({ root: join(process.cwd(), 'public') });
    Handlebars.registerHelper('json', (value) => JSON.stringify(value).replace(/</g, '\\u003c'));
    app.setViewEngine({
        engine: { handlebars: Handlebars },
        templates: join(process.cwd(), 'views'),
        viewExt: 'hbs',
    });

    await app.listen(3000);
}
bootstrap();
```

Install `@fastify/view`, `@fastify/static` and `handlebars`. On NestJS 10 (Fastify 4), use `@fastify/view@8`, the newest version its Fastify adapter accepts.

## Native `node:http` (`NodeAdapter`)

NestJS 12.3+ ships `@nestjs/platform-node`, built directly on `node:http`; it becomes the default in NestJS 13. Set it up like Express. The root view renders through Nest's own view engine, so this needs inertia-nestjs 1.7.1 or later.

```ts
import { NestFactory } from '@nestjs/core';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { join } from 'node:path';
import hbs from 'hbs';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter());

    app.useStaticAssets(join(process.cwd(), 'public'));
    app.setBaseViewsDir(join(process.cwd(), 'views'));
    app.setViewEngine('hbs');
    hbs.registerHelper('json', (value) => JSON.stringify(value).replace(/</g, '\\u003c'));

    await app.listen(3000);
}
bootstrap();
```

The same `views/app.hbs` works on all three platforms.
