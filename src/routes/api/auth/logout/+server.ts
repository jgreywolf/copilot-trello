import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ locals }) => {
  await locals.userService?.logout?.();
  return new Response(null, { status: 200 });
};
