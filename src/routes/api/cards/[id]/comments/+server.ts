import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ locals, params, request }) => {
  const { text } = await request.json();
  const cardId = params.id;
  if (!cardId) {
    return new Response(JSON.stringify({ error: 'Card ID is required' }), { status: 400 });
  }
  const newComment = await locals.cardService?.addComment?.(cardId, text);
  return new Response(JSON.stringify(newComment), { status: 200 });
};
