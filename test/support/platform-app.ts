/**
 * One Nest app per HTTP platform for the cross-platform e2e tests: Express,
 * Fastify, and the native node:http adapter (@nestjs/platform-node, NestJS
 * 12.3+) when it is installed — CI removes it for the NestJS 10/11 jobs.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import Handlebars from 'handlebars';

export type Platform = 'express' | 'fastify' | 'node';

const VIEWS = path.join(__dirname, '..', 'fixtures', 'views');
Handlebars.registerHelper('json', (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c'));

function loadNodeAdapter(): (new () => unknown) | undefined {
    try {
        // Loaded dynamically: the package needs NestJS 12.3+, so it is absent
        // from the NestJS 10/11 CI jobs, and a static import would not compile.
        return require('@nestjs/platform-node').NodeAdapter;
    } catch {
        return undefined;
    }
}

const NodeAdapter = loadNodeAdapter();

export const PLATFORMS: Platform[] = ['express', 'fastify', ...(NodeAdapter ? (['node'] as const) : [])];

export async function createPlatformApp(
    module: Type<unknown>,
    platform: Platform,
    options: { views?: boolean; setup?: (app: INestApplication) => void } = {},
): Promise<INestApplication> {
    const moduleRef = await Test.createTestingModule({ imports: [module] }).compile();
    const adapter = platform === 'fastify' ? new FastifyAdapter() : platform === 'node' ? new NodeAdapter!() : undefined;
    const app = adapter ? moduleRef.createNestApplication(adapter as never) : moduleRef.createNestApplication();

    if (options.views) {
        const views = app as unknown as {
            engine(ext: string, fn: unknown): void;
            setBaseViewsDir(dir: string): void;
            setViewEngine(engine: unknown): void;
        };
        if (platform === 'express') {
            views.engine('hbs', (file: string, data: object, cb: (e: unknown, html?: string) => void) =>
                cb(null, Handlebars.compile(fs.readFileSync(file, 'utf8'))(data)),
            );
            views.setBaseViewsDir(VIEWS);
            views.setViewEngine('hbs');
        } else {
            // Fastify and the Node adapter both take @fastify/view-style options.
            views.setViewEngine({ engine: { handlebars: Handlebars }, templates: VIEWS, viewExt: 'hbs' });
        }
    }

    options.setup?.(app);
    await app.init();
    // Fastify only accepts requests once its plugins have loaded.
    await (app.getHttpAdapter().getInstance() as { ready?: () => Promise<unknown> }).ready?.();
    return app;
}
