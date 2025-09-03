<script lang="ts">
import { supabase } from '$lib/server/supabaseClient';
let email = $state('');
let loading = $state(false);
let error = $state<string | null>(null);
let success = $state<string | null>(null);

async function sendResetEmail() {
  loading = true;
  error = null;
  success = null;
  const { data, error: resetError } = await supabase.auth.resetPasswordForEmail(email);
  loading = false;
  if (resetError) {
    error = resetError.message;
  } else {
    success = 'Password reset email sent! Please check your inbox.';
    email = '';
  }
}
</script>

<h1>Forgot Password</h1>
<form onsubmit={sendResetEmail}>
  <label>
    Email
    <input type="email" bind:value={email} required />
  </label>
  <button type="submit" disabled={loading}>Send Reset Email</button>
</form>
{#if error}
  <div class="error">{error}</div>
{/if}
{#if success}
  <div class="success">{success}</div>
{/if}

<style>
form {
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
