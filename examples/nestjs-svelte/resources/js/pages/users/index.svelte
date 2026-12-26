<script lang="ts">
  import { Link } from '@inertiajs/svelte';

  let { users }: { users: { id: number; name: string }[] } = $props();
</script>

<svelte:head><title>Users</title></svelte:head>

<main style="padding: 40px; font-family: sans-serif">
  <h1>Users</h1>
  <ul>
    {#each users as user (user.id)}<li>{user.id} - {user.name}</li>{/each}
  </ul>
  <Link href="/">Back home</Link>
</main>
