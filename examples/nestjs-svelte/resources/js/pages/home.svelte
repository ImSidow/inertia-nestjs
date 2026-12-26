<script lang="ts">
  import { Link } from '@inertiajs/svelte';

  let { appName, message }: { appName: string; message: string } = $props();
</script>

<svelte:head><title>Home</title></svelte:head>

<main style="padding: 40px; font-family: sans-serif">
  <h1>{appName}</h1>
  <p>{message}</p>
  <Link href="/users">Go to users</Link>
</main>
