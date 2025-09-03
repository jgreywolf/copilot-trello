import type { RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ locals }) => {
  const labels = await locals.cardService?.getLabels?.();
  return new Response(JSON.stringify(labels), { status: 200 });
};
