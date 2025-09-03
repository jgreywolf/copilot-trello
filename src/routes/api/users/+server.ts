import type { RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ locals }) => {
  const users = await locals.userService?.getUsers?.();
  return new Response(JSON.stringify(users), { status: 200 });
};
