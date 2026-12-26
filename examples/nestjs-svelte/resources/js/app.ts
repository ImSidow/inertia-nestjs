import '../css/app.css';
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/svelte';

const pages = import.meta.glob<ResolvedComponent>('./pages/**/*.svelte');

// No setup(): the default hydrates the server HTML when the page was
// server-rendered, and mounts from scratch otherwise. Set page titles with
// <svelte:head><title>…</title></svelte:head> in each page.
void createInertiaApp({
  resolve: async (name) => {
    const page = pages[`./pages/${name}.svelte`];

    if (!page) {
      throw new Error(`Page not found: ${name}`);
    }

    return page();
  },

  progress: {
    color: '#4B5563',
  },
});
