import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ locals, params, request }) => {
  const boardId = parseInt(params.id!);
  const listData = await request.json();
  const newList = await locals.listService?.addList?.(boardId, listData);
  return new Response(JSON.stringify(newList), { status: 201 });
};
