import { createInertiaApp, type ResolvedComponent } from '@inertiajs/svelte';
import createServer from '@inertiajs/svelte/server';
import { render } from 'svelte/server';

const pages = import.meta.glob<ResolvedComponent>('./pages/**/*.svelte');

createServer((page) =>
  createInertiaApp({
    page,

    resolve: async (name) => {
      const pageModule = pages[`./pages/${name}.svelte`];

      if (!pageModule) {
        throw new Error(`SSR page not found: ${name}`);
      }

      return pageModule();
    },

    setup: ({ App, props }) => render(App, { props }),
  }),
);
