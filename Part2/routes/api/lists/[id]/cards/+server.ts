import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ locals, params, request }) => {
  const listId = parseInt(params.id!);
  const cardData = await request.json();
  const newCard = await locals.cardService?.addCard?.(listId, cardData);
  return new Response(JSON.stringify(newCard), { status: 201 });
};
