// import { supabase } from '../supabaseClient';
// import { describe, it, expect, beforeAll } from 'vitest';

// const TEST_EMAIL = 'test@example.com'; // Use a real, existing test user
// const TEST_PASSWORD = 'C@poFerr0!';

// let session: any = null;

// describe('User Auth Actions', () => {
//   // Registration test is skipped if Supabase restricts email domains
//   it.skip('registers a new user', async () => {
//     const email = `testuser_${Date.now()}@example.com`;
//     const password = 'TestPassword123!';
//     const name = 'Test User';
//     const { data, error } = await supabase.auth.signUp({
//       email,
//       password,
//       options: { data: { name } }
//     });
//     expect(error).toBeNull();
//     expect(data.user).toBeDefined();
//     expect(data.user?.email).toBe(email);
//   });

//   it('logs in an existing user', async () => {
//     const { data, error } = await supabase.auth.signInWithPassword({ email: TEST_EMAIL, password: TEST_PASSWORD });
//     expect(error).toBeNull();
//     expect(data.session).toBeDefined();
//     session = data.session;
//   });

//   it('sends forgot password email', async () => {
//     const { data, error } = await supabase.auth.resetPasswordForEmail(TEST_EMAIL);
//     expect(error).toBeNull();
//     expect(data).toBeDefined();
//   });

//   it('updates user profile', async () => {
//     // Ensure user is logged in
//     if (!session) {
//       const { data } = await supabase.auth.signInWithPassword({ email: TEST_EMAIL, password: TEST_PASSWORD });
//       session = data.session;
//     }
//     const name = 'Updated Name';
//     const { data, error } = await supabase.auth.updateUser({ data: { name } });
//     expect(error).toBeNull();
//     expect(data.user?.user_metadata?.name).toBe(name);
//   });

//   it('changes password', async () => {
//     // Ensure user is logged in
//     if (!session) {
//       const { data } = await supabase.auth.signInWithPassword({ email: TEST_EMAIL, password: TEST_PASSWORD });
//       session = data.session;
//     }
//     const newPassword = 'NewPassword123!'; // You may want to reset this after the test
//     const { data, error } = await supabase.auth.updateUser({ password: newPassword });
//     expect(error).toBeNull();
//     expect(data.user).toBeDefined();
//   });
// });
