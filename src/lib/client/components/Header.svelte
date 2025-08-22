<script lang="ts">
import { onMount } from 'svelte';
import { goto } from '$app/navigation';
  import { supabase } from '$lib/client/supabaseClient';

let user = $state<any>(null);
let loading = $state(false);

onMount(async () => {
  const { data } = await supabase.auth.getUser();
  user = data.user;
});

supabase.auth.onAuthStateChange((_event, session) => {
  user = session?.user || null;
});

function logout() {
  loading = true;
  supabase.auth.signOut().then(() => {
    user = null;
    loading = false;
    goto('/');
  });
}
</script>

<header class="site-header">
  <nav>
    <a href="/">Home</a>
    {#if user}
      <a href="/profile">Profile</a>
  <button onclick={logout} disabled={loading}>Logout</button>
    {:else}
      <a href="/login">Login</a>
      <a href="/register">Register</a>
    {/if}
  </nav>
</header>

<style>
.site-header {
  width: 100%;
  background: #f0f4f8;
  padding: 1em 0;
  border-bottom: 1px solid #ddd;
}
nav {
  display: flex;
  gap: 1.5em;
  align-items: center;
  justify-content: flex-end;
  max-width: 1200px;
  margin: 0 auto;
}
a {
  color: #007bff;
  text-decoration: none;
  font-weight: bold;
}
button {
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0.5em 1em;
  cursor: pointer;
  font-weight: bold;
}
</style>
