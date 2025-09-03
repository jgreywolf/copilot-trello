import type { RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ locals }) => {
  const user = await locals.userService?.getCurrentUser?.();
  return new Response(JSON.stringify({ user }), { status: 200 });
};
