import type { RequestHandler } from '@sveltejs/kit';

export const PUT: RequestHandler = async ({ locals, params, request }) => {
  const listId = parseInt(params.id!);
  const listData = await request.json();
  await locals.listService?.updateList?.(listData);
  return new Response(JSON.stringify(listData), { status: 200 });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
  const listId = parseInt(params.id!);
  await locals.listService?.deleteList?.(listId);
  return new Response(null, { status: 200 });
};
