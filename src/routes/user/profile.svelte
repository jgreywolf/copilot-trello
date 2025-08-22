<script lang="ts">
import { supabase } from '$lib/server/supabaseClient';
import { onMount } from 'svelte';
let user = $state<any>(null);
let name = $state('');
let loading = $state(false);
let error = $state<string | null>(null);
let success = $state<string | null>(null);

onMount(async () => {
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError) {
    error = userError.message;
  } else {
    user = data.user;
    name = user?.user_metadata?.name || '';
  }
});

async function updateProfile() {
  loading = true;
  error = null;
  success = null;
  const { data, error: updateError } = await supabase.auth.updateUser({
    data: { name }
  });
  loading = false;
  if (updateError) {
    error = updateError.message;
  } else {
    success = 'Profile updated successfully!';
    user = data.user;
  }
}
</script>

<h1>User Profile</h1>
{#if user}
  <div class="profile-info">
    <div><strong>Email:</strong> {user.email}</div>
    <form onsubmit={updateProfile}>
      <label>
        Name
        <input type="text" bind:value={name} />
      </label>
      <button type="submit" disabled={loading}>Update Profile</button>
    </form>
    {#if error}
      <div class="error">{error}</div>
    {/if}
    {#if success}
      <div class="success">{success}</div>
    {/if}
  </div>
{:else}
  <div>Loading user info...</div>
{/if}

<style>
.profile-info {
  display: flex;
  flex-direction: column;
  gap: 1em;
  max-width: 350px;
}
label {
  display: flex;
  flex-direction: column;
  font-weight: bold;
}
input {
  padding: 0.5em;
  font-size: 1em;
  border-radius: 4px;
  border: 1px solid #ccc;
}
button {
  padding: 0.7em 1.2em;
  font-size: 1em;
  border-radius: 4px;
  border: none;
  background: #007bff;
  color: white;
  cursor: pointer;
  font-weight: bold;
}
.error {
  color: #d33;
  margin-top: 1em;
}
.success {
  color: #080;
  margin-top: 1em;
}
</style>
