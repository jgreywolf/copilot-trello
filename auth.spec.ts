import { supabase } from './src/lib/supabaseClient';
import { describe, it, expect } from 'vitest';

describe('User Auth Actions', () => {
  it('registers a new user', async () => {
    const email = `testuser_${Date.now()}@example.com`;
    const password = 'TestPassword123!';
    const name = 'Test User';
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } }
    });
    expect(error).toBeNull();
    expect(data.user).toBeDefined();
    expect(data.user?.email).toBe(email);
  });

  it('logs in an existing user', async () => {
    // Use a known test account
    const email = 'existinguser@example.com';
    const password = 'TestPassword123!';
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    expect(error).toBeNull();
    expect(data.session).toBeDefined();
  });

  it('sends forgot password email', async () => {
    const email = 'existinguser@example.com';
    const { data, error } = await supabase.auth.resetPasswordForEmail(email);
    expect(error).toBeNull();
    expect(data).toBeDefined();
  });

  it('updates user profile', async () => {
    // Assume user is logged in
    const name = 'Updated Name';
    const { data, error } = await supabase.auth.updateUser({ data: { name } });
    expect(error).toBeNull();
    expect(data.user?.user_metadata?.name).toBe(name);
  });

  it('changes password', async () => {
    // Assume user is logged in
    const newPassword = 'NewPassword123!';
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    expect(error).toBeNull();
    expect(data.user).toBeDefined();
  });
});
