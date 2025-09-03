import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ locals, request }) => {
  const { title } = await request.json();
  const newBoard = await locals.boardService?.createBoard?.(title);
  return new Response(JSON.stringify(newBoard), { status: 201 });
};
